import { pathId, request } from './client'

// 병원 관리자 API (/api/hospital/**) — HOSPITAL_MANAGER 세션 필요. 병원은 세션에서 정해진다.
export const hospitalApi = {
  // → HospitalView {id, name, address, phone}  세션의 소속 병원
  getProfile() {
    return request('/hospital/profile')
  },
  // body {name, address, phone} → 204
  updateProfile(input) {
    return request('/hospital/profile', { method: 'PUT', body: input })
  },
  // → VetView[] {id, hospitalId, name, specialties[{id, name}]}  (계정 상태는 응답에 없음)
  listVets() {
    return request('/hospital/vets')
  },
  // body {credentials{loginId, password(8~128)}, staff{name, specialtyIds[]}} → {id}
  createVet(input) {
    return request('/hospital/vets', { method: 'POST', body: input })
  },
  // body {name, specialtyIds[]} → 204
  updateVet(vetId, input) {
    return request('/hospital/vets/' + pathId(vetId), { method: 'PUT', body: input })
  },
  // status: 'ACTIVE' | 'SUSPENDED' → 204
  changeVetStatus(vetId, status) {
    return request('/hospital/vets/' + pathId(vetId) + '/status', { method: 'PATCH', body: { status } })
  },
  // → AppointmentView[]  병원 예약 전체, 시간순
  listAppointments() {
    return request('/hospital/appointments')
  },
  // REQUESTED → APPROVED. 그 밖의 상태는 409
  approve(appointmentId) {
    return request('/hospital/appointments/' + pathId(appointmentId) + '/approve', { method: 'POST' })
  },
  // body {scheduledAt(LocalDateTime, 미래, :00/:30)} → 204. 시간이 바뀌면 상태가 REQUESTED로 돌아간다.
  reschedule(appointmentId, scheduledAt) {
    return request('/hospital/appointments/' + pathId(appointmentId) + '/schedule', { method: 'PATCH', body: { scheduledAt } })
  },
}
