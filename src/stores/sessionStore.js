import { create } from 'zustand'
import { authApi } from '@/api/auth'

// 세션 쿠키는 HttpOnly라 JS가 읽지 못한다. 여기에는 화면 분기에 필요한 최소 정보만 둔다.
export const ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  HOSPITAL_MANAGER: 'HOSPITAL_MANAGER',
  VET: 'VET',
  CUSTOMER: 'CUSTOMER',
})

export const HOME_BY_ROLE = {
  ADMIN: '/admin',
  HOSPITAL_MANAGER: '/hospital',
  VET: '/vet',
  CUSTOMER: '/my/appointments',
}

const toUser = (data) =>
  data ? { userId: data.userId ?? data.id ?? null, role: data.role ?? null, hospitalId: data.hospitalId ?? null } : null

export const useSessionStore = create((set) => ({
  status: 'unknown', // unknown → anonymous | authenticated
  user: null,

  setUser: (data) => set({ user: toUser(data), status: data ? 'authenticated' : 'anonymous' }),
  clear: () => set({ user: null, status: 'anonymous' }),

  // 앱 시작 시 GET /auth/me로 세션을 확인한다. 401(없음·만료·버전 불일치)이면 비로그인으로 본다.
  restore: async () => {
    try {
      const data = await authApi.me()
      set({ user: toUser(data), status: 'authenticated' })
    } catch {
      set({ user: null, status: 'anonymous' })
    }
  },

  // all=true면 POST /auth/logout-all: 이 계정으로 로그인한 모든 브라우저 세션을 끝낸다.
  logout: async ({ all = false } = {}) => {
    try { await (all ? authApi.logoutAll() : authApi.logout()) } catch { /* 이미 만료된 세션 */ }
    set({ user: null, status: 'anonymous' })
  },
}))
