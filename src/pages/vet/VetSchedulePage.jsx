import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router'
import { vetApi } from '@/api/vet'
import { Notice, StatusView, useAsync } from '@/shared'
import { formatDate, toDateKey, todayKey, weekdayOf } from '@/shared/utils/datetime'
import { StatusBadge } from '@/features/appointment/StatusBadge'
import { PetCell } from '@/features/appointment/PetCell'
import { countByDate, dateKeyOf, needsMedicalRecord, timeOf } from '@/features/appointment/schedule'

const shiftKey = (key, days) => {
  const date = new Date(key + 'T00:00:00')
  date.setDate(date.getDate() + days)
  return toDateKey(date)
}

// 선택한 날짜가 들어 있는 주(월~일)
function weekOf(key) {
  const date = new Date(key + 'T00:00:00')
  const monday = shiftKey(key, -((date.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => shiftKey(monday, index))
}

export function VetSchedulePage() {
  const [params, setParams] = useSearchParams()
  const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '') ? params.get('date') : todayKey()
  const { data, error, loading } = useAsync(() => vetApi.listSchedule(), [])

  const all = useMemo(() => data || [], [data])
  const counts = useMemo(() => countByDate(all), [all])
  const today = todayKey()
  const todayCount = counts[today] || 0
  const pendingCount = all.filter((item) => needsMedicalRecord(item)).length
  const requestedCount = all.filter((item) => item.status === 'REQUESTED' && dateKeyOf(item.scheduledAt) >= today).length
  const rows = all.filter((item) => dateKeyOf(item.scheduledAt) === dateKey)

  const go = (key) => setParams(key === today ? {} : { date: key }, { replace: true })

  return (
    <>
      <div className="desk-head"><h1>진료 일정</h1></div>
      {params.get('recorded') && <Notice>진료 기록을 저장했습니다. 예약이 ‘진료 완료’로 바뀌었습니다.</Notice>}
      <StatusView loading={loading} error={error}>
        <div className="stats">
          <button type="button" className="card stat" onClick={() => go(today)}>
            <span>오늘 진료</span><b>{todayCount}</b>
          </button>
          <Link to="/vet/pending" className={'card stat' + (pendingCount ? ' stat-alert' : '')}>
            <span>기록 작성 대기</span><b>{pendingCount}</b>
          </Link>
          <div className="card stat">
            <span>병원 승인 대기</span><b>{requestedCount}</b>
          </div>
        </div>

        <div className="card week">
          <div className="week-nav">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(shiftKey(dateKey, -7))}>← 이전 주</button>
            <strong>{formatDate(dateKey)}</strong>
            <div className="week-nav-right">
              {dateKey !== today && <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(today)}>오늘</button>}
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => go(shiftKey(dateKey, 7))}>다음 주 →</button>
            </div>
          </div>
          <div className="week-days">
            {weekOf(dateKey).map((key) => {
              const date = new Date(key + 'T00:00:00')
              return (
                <button key={key} type="button" onClick={() => go(key)}
                  className={'week-day' + (key === dateKey ? ' on' : '') + (key === today ? ' today' : '') + (date.getDay() === 0 ? ' sun' : '')}>
                  <small>{weekdayOf(date)}</small>
                  <span>{date.getDate()}</span>
                  <em>{counts[key] ? counts[key] + '건' : ''}</em>
                </button>
              )
            })}
          </div>
        </div>

        {rows.length ? (
          <div className="card table-card">
            <table>
              <thead><tr><th>시간</th><th>환자</th><th>상태</th><th /></tr></thead>
              <tbody>
                {rows.map((item) => (
                  <tr key={item.id} className={item.status === 'CANCELLED' ? 'row-dim' : ''}>
                    <td className="time-cell">{timeOf(item.scheduledAt)}</td>
                    <td><PetCell pet={item.pet} /></td>
                    <td><StatusBadge status={item.status} /></td>
                    <td className="right">
                      {item.status === 'APPROVED' && (
                        <Link to={'/vet/appointments/' + item.id + '/medical-record'} className="btn btn-sm">진료 기록 작성</Link>
                      )}
                      {item.status === 'REQUESTED' && <span className="muted small">병원 승인 후 진료할 수 있습니다</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">{formatDate(dateKey)}에는 예약이 없습니다.</div>
        )}
      </StatusView>
    </>
  )
}
