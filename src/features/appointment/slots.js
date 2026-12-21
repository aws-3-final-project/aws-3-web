import { toDateKey } from '@/shared/utils/datetime'

// TODO(WAS): 수의사별 예약 가능 시간 API가 생기면 이 고정 시간표를 대체한다.
// 지금은 09:00~17:30 30분 단위로 보여 주고, 이미 찬 시간은 신청 시 WAS가 409로 거절한다.
export const OPEN_HOUR = 9
export const CLOSE_HOUR = 18
export const BOOKING_DAYS = 14

export function slotTimes() {
  const times = []
  for (let hour = OPEN_HOUR; hour < CLOSE_HOUR; hour += 1) {
    times.push(String(hour).padStart(2, '0') + ':00', String(hour).padStart(2, '0') + ':30')
  }
  return times
}

export function bookingDates(from = new Date()) {
  return Array.from({ length: BOOKING_DAYS }, (_, index) => {
    const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + index)
    return { key: toDateKey(date), date }
  })
}

// WAS는 @Future로 검사한다. 지금 시각 이후 슬롯만 고를 수 있게 한다.
export const isPastSlot = (dateKey, time, now = new Date()) => new Date(dateKey + 'T' + time + ':00') <= now
