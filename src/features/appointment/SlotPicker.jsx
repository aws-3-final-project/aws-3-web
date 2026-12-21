import { useMemo } from 'react'
import { weekdayOf } from '@/shared/utils/datetime'
import { bookingDates, isPastSlot, slotTimes } from './slots'

// 14일 날짜 줄 + 30분 단위 시간표.
// times: WAS가 준 예약 가능 시각('HH:mm' 배열). 없으면 고정 시간표를 쓰고 taken('YYYY-MM-DDTHH:mm' 집합)을 막는다.
export function SlotPicker({ dateKey, time, onDate, onTime, taken, times, placeholder }) {
  const dates = useMemo(() => bookingDates(), [])
  const list = times ?? slotTimes()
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
      {placeholder ? <p className="muted">{placeholder}</p> : times && !times.length ? (
        <p className="muted">이 날짜에는 예약 가능한 시간이 없습니다.</p>
      ) : (
      <div className="slots">
        {list.map((slot) => {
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
      )}
    </>
  )
}
