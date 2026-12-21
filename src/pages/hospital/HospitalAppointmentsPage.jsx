import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { hospitalApi } from '@/api/hospital'
import { Notice, StatusView, useAsync } from '@/shared'
import { formatDateTime, todayKey } from '@/shared/utils/datetime'
import { StatusBadge } from '@/features/appointment/StatusBadge'
import { PetCell } from '@/features/appointment/PetCell'
import { APPOINTMENT_STATUS, isOpen } from '@/features/appointment/status'
import { dateKeyOf } from '@/features/appointment/schedule'
import { RescheduleDialog } from './RescheduleDialog'

const TABS = ['REQUESTED', 'APPROVED', 'COMPLETED', 'CANCELLED', 'ALL']

async function load() {
  const [appointments, vets] = await Promise.all([hospitalApi.listAppointments(), hospitalApi.listVets()])
  return { appointments, vets }
}

export function HospitalAppointmentsPage() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.includes(params.get('status')) ? params.get('status') : 'REQUESTED'
  const vetFilter = params.get('vetId') || ''
  const [reload, setReload] = useState(0)
  const [message, setMessage] = useState(null)
  const [editing, setEditing] = useState(null)
  const [busyId, setBusyId] = useState(null)
  const { data, error, loading } = useAsync(load, [reload])

  const all = data?.appointments || []
  const vetName = (id) => {
    const vet = data?.vets.find((item) => item.id === id)
    return vet ? vet.name + ' 수의사' : '수의사 #' + id
  }
  const byVet = all.filter((item) => !vetFilter || String(item.vetId) === vetFilter)
  const count = (status) => byVet.filter((item) => status === 'ALL' || item.status === status).length
  let rows = byVet.filter((item) => tab === 'ALL' || item.status === tab)
  // 완료·취소·전체는 최근 것부터
  if (!['REQUESTED', 'APPROVED'].includes(tab)) rows = [...rows].reverse()

  const setFilter = (patch) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { replace: true })
  }

  const refresh = (tone, text) => {
    setMessage({ tone, text })
    setReload((n) => n + 1)
  }

  const onApprove = async (item) => {
    setBusyId(item.id)
    try {
      await hospitalApi.approve(item.id)
      refresh('info', item.pet?.name + ' · ' + formatDateTime(item.scheduledAt) + ' 예약을 승인했습니다.')
    } catch (err) {
      refresh('error', err.status === 409 ? '이미 처리된 예약입니다. 목록을 새로 불러왔습니다.' : err.message)
    } finally {
      setBusyId(null)
    }
  }

  const today = todayKey()

  return (
    <>
      <div className="desk-head"><h1>예약 관리</h1></div>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <StatusView loading={loading && !data} error={error}>
        <div className="toolbar">
          <div className="tabs" role="tablist">
            {TABS.map((key) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key}
                className={'tab' + (tab === key ? ' on' : '')}
                onClick={() => setFilter({ status: key === 'REQUESTED' ? '' : key })}>
                {key === 'ALL' ? '전체' : key === 'REQUESTED' ? '승인 대기' : APPOINTMENT_STATUS[key].label}
                <b>{count(key)}</b>
              </button>
            ))}
          </div>
          <select aria-label="수의사 필터" className="select-auto" value={vetFilter}
            onChange={(event) => setFilter({ vetId: event.target.value })}>
            <option value="">수의사 전체</option>
            {data?.vets.map((vet) => <option key={vet.id} value={vet.id}>{vet.name}</option>)}
          </select>
        </div>

        {rows.length ? (
          <div className="card table-card">
            <table>
              <thead><tr><th>일시</th><th>환자</th><th>수의사</th><th>상태</th><th /></tr></thead>
              <tbody>
                {rows.map((item) => {
                  const past = dateKeyOf(item.scheduledAt) < today
                  return (
                    <tr key={item.id} className={item.status === 'CANCELLED' ? 'row-dim' : ''}>
                      <td className="nowrap">
                        {formatDateTime(item.scheduledAt)}
                        {past && isOpen(item.status) && <span className="tag tag-warn">지난 일정</span>}
                      </td>
                      <td><PetCell pet={item.pet} /></td>
                      <td>{vetName(item.vetId)}</td>
                      <td><StatusBadge status={item.status} /></td>
                      <td className="right nowrap actions">
                        {item.status === 'REQUESTED' && (
                          <button type="button" className="btn btn-sm" disabled={busyId === item.id} onClick={() => onApprove(item)}>
                            {busyId === item.id ? '승인 중…' : '승인'}
                          </button>
                        )}
                        {isOpen(item.status) && (
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(item)}>일정 변경</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">{tab === 'REQUESTED' ? '승인을 기다리는 예약이 없습니다.' : '해당하는 예약이 없습니다.'}</div>
        )}
      </StatusView>

      {editing && (
        <RescheduleDialog appointment={editing} all={all} vetName={vetName(editing.vetId)}
          onClose={() => setEditing(null)}
          onDone={(when) => {
            setEditing(null)
            refresh('info', editing.pet?.name + ' 예약을 ' + when + '로 옮겼습니다. 다시 승인해 주세요.')
          }} />
      )}
    </>
  )
}
