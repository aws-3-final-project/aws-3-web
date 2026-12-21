import { pathId, request } from './client'

// 플랫폼 관리자 API (/api/admin/**) — ADMIN 세션 필요
export const adminApi = {
  // → {hospitals, appointments, users}
  dashboard() {
    return request('/admin/dashboard')
  },
  // → ApplicationView[] {id, name, address, phone, applicantPhone, status(PENDING|APPROVED|REJECTED)}, 최신순
  listHospitalApplications() {
    return request('/admin/applications')
  },
  // body {loginId, password(8~128)} = 새 병원 관리자 계정 → {id: 새 병원 id}. PENDING이 아니면 409
  approveHospitalApplication(applicationId, credentials) {
    return request('/admin/applications/' + pathId(applicationId) + '/approve', { method: 'POST', body: credentials })
  },
  rejectHospitalApplication(applicationId) {
    return request('/admin/applications/' + pathId(applicationId) + '/reject', { method: 'POST' })
  },
  // → AccountView[] {id, loginId, role, status, hospitalId}. id 오름차순 100건씩, after = 마지막 id
  listUsers(after = 0) {
    return request('/admin/accounts', { query: { after } })
  },
  // status: ACTIVE | SUSPENDED | WITHDRAWN. 자기 자신·탈퇴 계정은 409
  changeUserStatus(userId, status) {
    return request('/admin/accounts/' + pathId(userId) + '/status', { method: 'PATCH', body: { status } })
  },
  // types(동물 종류)·specialties(진료과). → Item[] {id, name} 이름순. 이름 중복은 409, 삭제 API는 없음
  listTypes() {
    return request('/admin/types')
  },
  createType(name) {
    return request('/admin/types', { method: 'POST', body: { name } })
  },
  renameType(typeId, name) {
    return request('/admin/types/' + pathId(typeId), { method: 'PUT', body: { name } })
  },
  listSpecialties() {
    return request('/admin/specialties')
  },
  createSpecialty(name) {
    return request('/admin/specialties', { method: 'POST', body: { name } })
  },
  renameSpecialty(specialtyId, name) {
    return request('/admin/specialties/' + pathId(specialtyId), { method: 'PUT', body: { name } })
  },
}
