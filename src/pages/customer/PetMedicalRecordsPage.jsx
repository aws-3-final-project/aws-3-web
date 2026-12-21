import { Link, useParams } from 'react-router'
import { customerApi } from '@/api/customer'
import { StatusView, useAsync } from '@/shared'
import { ageOf, formatDateTime } from '@/shared/utils/datetime'
import { useDirectory } from '@/features/hospital/useDirectory'
import { petIcon } from '@/features/pet/petIcon'

// RecordView에는 appointmentId·vetId만 있어 예약 목록으로 병원·일정을 잇는다.
async function loadMedicalRecords(petId) {
  const [pets, medicalRecords, appointments] = await Promise.all([
    customerApi.listPets(),
    customerApi.listMedicalRecords(petId),
    customerApi.listAppointments(),
  ])
  const byId = Object.fromEntries(appointments.map((item) => [String(item.id), item]))
  return {
    pet: pets.find((item) => String(item.id) === String(petId)) || null,
    medicalRecords: medicalRecords.map((medicalRecord) => ({ ...medicalRecord, appointment: byId[String(medicalRecord.appointmentId)] || null })),
  }
}

export function PetMedicalRecordsPage() {
  const { petId } = useParams()
  const { data, error, loading } = useAsync(() => loadMedicalRecords(petId), [petId])
  const directory = useDirectory((data?.medicalRecords || []).map((medicalRecord) => medicalRecord.appointment?.hospitalId))
  const pet = data?.pet

  return (
    <>
      <div className="desk-head">
        <h1>진료 기록</h1>
        <Link to="/my/pets" className="text-link">← 내 반려동물</Link>
      </div>
      <StatusView loading={loading} error={error}>
        {pet && (
          <div className="card pet-card pet-summary">
            <span className="thumb" aria-hidden="true">{petIcon(pet.type?.name)}</span>
            <div className="pet-card-body">
              <strong>{pet.name}</strong>
              <span className="muted">{pet.type?.name} · {ageOf(pet.birthDate)}</span>
            </div>
            <Link to={'/my/book?petId=' + pet.id} className="btn btn-sm">진료 예약</Link>
          </div>
        )}
        {data?.medicalRecords.length ? (
          <ol className="timeline">
            {data.medicalRecords.map((medicalRecord) => (
              <li key={medicalRecord.appointmentId} className="card record">
                <div className="record-head">
                  <time>{formatDateTime(medicalRecord.recordedAt)}</time>
                  <span className="muted">
                    {medicalRecord.appointment ? directory.hospitalName(medicalRecord.appointment.hospitalId) + ' · ' : ''}
                    {directory.vetName(medicalRecord.vetId)}
                  </span>
                </div>
                <dl className="record-body">
                  <dt>진단</dt><dd>{medicalRecord.diagnosis}</dd>
                  <dt>처방</dt><dd>{medicalRecord.prescription || '처방 없음'}</dd>
                </dl>
              </li>
            ))}
          </ol>
        ) : (
          <div className="empty">아직 진료 기록이 없습니다.</div>
        )}
      </StatusView>
    </>
  )
}
