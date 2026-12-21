import { Link, useNavigate } from 'react-router'
import { authApi } from '@/api/auth'
import { Button, Field, Notice, useForm } from '@/shared'

const PHONE_PATTERN = /^[0-9+() -]{1,30}$/

export function SignupPage() {
  const navigate = useNavigate()
  const { bind, submit, submitting, formError, setFieldErrors } = useForm({
    'credentials.loginId': '',
    'credentials.password': '',
    passwordConfirm: '',
    name: '',
    phone: '',
  })

  const onSubmit = submit(async (values) => {
    const local = {}
    if (values['credentials.password'].length < 8) local['credentials.password'] = '비밀번호는 8자 이상이어야 합니다.'
    if (values['credentials.password'] !== values.passwordConfirm) local.passwordConfirm = '비밀번호가 일치하지 않습니다.'
    if (!PHONE_PATTERN.test(values.phone) || !/[0-9]/.test(values.phone)) local.phone = '전화번호 형식을 확인해 주세요.'
    if (Object.keys(local).length) {
      setFieldErrors(local)
      return
    }
    await authApi.signup({
      credentials: { loginId: values['credentials.loginId'].trim(), password: values['credentials.password'] },
      name: values.name.trim(),
      phone: values.phone.trim(),
    })
    navigate('/login?joined=1', { replace: true })
  })

  return (
    <div className="container page auth-page">
      <form className="card form auth-card" onSubmit={onSubmit} noValidate>
        <h1>보호자 회원가입</h1>
        <p className="muted">가입 후 병원 예약과 반려동물 진료 기록을 확인할 수 있습니다.</p>
        <Field label="아이디" required maxLength={100} autoComplete="username" {...bind('credentials.loginId')} />
        <Field label="비밀번호" type="password" required minLength={8} maxLength={128} autoComplete="new-password"
          hint="8자 이상" {...bind('credentials.password')} />
        <Field label="비밀번호 확인" type="password" required autoComplete="new-password" {...bind('passwordConfirm')} />
        <Field label="이름" required maxLength={100} autoComplete="name" {...bind('name')} />
        <Field label="휴대폰 번호" required maxLength={30} inputMode="tel" autoComplete="tel" {...bind('phone')} />
        {formError && <Notice tone="error">{formError.message}</Notice>}
        <Button type="submit" disabled={submitting}>{submitting ? '가입 중…' : '가입하기'}</Button>
        <p className="auth-switch muted">이미 계정이 있나요? <Link to="/login" className="text-link">로그인</Link></p>
        <p className="auth-switch muted">병원 관리자·수의사 계정은 입점 승인 후 발급됩니다.</p>
      </form>
    </div>
  )
}
