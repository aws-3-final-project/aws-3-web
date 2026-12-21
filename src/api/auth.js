import { request } from './client'

// 인증 API (/api/auth/**)
// login·logout·me는 WAS에 아직 없다. 경로는 백엔드와 합의되는 대로 맞춘다.
export const authApi = {
  // body {credentials:{loginId, password}, name, phone} → {id}  (CUSTOMER 가입)
  signup(input) {
    return request('/auth/signup', { method: 'POST', body: input })
  },
  // body {loginId, password} → 세션 쿠키 발급, {userId, role, hospitalId}
  login(credentials) {
    return request('/auth/login', { method: 'POST', body: credentials, silent401: true })
  },
  logout() {
    return request('/auth/logout', { method: 'POST', silent401: true })
  },
  // 현재 세션 사용자 → {userId, role, hospitalId}
  me() {
    return request('/auth/me', { silent401: true })
  },
}
