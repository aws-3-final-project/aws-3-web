// WAS는 LocalDateTime(시간대 없음)을 쓴다. 브라우저 로컬 시간 = 병원 시간(KST)으로 본다.
const pad = (n) => String(n).padStart(2, '0')
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

export const toDateKey = (date) => date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate())
export const todayKey = () => toDateKey(new Date())

// 'YYYY-MM-DD' + 'HH:mm' → 'YYYY-MM-DDTHH:mm:00'
export const toLocalDateTime = (dateKey, time) => dateKey + 'T' + time + ':00'

export const parseLocal = (value) => (value ? new Date(value) : null)

export function formatDate(value) {
  const date = typeof value === 'string' ? new Date(value + (value.length === 10 ? 'T00:00:00' : '')) : value
  if (!date || Number.isNaN(date.getTime())) return '-'
  return date.getFullYear() + '. ' + (date.getMonth() + 1) + '. ' + date.getDate() + ' (' + WEEKDAYS[date.getDay()] + ')'
}

export function formatDateTime(value) {
  const date = parseLocal(value)
  if (!date || Number.isNaN(date.getTime())) return '-'
  return formatDate(date) + ' ' + pad(date.getHours()) + ':' + pad(date.getMinutes())
}

export const weekdayOf = (date) => WEEKDAYS[date.getDay()]

export function ageOf(birthDate) {
  if (!birthDate) return ''
  const birth = new Date(birthDate + 'T00:00:00')
  const now = new Date()
  let months = (now.getFullYear() - birth.getFullYear()) * 12 + now.getMonth() - birth.getMonth()
  if (now.getDate() < birth.getDate()) months -= 1
  if (months < 12) return Math.max(months, 0) + '개월'
  return Math.floor(months / 12) + '살'
}
