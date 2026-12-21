import { useEffect, useState } from 'react'
import { customerApi } from '@/api/customer'
import { Button, Field, Notice, StatusView, useAsync, useForm } from '@/shared'

const PHONE_PATTERN = /^[0-9+() -]{1,30}$/

// 보호자 본인 정보 (owners): GET·PUT /api/customer/profile {name, phone}
// 로그인 ID·권한은 바꿀 수 없다.
export function MyProfilePage() {
  const profile = useAsync(() => customerApi.getProfile(), [])
  const [saved, setSaved] = useState(false)
  const { bind, setValues, submit, submitting, formError, setFieldErrors } = useForm({ name: '', phone: '' })

  useEffect(() => {
    if (profile.data) setValues({ name: profile.data.name, phone: profile.data.phone })
  }, [profile.data, setValues])

  const onSubmit = submit(async (values) => {
    setSaved(false)
    const input = { name: values.name.trim(), phone: values.phone.trim() }
    const local = {}
    if (!input.name) local.name = '이름을 입력해 주세요.'
    if (!PHONE_PATTERN.test(input.phone) || !/[0-9]/.test(input.phone)) local.phone = '전화번호 형식을 확인해 주세요.'
    if (Object.keys(local).length) {
      setFieldErrors(local)
      return
    }
    await customerApi.updateProfile(input)
    setSaved(true)
  })

  return (
    <>
      <div className="desk-head"><h1>내 정보</h1></div>
      <StatusView loading={profile.loading} error={profile.error}>
        <form className="card form form-narrow" onSubmit={onSubmit} noValidate>
          <Field label="이름" required maxLength={100} autoComplete="name" {...bind('name')} />
          <Field label="휴대폰 번호" required maxLength={30} inputMode="tel" autoComplete="tel" {...bind('phone')} />
          {formError && <Notice tone="error">{formError.message}</Notice>}
          {saved && <Notice tone="info">저장했습니다.</Notice>}
          <div className="form-actions">
            <Button type="submit" disabled={submitting}>{submitting ? '저장 중…' : '저장'}</Button>
          </div>
        </form>
      </StatusView>
    </>
  )
}
