import { NavLink, Outlet } from 'react-router'
import { useSessionStore } from '@/stores/sessionStore'
import { hospitalApi } from '@/api/hospital'
import { useAsync } from '@/shared'

// 병원 관리자 영역: 병원 이름 + 좌측 메뉴
export function HospitalLayout() {
  const hospitalId = useSessionStore((state) => state.user?.hospitalId)
  const hospital = useAsync(() => (hospitalId ? hospitalApi.getProfile() : Promise.resolve(null)), [hospitalId])

  return (
    <div className="container desk">
      <aside className="side" aria-label="병원 관리 메뉴">
        <p className="side-title">{hospital.data?.name || '병원 관리'}</p>
        <NavLink to="/hospital/appointments">예약 관리</NavLink>
        <NavLink to="/hospital/vets">수의사 관리</NavLink>
        <NavLink to="/hospital/profile">병원 정보</NavLink>
      </aside>
      <section className="desk-body">
        <Outlet />
      </section>
    </div>
  )
}
