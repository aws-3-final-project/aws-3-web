import { pathId, request } from './client'

// 보호자 API (/api/customer/**) — CUSTOMER 세션 필요
export const customerApi = {
  // → {name, phone}  본인 보호자 정보
  getProfile() {
    return request('/customer/profile')
  },
  // body {name(≤100), phone(숫자 포함, [0-9+() -] ≤30)} → 204
  updateProfile(input) {
    return request('/customer/profile', { method: 'PUT', body: input })
  },
  // → Item[] {id, name}  반려동물 종류
  listTypes() {
    return request('/customer/types')
  },
  // → PetView[] {id, name, type{id, name}, birthDate}
  listPets() {
    return request('/customer/pets')
  },
  // body {name, typeId, birthDate(YYYY-MM-DD)} → {id}
  createPet(input) {
    return request('/customer/pets', { method: 'POST', body: input })
  },
  updatePet(petId, input) {
    return request('/customer/pets/' + pathId(petId), { method: 'PUT', body: input })
  },
  // → AppointmentView[] {id, hospitalId, hospitalName, vetId, vetName, pet, scheduledAt, status}
  listAppointments() {
    return request('/customer/appointments')
  },
  // query {hospitalId, vetId, petId, date(YYYY-MM-DD)} → LocalDateTime[] 예약 가능한 30분 시각
  availableSlots(input) {
    return request('/customer/appointments/available-slots', { query: input })
  },
  // body {hospitalId, vetId, petId, scheduledAt(YYYY-MM-DDTHH:mm:00, 정각·30분)} → {id}
  book(input) {
    return request('/customer/appointments', { method: 'POST', body: input })
  },
  cancelAppointment(appointmentId) {
    return request('/customer/appointments/' + pathId(appointmentId) + '/cancel', { method: 'POST' })
  },
  // → RecordView[] {appointmentId, hospitalId, hospitalName, vetId, vetName, diagnosis, prescription, recordedAt}
  listMedicalRecords(petId) {
    return request('/customer/pets/' + pathId(petId) + '/records')
  },
}
