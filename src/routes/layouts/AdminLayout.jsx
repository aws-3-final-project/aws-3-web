import { NavLink, Outlet } from 'react-router'

// 플랫폼 관리자 영역: 좌측 메뉴
export function AdminLayout() {
  return (
    <div className="container desk">
      <aside className="side" aria-label="관리자 메뉴">
        <p className="side-title">VitaPet 관리자</p>
        <NavLink to="/admin" end>대시보드</NavLink>
        <NavLink to="/admin/hospital-applications">입점 신청</NavLink>
        <NavLink to="/admin/users">계정 관리</NavLink>
        <NavLink to="/admin/types-specialties">기준 정보</NavLink>
      </aside>
      <section className="desk-body">
        <Outlet />
      </section>
    </div>
  )
}
