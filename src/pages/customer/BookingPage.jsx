import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { ApiError } from '@/api/client'
import { customerApi } from '@/api/customer'
import { publicApi } from '@/api/public'
import { Button, Notice, StatusView, useAsync } from '@/shared'
import { formatDate, toLocalDateTime } from '@/shared/utils/datetime'
import { bookingDates, isPastSlot } from '@/features/appointment/slots'
import { SlotPicker } from '@/features/appointment/SlotPicker'
import { petIcon } from '@/features/pet/petIcon'

export function BookingPage() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const hospitalId = params.get('hospitalId') || ''
  const vetId = params.get('vetId') || ''
  const petId = params.get('petId') || ''
  const [dateKey, setDateKey] = useState(() => bookingDates()[0].key)
  const [time, setTime] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  const hospitals = useAsync(() => publicApi.searchHospitals(''), [])
  const pets = useAsync(() => customerApi.listPets(), [])
  const vets = useAsync(() => (hospitalId ? publicApi.listHospitalVets(hospitalId) : Promise.resolve([])), [hospitalId])

  const select = (patch) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(patch)) {
      if (value) next.set(key, value)
      else next.delete(key)
    }
    setParams(next, { replace: true })
    setError(null)
  }

  const hospital = hospitals.data?.find((item) => String(item.id) === hospitalId)
  const vet = vets.data?.find((item) => String(item.id) === vetId)
  const pet = pets.data?.find((item) => String(item.id) === petId)
  const ready = hospital && vet && pet && time && !isPastSlot(dateKey, time)

  const onSubmit = async () => {
    if (!ready) return
    setSubmitting(true)
    setError(null)
    try {
      const result = await customerApi.book({
        hospitalId: Number(hospitalId),
        vetId: Number(vetId),
        petId: Number(petId),
        scheduledAt: toLocalDateTime(dateKey, time),
      })
      navigate('/my/appointments?booked=' + (result?.id ?? ''), { replace: true })
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setError('선택한 시간은 이미 예약이 있습니다. 다른 시간을 골라 주세요.')
      } else {
        setError(err.fieldErrors?.scheduledAt || err.message)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <div className="desk-head"><h1>진료 예약하기</h1></div>
      <StatusView loading={hospitals.loading || pets.loading} error={hospitals.error || pets.error}>
        <div className="booking">
          <div className="booking-steps">
            <section className="card step">
              <h2><span className="step-no">1</span>반려동물</h2>
              {pets.data?.length ? (
                <div className="pick-row">
                  {pets.data.map((item) => (
                    <button key={item.id} type="button"
                      className={'pick' + (String(item.id) === petId ? ' on' : '')}
                      onClick={() => select({ petId: String(item.id) })}>
                      <span aria-hidden="true">{petIcon(item.type?.name)}</span> {item.name}
                      <small>{item.type?.name}</small>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="muted">등록된 반려동물이 없습니다. <Link to="/my/pets/new" className="text-link">반려동물 등록 →</Link></p>
              )}
            </section>

            <section className="card step">
              <h2><span className="step-no">2</span>병원 · 수의사</h2>
              <select aria-label="병원 선택" className="select-wide" value={hospitalId}
                onChange={(event) => select({ hospitalId: event.target.value, vetId: '' })}>
                <option value="">병원을 선택하세요</option>
                {hospitals.data?.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.address}</option>)}
              </select>
              {hospitalId && (
                <StatusView loading={vets.loading} error={vets.error} empty={!vets.data?.length} emptyText="이 병원에 등록된 수의사가 없습니다.">
                  <div className="pick-row">
                    {vets.data?.map((item) => (
                      <button key={item.id} type="button"
                        className={'pick' + (String(item.id) === vetId ? ' on' : '')}
                        onClick={() => select({ vetId: String(item.id) })}>
                        🩺 {item.name}
                        <small>{item.specialties.map((s) => s.name).join(' · ') || '일반 진료'}</small>
                      </button>
                    ))}
                  </div>
                </StatusView>
              )}
            </section>

            <section className="card step">
              <h2><span className="step-no">3</span>날짜 · 시간</h2>
              <SlotPicker dateKey={dateKey} time={time}
                onDate={(key) => { setDateKey(key); setTime(''); setError(null) }}
                onTime={(slot) => { setTime(slot); setError(null) }} />
              <p className="muted small">진료 시간 09:00~18:00, 30분 단위. 이미 찬 시간은 신청할 때 안내됩니다.</p>
            </section>
          </div>

          <aside className="card booking-summary">
            <h2>예약 정보</h2>
            <dl>
              <dt>반려동물</dt><dd>{pet?.name || '-'}</dd>
              <dt>병원</dt><dd>{hospital?.name || '-'}</dd>
              <dt>수의사</dt><dd>{vet ? vet.name + ' 수의사' : '-'}</dd>
              <dt>일시</dt><dd>{time ? formatDate(dateKey) + ' ' + time : '-'}</dd>
            </dl>
            {error && <Notice tone="error">{error}</Notice>}
            <Button onClick={onSubmit} disabled={!ready || submitting}>
              {submitting ? '신청 중…' : '예약 신청'}
            </Button>
            <p className="muted small">병원이 확인하면 ‘예약 확정’으로 바뀝니다.</p>
          </aside>
        </div>
      </StatusView>
    </>
  )
}
