import { NavLink, Outlet } from 'react-router'
import { useSessionStore } from '@/stores/sessionStore'
import { useDirectory } from '@/features/hospital/useDirectory'

// 수의사 영역: 소속 병원 이름 + 좌측 메뉴
export function VetLayout() {
  const hospitalId = useSessionStore((state) => state.user?.hospitalId)
  const directory = useDirectory([hospitalId])

  return (
    <div className="container desk">
      <aside className="side" aria-label="수의사 메뉴">
        <p className="side-title">{hospitalId ? directory.hospitalName(hospitalId) : '수의사'}</p>
        <NavLink to="/vet/schedule">진료 일정</NavLink>
        <NavLink to="/vet/pending">기록 작성 대기</NavLink>
      </aside>
      <section className="desk-body">
        <Outlet />
      </section>
    </div>
  )
}
