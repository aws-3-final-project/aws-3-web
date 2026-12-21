import { Link, useNavigate } from 'react-router'
import { publicApi } from '@/api/public'
import { StatusView, useAsync } from '@/shared'
import { HospitalCard } from '@/features/hospital/HospitalCard'
import { SearchBar } from '@/features/hospital/SearchBar'

const PREVIEW_COUNT = 6

export function HomePage() {
  const navigate = useNavigate()
  const hospitals = useAsync(() => publicApi.searchHospitals(''), [])
  const specialties = useAsync(() => publicApi.listSpecialties(), [])

  return (
    <>
      <section className="hero">
        <div className="container">
          <h1>우리 아이 진료,<br />가까운 동물병원에 바로 예약하세요.</h1>
          <p>병원과 수의사를 찾고, 원하는 시간에 예약하고, 진료 기록까지 한곳에서.</p>
          <SearchBar
            large
            placeholder="병원 이름으로 검색"
            onSearch={(name) => navigate('/hospitals' + (name ? '?name=' + encodeURIComponent(name) : ''))}
          />
          {specialties.data?.length > 0 && (
            <div className="chips" aria-label="진료 과목">
              {specialties.data.map((item) => <span key={item.id} className="chip">{item.name}</span>)}
            </div>
          )}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>VitaPet 제휴 병원</h2>
          <Link to="/hospitals" className="text-link">전체 보기 →</Link>
        </div>
        <StatusView
          loading={hospitals.loading}
          error={hospitals.error}
          empty={!hospitals.data?.length}
          emptyText="아직 등록된 병원이 없습니다."
        >
          <div className="grid-3">
            {hospitals.data?.slice(0, PREVIEW_COUNT).map((hospital) => (
              <HospitalCard key={hospital.id} hospital={hospital} />
            ))}
          </div>
        </StatusView>
      </section>

      <section className="container section">
        <div className="cta-banner">
          <div>
            <strong>동물병원을 운영하고 계신가요?</strong>
            <p>VitaPet에 입점하고 온라인 예약과 진료 기록 관리를 시작하세요.</p>
          </div>
          <Link to="/partner/apply" className="btn">입점 신청하기</Link>
        </div>
      </section>
    </>
  )
}
