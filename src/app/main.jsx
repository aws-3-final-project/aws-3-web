import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import '@/styles/base.css'
import '@/styles/app.css'
import { router } from './router'
import { ErrorBoundary } from '@/shared/components/ErrorBoundary'
import { configureClient, reportClientError } from '@/api/client'
import { useSessionStore } from '@/stores/sessionStore'

// 401: 세션 만료 → 로그아웃 처리 후 로그인으로, 403: 권한 없음 화면으로
configureClient({
  onUnauthorized: () => {
    useSessionStore.getState().clear()
    const { pathname, search } = window.location
    if (pathname !== '/login') router.navigate('/login?redirect=' + encodeURIComponent(pathname + search))
  },
  onForbidden: () => router.navigate('/403'),
  // 오류 보고(/api/client-errors)는 로그인 확인이 끝난 사용자만
  isAuthenticated: () => useSessionStore.getState().status === 'authenticated',
})

useSessionStore.getState().restore()

window.addEventListener('unhandledrejection', (event) => {
  const reason = event.reason
  const message = reason instanceof Error ? reason.message : String(reason)
  reportClientError('error', 'Unhandled promise rejection: ' + message, window.location.href,
    reason instanceof Error ? reason.stack : undefined)
})

window.addEventListener('error', (event) => {
  reportClientError('error', event.message, event.filename || window.location.href,
    event.error instanceof Error ? event.error.stack : undefined)
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <RouterProvider router={router} />
    </ErrorBoundary>
  </StrictMode>,
)
