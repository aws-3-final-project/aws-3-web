import { pathId, request } from './client'

// 수의사 API (/api/vet/**) — VET 세션 필요. 병원·수의사는 세션에서 정해진다.
export const vetApi = {
  // → AppointmentView[] {id, hospitalId, vetId, pet, scheduledAt, status}  내 담당 예약 전체, 시간순
  listSchedule() {
    return request('/vet/appointments')
  },
  // body {diagnosis(필수), prescription(선택)} → {id}
  // APPROVED 예약에만 쓸 수 있고, 쓰면 예약이 COMPLETED가 된다. 그 밖의 상태는 409.
  writeMedicalRecord(appointmentId, input) {
    return request('/vet/appointments/' + pathId(appointmentId) + '/records', { method: 'POST', body: input })
  },
}
