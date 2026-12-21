import { Link } from 'react-router'
import { vetApi } from '@/api/vet'
import { StatusView, useAsync } from '@/shared'
import { formatDateTime } from '@/shared/utils/datetime'
import { PetCell } from '@/features/appointment/PetCell'
import { needsMedicalRecord } from '@/features/appointment/schedule'

// 예약 시각이 지났는데 아직 진료 기록이 없는 확정 예약 목록
export function VetPendingPage() {
  const { data, error, loading } = useAsync(() => vetApi.listSchedule(), [])
  const rows = (data || []).filter((item) => needsMedicalRecord(item))

  return (
    <>
      <div className="desk-head"><h1>기록 작성 대기</h1></div>
      <p className="muted lead">진료 시간이 지났지만 아직 기록이 없는 확정 예약입니다. 기록을 저장하면 ‘진료 완료’로 바뀝니다.</p>
      <StatusView loading={loading} error={error} empty={!rows.length} emptyText="작성할 진료 기록이 없습니다.">
        <div className="card table-card">
          <table>
            <thead><tr><th>예약 일시</th><th>환자</th><th /></tr></thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td className="nowrap">{formatDateTime(item.scheduledAt)}</td>
                  <td><PetCell pet={item.pet} /></td>
                  <td className="right">
                    <Link to={'/vet/appointments/' + item.id + '/medical-record'} className="btn btn-sm">진료 기록 작성</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </StatusView>
    </>
  )
}
