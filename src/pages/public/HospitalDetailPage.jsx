import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { publicApi } from '@/api/public'
import { useSessionStore } from '@/stores/sessionStore'
import { Notice, StatusView, useAsync } from '@/shared'
import { SearchBar } from '@/features/hospital/SearchBar'

export function HospitalDetailPage() {
  const { hospitalId } = useParams()
  const [vetName, setVetName] = useState('')
  const hospital = useAsync(() => publicApi.getHospital(hospitalId), [hospitalId])
  const vets = useAsync(() => publicApi.listHospitalVets(hospitalId, vetName), [hospitalId, vetName])

  return (
    <div className="container page">
      <Link to="/hospitals" className="text-link back">← 병원 목록</Link>
      <StatusView loading={hospital.loading} error={hospital.error}>
        {hospital.data && (
          <>
            <section className="card hospital-head">
              <span className="thumb thumb-lg" aria-hidden="true">🏥</span>
              <div>
                <h1>{hospital.data.name}</h1>
                <p className="muted">{hospital.data.address}</p>
                <p className="muted">☎ {hospital.data.phone}</p>
              </div>
            </section>

            <section className="section">
              <div className="section-head">
                <h2>수의사</h2>
                <SearchBar placeholder="수의사 이름" onSearch={setVetName} />
              </div>
              <StatusView
                loading={vets.loading}
                error={vets.error}
                empty={!vets.data?.length}
                emptyText="등록된 수의사가 없습니다."
              >
                <div className="grid-2">
                  {vets.data?.map((vet) => <VetCard key={vet.id} vet={vet} hospitalId={hospital.data.id} />)}
                </div>
              </StatusView>
            </section>
          </>
        )}
      </StatusView>
    </div>
  )
}

function VetCard({ vet, hospitalId }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { status, user } = useSessionStore()
  const [notice, setNotice] = useState(null)

  const onBook = () => {
    if (status !== 'authenticated') {
      navigate('/login?redirect=' + encodeURIComponent(location.pathname))
      return
    }
    if (user?.role !== 'CUSTOMER') {
      setNotice('예약은 보호자 계정으로만 할 수 있습니다.')
      return
    }
    navigate('/my/book?hospitalId=' + hospitalId + '&vetId=' + vet.id)
  }

  return (
    <div className="card vet-card">
      <span className="thumb" aria-hidden="true">🩺</span>
      <div className="vet-card-body">
        <strong>{vet.name} 수의사</strong>
        <div className="tags">
          {vet.specialties.length
            ? vet.specialties.map((item) => <span key={item.id} className="tag">{item.name}</span>)
            : <span className="tag">일반 진료</span>}
        </div>
        {notice && <Notice tone="error">{notice}</Notice>}
      </div>
      <button className="btn btn-sm" onClick={onBook}>예약하기</button>
    </div>
  )
}
