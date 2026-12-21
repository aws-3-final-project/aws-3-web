import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { hospitalApi } from '@/api/hospital'
import { publicApi } from '@/api/public'
import { Button, Field, Notice, StatusView, useAsync, useForm } from '@/shared'

// TODO(WAS): 수의사 단건 조회가 없어 목록에서 찾는다.
async function loadVet(vetId) {
  if (!vetId) return null
  const vets = await hospitalApi.listVets()
  const vet = vets.find((item) => String(item.id) === String(vetId))
  if (!vet) throw new ApiError(404, null, '수의사를 찾을 수 없습니다.')
  return vet
}

// 등록은 {credentials, staff}, 수정은 {name, specialtyIds}라 서버 필드 경로를 화면 이름으로 맞춘다.
const FIELD_MAP = { 'staff.name': 'name', 'staff.specialtyIds': 'specialtyIds', specialtyIds: 'specialtyIds' }

export function HospitalVetFormPage() {
  const { vetId } = useParams()
  const editing = Boolean(vetId)
  const navigate = useNavigate()
  const specialties = useAsync(() => publicApi.listSpecialties(), [])
  const vet = useAsync(() => loadVet(vetId), [vetId])
  const { values, setValues, bind, submit, submitting, formError, setFieldErrors } = useForm({
    'credentials.loginId': '', 'credentials.password': '', passwordConfirm: '', name: '', specialtyIds: [],
  })

  useEffect(() => {
    if (vet.data) setValues((prev) => ({ ...prev, name: vet.data.name, specialtyIds: vet.data.specialties.map((s) => s.id) }))
  }, [vet.data, setValues])

  const toggle = (id) => setValues((prev) => ({
    ...prev,
    specialtyIds: prev.specialtyIds.includes(id) ? prev.specialtyIds.filter((x) => x !== id) : [...prev.specialtyIds, id],
  }))

  const onSubmit = submit(async (input) => {
    const local = {}
    if (!input.name.trim()) local.name = '이름을 입력해 주세요.'
    if (!editing) {
      if (!input['credentials.loginId'].trim()) local['credentials.loginId'] = '로그인 아이디를 입력해 주세요.'
      if (input['credentials.password'].length < 8) local['credentials.password'] = '비밀번호는 8자 이상이어야 합니다.'
      else if (input['credentials.password'] !== input.passwordConfirm) local.passwordConfirm = '비밀번호가 일치하지 않습니다.'
    }
    if (Object.keys(local).length) {
      setFieldErrors(local)
      return
    }
    const staff = { name: input.name.trim(), specialtyIds: input.specialtyIds }
    try {
      if (editing) {
        await hospitalApi.updateVet(vetId, staff)
      } else {
        await hospitalApi.createVet({
          credentials: { loginId: input['credentials.loginId'].trim(), password: input['credentials.password'] },
          staff,
        })
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setFieldErrors({ 'credentials.loginId': '이미 사용 중인 아이디입니다.' })
        return
      }
      if (err instanceof ApiError && Object.keys(err.fieldErrors).length) {
        setFieldErrors(Object.fromEntries(Object.entries(err.fieldErrors).map(([key, text]) => [FIELD_MAP[key] || key, text])))
        return
      }
      throw err
    }
    navigate('/hospital/vets', { replace: true })
  })

  return (
    <>
      <div className="desk-head">
        <h1>{editing ? '수의사 정보 수정' : '수의사 계정 등록'}</h1>
        <Link to="/hospital/vets" className="text-link">← 목록</Link>
      </div>
      <StatusView loading={vet.loading || specialties.loading} error={vet.error || specialties.error}>
        <form className="card form form-narrow" onSubmit={onSubmit} noValidate>
          {!editing && (
            <>
              <p className="form-section">로그인 계정</p>
              <Field label="아이디" autoComplete="off" maxLength={100} {...bind('credentials.loginId')} />
              <Field label="초기 비밀번호" type="password" autoComplete="new-password" maxLength={128}
                hint="8자 이상. 수의사에게 직접 전달해 주세요." {...bind('credentials.password')} />
              <Field label="비밀번호 확인" type="password" autoComplete="new-password" {...bind('passwordConfirm')} />
              <p className="form-section">수의사 정보</p>
            </>
          )}
          <Field label="이름" maxLength={100} {...bind('name')} />
          <fieldset className="field checks">
            <legend>진료과 <small className="muted">(선택 안 하면 일반 진료)</small></legend>
            <div className="check-grid">
              {specialties.data?.map((s) => (
                <label key={s.id} className={'check' + (values.specialtyIds.includes(s.id) ? ' on' : '')}>
                  <input type="checkbox" checked={values.specialtyIds.includes(s.id)} onChange={() => toggle(s.id)} />
                  {s.name}
                </label>
              ))}
            </div>
          </fieldset>
          {formError && <Notice tone="error">{formError.message}</Notice>}
          <div className="form-actions">
            <Button type="submit" disabled={submitting}>{submitting ? '저장 중…' : editing ? '저장' : '계정 만들기'}</Button>
          </div>
        </form>
      </StatusView>
    </>
  )
}
