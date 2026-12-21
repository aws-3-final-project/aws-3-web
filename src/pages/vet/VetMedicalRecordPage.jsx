import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { vetApi } from '@/api/vet'
import { Button, Field, Notice, StatusView, useAsync, useForm } from '@/shared'
import { ageOf, formatDate, formatDateTime } from '@/shared/utils/datetime'
import { StatusBadge } from '@/features/appointment/StatusBadge'
import { dateKeyOf } from '@/features/appointment/schedule'
import { petIcon } from '@/features/pet/petIcon'

// TODO(WAS): 예약 단건 조회가 없어 담당 예약 목록에서 찾는다.
async function loadAppointment(appointmentId) {
  const list = await vetApi.listSchedule()
  const found = list.find((item) => String(item.id) === String(appointmentId))
  if (!found) throw new ApiError(404, null, '담당 예약을 찾을 수 없습니다.')
  return found
}

const NOT_WRITABLE = {
  REQUESTED: '병원이 아직 승인하지 않은 예약입니다. 승인 후 진료 기록을 작성할 수 있습니다.',
  COMPLETED: '이미 진료 기록이 작성된 예약입니다.',
  CANCELLED: '취소된 예약이라 진료 기록을 작성할 수 없습니다.',
}

const MAX = 100000 // WAS Treatment @Size(max = 100000)

export function VetMedicalRecordPage() {
  const { appointmentId } = useParams()
  const navigate = useNavigate()
  const { data: appointment, error, loading } = useAsync(() => loadAppointment(appointmentId), [appointmentId])
  const { values, bind, submit, submitting, formError, setFieldErrors } = useForm({ diagnosis: '', prescription: '' })
  const back = appointment ? '/vet/schedule?date=' + dateKeyOf(appointment.scheduledAt) : '/vet/schedule'

  const onSubmit = submit(async (input) => {
    if (!input.diagnosis.trim()) {
      setFieldErrors({ diagnosis: '진단 내용을 입력해 주세요.' })
      return
    }
    try {
      await vetApi.writeMedicalRecord(appointmentId, {
        diagnosis: input.diagnosis.trim(),
        prescription: input.prescription.trim() || null,
      })
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        throw new ApiError(409, err.problem, '이미 기록이 작성되었거나 진료할 수 없는 상태의 예약입니다. 일정을 새로고침해 주세요.')
      }
      throw err
    }
    navigate(back + '&recorded=' + appointmentId, { replace: true })
  })

  const textarea = (name, rows, placeholder) => {
    const field = bind(name)
    return (
      <Field label={name === 'diagnosis' ? '진단 (필수)' : '처방 (선택)'} name={name} error={field.error}
        hint={field.value.length > MAX * 0.9 ? field.value.length.toLocaleString() + ' / ' + MAX.toLocaleString() + '자' : undefined}>
        <textarea id={'f-' + name} name={name} rows={rows} maxLength={MAX} placeholder={placeholder}
          value={field.value} onChange={field.onChange} aria-invalid={Boolean(field.error)} />
      </Field>
    )
  }

  const pet = appointment?.pet

  return (
    <>
      <div className="desk-head">
        <h1>진료 기록 작성</h1>
        <Link to={back} className="text-link">← 진료 일정</Link>
      </div>
      <StatusView loading={loading} error={error}>
        {appointment && (
          <div className="record-layout">
            <aside className="card patient-card">
              <span className="thumb thumb-lg" aria-hidden="true">{petIcon(pet?.type?.name)}</span>
              <strong className="patient-name">{pet?.name}</strong>
              <dl>
                <dt>종류</dt><dd>{pet?.type?.name}</dd>
                <dt>나이</dt><dd>{ageOf(pet?.birthDate)} ({formatDate(pet?.birthDate)} 생)</dd>
                <dt>예약</dt><dd>{formatDateTime(appointment.scheduledAt)}</dd>
                <dt>상태</dt><dd><StatusBadge status={appointment.status} /></dd>
              </dl>
            </aside>

            {appointment.status === 'APPROVED' ? (
              <form className="card form record-form" onSubmit={onSubmit} noValidate>
                {textarea('diagnosis', 7, '증상, 검사 결과, 진단명을 적어 주세요.')}
                {textarea('prescription', 5, '처방 약, 용법, 주의 사항 (없으면 비워 두세요)')}
                {formError && <Notice tone="error">{formError.message}</Notice>}
                <div className="form-actions spread">
                  <span className="muted small">저장하면 수정할 수 없고 예약이 ‘진료 완료’로 바뀝니다. 기록은 암호화되어 보관됩니다.</span>
                  <Button type="submit" disabled={submitting || !values.diagnosis.trim()}>
                    {submitting ? '저장 중…' : '기록 저장'}
                  </Button>
                </div>
              </form>
            ) : (
              <div className="card">
                <Notice tone="info">{NOT_WRITABLE[appointment.status]}</Notice>
              </div>
            )}
          </div>
        )}
      </StatusView>
    </>
  )
}
