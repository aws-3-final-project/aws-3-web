import { NavLink, Outlet } from 'react-router'
import { useSessionStore } from '@/stores/sessionStore'
import { publicApi } from '@/api/public'
import { useAsync } from '@/shared'

// 수의사 영역: 소속 병원 이름 + 좌측 메뉴
export function VetLayout() {
  const hospitalId = useSessionStore((state) => state.user?.hospitalId)
  const hospital = useAsync(() => (hospitalId ? publicApi.getHospital(hospitalId) : Promise.resolve(null)), [hospitalId])

  return (
    <div className="container desk">
      <aside className="side" aria-label="수의사 메뉴">
        <p className="side-title">{hospital.data?.name || '수의사'}</p>
        <NavLink to="/vet/schedule">진료 일정</NavLink>
        <NavLink to="/vet/pending">기록 작성 대기</NavLink>
      </aside>
      <section className="desk-body">
        <Outlet />
      </section>
    </div>
  )
}
