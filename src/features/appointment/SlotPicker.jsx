import { useMemo } from 'react'
import { weekdayOf } from '@/shared/utils/datetime'
import { bookingDates, isPastSlot, slotTimes } from './slots'

// 14일 날짜 줄 + 30분 단위 시간표. taken: 이미 찬 'YYYY-MM-DDTHH:mm' 집합(아는 경우만)
export function SlotPicker({ dateKey, time, onDate, onTime, taken }) {
  const dates = useMemo(() => bookingDates(), [])
  return (
    <>
      <div className="dates">
        {dates.map(({ key, date }) => (
          <button key={key} type="button"
            className={'date' + (key === dateKey ? ' on' : '') + (date.getDay() === 0 ? ' sun' : '')}
            onClick={() => onDate(key)}>
            <small>{weekdayOf(date)}</small>{date.getDate()}
          </button>
        ))}
      </div>
      <div className="slots">
        {slotTimes().map((slot) => {
          const full = taken?.has(dateKey + 'T' + slot)
          return (
            <button key={slot} type="button" disabled={full || isPastSlot(dateKey, slot)}
              title={full ? '이미 예약된 시간' : undefined}
              className={'slot' + (slot === time ? ' on' : '')}
              onClick={() => onTime(slot)}>
              {slot}
            </button>
          )
        })}
      </div>
    </>
  )
}
