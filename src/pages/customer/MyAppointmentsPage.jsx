import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { customerApi } from '@/api/customer'
import { Notice, StatusView, useAsync } from '@/shared'
import { formatDateTime, parseLocal } from '@/shared/utils/datetime'
import { StatusBadge } from '@/features/appointment/StatusBadge'
import { isOpen } from '@/features/appointment/status'
import { useDirectory } from '@/features/hospital/useDirectory'

export function MyAppointmentsPage() {
  const [params] = useSearchParams()
  const [reload, setReload] = useState(0)
  const [message, setMessage] = useState(null)
  const { data, error, loading } = useAsync(() => customerApi.listAppointments(), [reload])
  const directory = useDirectory((data || []).map((item) => item.hospitalId))

  const now = new Date()
  const upcoming = (data || []).filter((item) => isOpen(item.status) && parseLocal(item.scheduledAt) >= now)
  const past = (data || []).filter((item) => !upcoming.includes(item)).reverse()

  const onCancel = async (appointment) => {
    if (!window.confirm(formatDateTime(appointment.scheduledAt) + ' 예약을 취소할까요?')) return
    try {
      await customerApi.cancelAppointment(appointment.id)
      setMessage({ tone: 'info', text: '예약을 취소했습니다.' })
      setReload((n) => n + 1)
    } catch (err) {
      setMessage({ tone: 'error', text: err.message })
    }
  }

  const row = (item) => (
    <tr key={item.id}>
      <td className="nowrap">{formatDateTime(item.scheduledAt)}</td>
      <td>{item.pet?.name}</td>
      <td>{directory.hospitalName(item.hospitalId)}</td>
      <td>{directory.vetName(item.vetId)}</td>
      <td><StatusBadge status={item.status} /></td>
      <td className="right">
        {isOpen(item.status) && (
          <button className="btn btn-danger btn-sm" onClick={() => onCancel(item)}>예약 취소</button>
        )}
        {item.status === 'COMPLETED' && (
          <Link to={'/my/pets/' + item.pet?.id + '/medical-records'} className="text-link">진료 기록</Link>
        )}
      </td>
    </tr>
  )

  const table = (rows, emptyText) =>
    rows.length ? (
      <div className="card table-card">
        <table>
          <thead><tr><th>일시</th><th>반려동물</th><th>병원</th><th>수의사</th><th>상태</th><th /></tr></thead>
          <tbody>{rows.map(row)}</tbody>
        </table>
      </div>
    ) : <div className="empty">{emptyText}</div>

  return (
    <>
      <div className="desk-head">
        <h1>내 예약</h1>
        <Link to="/my/book" className="btn btn-sm">+ 진료 예약하기</Link>
      </div>
      {params.get('booked') !== null && !message && <Notice>예약을 신청했습니다. 병원이 확인하면 ‘예약 확정’으로 바뀝니다.</Notice>}
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <StatusView loading={loading && !data} error={error}>
        <h2 className="sub-title">다가오는 예약 <b>{upcoming.length}</b></h2>
        {table(upcoming, '다가오는 예약이 없습니다.')}
        <h2 className="sub-title">지난 예약 · 취소 <b>{past.length}</b></h2>
        {table(past, '지난 예약이 없습니다.')}
      </StatusView>
    </>
  )
}
