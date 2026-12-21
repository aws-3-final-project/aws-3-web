import { useMemo, useState } from 'react'
import { ApiError } from '@/api/client'
import { hospitalApi } from '@/api/hospital'
import { Button, Dialog, Notice } from '@/shared'
import { formatDate, formatDateTime, toLocalDateTime } from '@/shared/utils/datetime'
import { SlotPicker } from '@/features/appointment/SlotPicker'
import { bookingDates, isPastSlot } from '@/features/appointment/slots'
import { dateKeyOf, timeOf } from '@/features/appointment/schedule'

// 예약 일정 변경 창. 같은 수의사의 다른 예약(취소 제외)이 있는 시간은 막는다.
export function RescheduleDialog({ appointment, all, vetName, onClose, onDone }) {
  const firstKey = bookingDates()[0].key
  const current = dateKeyOf(appointment.scheduledAt)
  const [dateKey, setDateKey] = useState(current >= firstKey ? current : firstKey)
  const [time, setTime] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const taken = useMemo(() => new Set(all
    .filter((item) => item.vetId === appointment.vetId && item.id !== appointment.id && item.status !== 'CANCELLED')
    .map((item) => item.scheduledAt.slice(0, 16))), [all, appointment])

  const same = dateKey === current && time === timeOf(appointment.scheduledAt)
  const ready = time && !same && !isPastSlot(dateKey, time)

  const onSubmit = async () => {
    setSubmitting(true)
    setError(null)
    try {
      await hospitalApi.reschedule(appointment.id, toLocalDateTime(dateKey, time))
      onDone(formatDate(dateKey) + ' ' + time)
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError('그 시간에는 이미 다른 예약이 있거나, 변경할 수 없는 상태의 예약입니다.')
      } else {
        setError(err.fieldErrors?.scheduledAt || err.message)
      }
      setSubmitting(false)
    }
  }

  return (
    <Dialog title="예약 일정 변경" onClose={onClose}>
      <p className="muted">
        {appointment.pet?.name} · {vetName} · 현재 <b>{formatDateTime(appointment.scheduledAt)}</b>
      </p>
      <SlotPicker dateKey={dateKey} time={time} taken={taken}
        onDate={(key) => { setDateKey(key); setTime(''); setError(null) }}
        onTime={(slot) => { setTime(slot); setError(null) }} />
      <Notice tone="info">일정을 바꾸면 예약이 다시 ‘예약 신청’ 상태가 되어 한 번 더 승인해야 합니다.</Notice>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="form-actions">
        <Button variant="ghost" onClick={onClose}>닫기</Button>
        <Button onClick={onSubmit} disabled={!ready || submitting}>
          {submitting ? '변경 중…' : time ? formatDate(dateKey) + ' ' + time + '로 변경' : '시간을 선택하세요'}
        </Button>
      </div>
    </Dialog>
  )
}
