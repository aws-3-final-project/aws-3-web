import { pathId, request } from './client'

// 로그인 없이 쓰는 공개 API (/api/public/**)
export const publicApi = {
  // → HospitalView[] {id, name, address, phone}. specialtyId는 그 과목 활성 수의사가 있는 병원만
  searchHospitals(name = '', specialtyId) {
    return request('/public/hospitals', { query: { name, specialtyId } })
  },
  // → HospitalView {id, name, address, phone}
  getHospital(hospitalId) {
    return request('/public/hospitals/' + pathId(hospitalId))
  },
  // → VetView[] {id, hospitalId, name, specialties[{id, name}]}
  listHospitalVets(hospitalId, name = '') {
    return request('/public/hospitals/' + pathId(hospitalId) + '/vets', { query: { name } })
  },
  // → Item[] {id, name}
  listSpecialties() {
    return request('/public/specialties')
  },
  // body {hospital:{name, address, phone}, applicantPhone} → {id}
  submitHospitalApplication(input) {
    return request('/public/applications', { method: 'POST', body: input })
  },
}
