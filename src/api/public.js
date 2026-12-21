import { pathId, request } from './client'

// 로그인 없이 쓰는 공개 API (/api/public/**)
export const publicApi = {
  // → HospitalView[] {id, name, address, phone}
  searchHospitals(name = '') {
    return request('/public/hospitals', { query: { name } })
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
