import { request, resetCsrf } from './client'

// 인증 API (/api/auth/**) — Spring Session Redis 세션. 세션이 바뀌면 CSRF 토큰도 다시 받는다.
export const authApi = {
  // body {credentials:{loginId, password}, name, phone} → {id}  (CUSTOMER 가입)
  signup(input) {
    return request('/auth/signup', { method: 'POST', body: input })
  },
  // body {loginId, password} → 세션 쿠키 발급, {userId, role, hospitalId}
  async login(credentials) {
    try { return await request('/auth/login', { method: 'POST', body: credentials, silent401: true }) }
    finally { resetCsrf() }
  },
  // 현재 브라우저 세션만 → 204
  async logout() {
    try { return await request('/auth/logout', { method: 'POST', silent401: true }) }
    finally { resetCsrf() }
  },
  // 본인의 모든 브라우저 세션 → 204
  async logoutAll() {
    try { return await request('/auth/logout-all', { method: 'POST', silent401: true }) }
    finally { resetCsrf() }
  },
  // 현재 세션 사용자 → {userId, role, hospitalId}
  me() {
    return request('/auth/me', { silent401: true })
  },
}
