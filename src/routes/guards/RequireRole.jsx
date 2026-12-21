import { Navigate, Outlet, useLocation } from 'react-router'
import { useSessionStore } from '@/stores/sessionStore'

// 역할별 라우트 묶음(/my, /hospital, /vet, /admin)을 감싸는 가드.
// 최종 권한 판단은 WAS가 한다. 이 가드는 화면 진입만 막는다.
export function RequireRole({ roles }) {
  const { status, user } = useSessionStore()
  const location = useLocation()

  if (status === 'unknown') return <p className="muted center">세션 확인 중…</p>
  if (status !== 'authenticated') {
    return <Navigate to={'/login?redirect=' + encodeURIComponent(location.pathname + location.search)} replace />
  }
  if (!roles.includes(user?.role)) return <Navigate to="/403" replace />
  return <Outlet />
}
