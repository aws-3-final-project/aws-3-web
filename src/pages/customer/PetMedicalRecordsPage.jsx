import { Link, useParams } from 'react-router'
import { customerApi } from '@/api/customer'
import { StatusView, useAsync } from '@/shared'
import { ageOf, formatDateTime } from '@/shared/utils/datetime'
import { petIcon } from '@/features/pet/petIcon'

// RecordView {appointmentId, hospitalId, hospitalName, vetId, vetName, diagnosis, prescription, recordedAt}
async function loadMedicalRecords(petId) {
  const [pets, medicalRecords] = await Promise.all([
    customerApi.listPets(),
    customerApi.listMedicalRecords(petId),
  ])
  return { pet: pets.find((item) => String(item.id) === String(petId)) || null, medicalRecords }
}

export function PetMedicalRecordsPage() {
  const { petId } = useParams()
  const { data, error, loading } = useAsync(() => loadMedicalRecords(petId), [petId])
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
                    {medicalRecord.hospitalName} · {medicalRecord.vetName} 수의사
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
