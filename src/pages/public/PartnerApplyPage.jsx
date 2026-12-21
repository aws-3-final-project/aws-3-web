import { useState } from 'react'
import { Link } from 'react-router'
import { publicApi } from '@/api/public'
import { Button, Field, Notice, useForm } from '@/shared'

const PHONE_HINT = '숫자, +, -, 괄호, 공백만 입력할 수 있습니다.'

export function PartnerApplyPage() {
  const [hospitalApplicationId, setHospitalApplicationId] = useState(null)
  const { bind, submit, submitting, formError } = useForm({
    'hospital.name': '',
    'hospital.address': '',
    'hospital.phone': '',
    applicantPhone: '',
  })

  const onSubmit = submit(async (values) => {
    const result = await publicApi.submitHospitalApplication({
      hospital: {
        name: values['hospital.name'].trim(),
        address: values['hospital.address'].trim(),
        phone: values['hospital.phone'].trim(),
      },
      applicantPhone: values.applicantPhone.trim(),
    })
    setHospitalApplicationId(result?.id ?? '')
  })

  if (hospitalApplicationId !== null) {
    return (
      <div className="container page narrow">
        <div className="card done">
          <span className="done-mark" aria-hidden="true">✓</span>
          <h1>입점 신청이 접수되었습니다.</h1>
          <p className="muted">
            {hospitalApplicationId !== '' && <>신청 번호 <b>#{hospitalApplicationId}</b> · </>}
            관리자 검토 후 신청하신 연락처로 안내드립니다.
          </p>
          <Link to="/" className="btn">홈으로</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container page narrow">
      <h1>병원 입점 신청</h1>
      <p className="muted">승인되면 병원 관리자 계정이 발급되고, 수의사 등록과 예약 관리를 시작할 수 있습니다.</p>
      <form className="card form" onSubmit={onSubmit} noValidate>
        <h2 className="form-title">병원 정보</h2>
        <Field label="병원 이름" required maxLength={150} {...bind('hospital.name')} />
        <Field label="주소" required maxLength={255} {...bind('hospital.address')} />
        <Field label="병원 대표 전화" required maxLength={30} inputMode="tel" hint={PHONE_HINT} {...bind('hospital.phone')} />
        <h2 className="form-title">신청자</h2>
        <Field label="신청자 연락처" required maxLength={30} inputMode="tel" hint="검토 결과를 안내받을 번호" {...bind('applicantPhone')} />
        {formError && <Notice tone="error">{formError.message}</Notice>}
        <div className="form-actions">
          <Button type="submit" disabled={submitting}>{submitting ? '접수 중…' : '입점 신청'}</Button>
        </div>
      </form>
    </div>
  )
}
