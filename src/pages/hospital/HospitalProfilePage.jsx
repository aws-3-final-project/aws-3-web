import { useEffect, useState } from 'react'
import { ApiError } from '@/api/client'
import { hospitalApi } from '@/api/hospital'
import { publicApi } from '@/api/public'
import { Button, Field, Notice, StatusView, useAsync, useForm } from '@/shared'
import { useSessionStore } from '@/stores/sessionStore'

// TODO(WAS): 내 병원 조회 API가 없어 공개 병원 목록에서 찾아 채운다.
async function loadHospital(hospitalId) {
  const hospitals = await publicApi.searchHospitals('')
  const found = hospitals.find((item) => String(item.id) === String(hospitalId))
  if (!found) throw new ApiError(404, null, '병원 정보를 찾을 수 없습니다.')
  return found
}

export function HospitalProfilePage() {
  const hospitalId = useSessionStore((state) => state.user?.hospitalId)
  const hospital = useAsync(() => loadHospital(hospitalId), [hospitalId])
  const [saved, setSaved] = useState(false)
  const { bind, setValues, submit, submitting, formError, setFieldErrors } = useForm({ name: '', address: '', phone: '' })

  useEffect(() => {
    if (hospital.data) setValues({ name: hospital.data.name, address: hospital.data.address, phone: hospital.data.phone })
  }, [hospital.data, setValues])

  const onSubmit = submit(async (input) => {
    setSaved(false)
    const trimmed = { name: input.name.trim(), address: input.address.trim(), phone: input.phone.trim() }
    const local = {}
    if (!trimmed.name) local.name = '병원 이름을 입력해 주세요.'
    if (!trimmed.address) local.address = '주소를 입력해 주세요.'
    if (!trimmed.phone) local.phone = '전화번호를 입력해 주세요.'
    if (Object.keys(local).length) {
      setFieldErrors(local)
      return
    }
    await hospitalApi.updateProfile(trimmed)
    setSaved(true)
  })

  return (
    <>
      <div className="desk-head"><h1>병원 정보</h1></div>
      <p className="muted lead">병원 찾기 화면에 보호자에게 보이는 정보입니다.</p>
      <StatusView loading={hospital.loading} error={hospital.error}>
        <form className="card form form-narrow" onSubmit={onSubmit} noValidate>
          <Field label="병원 이름" maxLength={150} {...bind('name')} />
          <Field label="주소" maxLength={255} {...bind('address')} />
          <Field label="전화번호" maxLength={30} placeholder="02-123-4567" {...bind('phone')} />
          {saved && <Notice>병원 정보를 저장했습니다.</Notice>}
          {formError && <Notice tone="error">{formError.message}</Notice>}
          <div className="form-actions">
            <Button type="submit" disabled={submitting}>{submitting ? '저장 중…' : '저장'}</Button>
          </div>
        </form>
      </StatusView>
    </>
  )
}
