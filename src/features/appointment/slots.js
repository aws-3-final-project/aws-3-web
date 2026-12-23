import { toDateKey } from '@/shared/utils/datetime'

// 운영 시간 정책(WAS와 동일): 09:00~18:00, 30분 간격, 마지막 예약 가능 시간 17:30.
// 보호자 예약은 GET /customer/appointments/available-slots 결과를 쓴다.
// 이 고정 시간표는 병원 관리자의 시간 변경 대화상자에서만 쓴다.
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
