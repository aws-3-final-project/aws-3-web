import { Link, useNavigate, useSearchParams } from 'react-router'
import { authApi } from '@/api/auth'
import { ApiError } from '@/api/client'
import { HOME_BY_ROLE, useSessionStore } from '@/stores/sessionStore'
import { Button, Field, Notice, useForm } from '@/shared'

// 내부 경로만 허용 (오픈 리다이렉트 방지)
const safeRedirect = (value) => (value && value.startsWith('/') && !value.startsWith('//') ? value : null)

export function LoginPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const setUser = useSessionStore((state) => state.setUser)
  const { bind, submit, submitting, formError } = useForm({ loginId: '', password: '' })

  const onSubmit = submit(async (values) => {
    try {
      const data = await authApi.login({ loginId: values.loginId.trim(), password: values.password })
      setUser(data)
      navigate(safeRedirect(params.get('redirect')) || HOME_BY_ROLE[data?.role] || '/', { replace: true })
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        throw new ApiError(401, null, '아이디 또는 비밀번호가 올바르지 않습니다.')
      }
      if (error instanceof ApiError && (error.status === 404 || error.status === 405)) {
        throw new ApiError(error.status, null, '로그인 기능을 준비 중입니다. (WAS 로그인 API 미구현)')
      }
      throw error
    }
  })

  return (
    <div className="container page auth-page">
      <form className="card form auth-card" onSubmit={onSubmit} noValidate>
        <h1>로그인</h1>
        <p className="muted">보호자 · 병원 관리자 · 수의사 · 관리자 모두 같은 화면에서 로그인합니다.</p>
        {params.get('joined') && <Notice>가입이 완료되었습니다. 로그인해 주세요.</Notice>}
        {params.get('redirect') && !params.get('joined') && <Notice>로그인이 필요한 화면입니다.</Notice>}
        <Field label="아이디" required maxLength={100} autoComplete="username" {...bind('loginId')} />
        <Field label="비밀번호" type="password" required maxLength={128} autoComplete="current-password" {...bind('password')} />
        {formError && <Notice tone="error">{formError.message}</Notice>}
        <Button type="submit" disabled={submitting}>{submitting ? '로그인 중…' : '로그인'}</Button>
        <p className="auth-switch muted">처음이신가요? <Link to="/signup" className="text-link">보호자 회원가입</Link></p>
      </form>
    </div>
  )
}
