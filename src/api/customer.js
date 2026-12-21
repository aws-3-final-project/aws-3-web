import { pathId, request } from './client'

// 보호자 API (/api/customer/**) — CUSTOMER 세션 필요
export const customerApi = {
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
  // → AppointmentView[] {id, hospitalId, vetId, pet, scheduledAt, status}
  listAppointments() {
    return request('/customer/appointments')
  },
  // body {hospitalId, vetId, petId, scheduledAt(YYYY-MM-DDTHH:mm:00, 정각·30분)} → {id}
  book(input) {
    return request('/customer/appointments', { method: 'POST', body: input })
  },
  cancelAppointment(appointmentId) {
    return request('/customer/appointments/' + pathId(appointmentId) + '/cancel', { method: 'POST' })
  },
  // → RecordView[] {appointmentId, vetId, diagnosis, prescription, recordedAt}
  listMedicalRecords(petId) {
    return request('/customer/pets/' + pathId(petId) + '/records')
  },
}
