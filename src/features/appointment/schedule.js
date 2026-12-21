// scheduledAt은 'YYYY-MM-DDTHH:mm:ss' (LocalDateTime) 문자열이다.
export const dateKeyOf = (scheduledAt) => (scheduledAt || '').slice(0, 10)
export const timeOf = (scheduledAt) => (scheduledAt || '').slice(11, 16)

export function countByDate(appointments) {
  const counts = {}
  for (const item of appointments) {
    if (item.status === 'CANCELLED') continue
    const key = dateKeyOf(item.scheduledAt)
    counts[key] = (counts[key] || 0) + 1
  }
  return counts
}

// 진료가 끝났어야 하는데(예약 시각이 지남) 아직 기록이 없는 확정 예약
export const needsMedicalRecord = (item, now = new Date()) =>
  item.status === 'APPROVED' && new Date(item.scheduledAt) <= now
