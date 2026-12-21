import { NavLink, Outlet } from 'react-router'

// 보호자 영역: 상단 GNB(PublicLayout) 아래 좌측 메뉴 + 본문
export function MyLayout() {
  return (
    <div className="container desk">
      <aside className="side" aria-label="보호자 메뉴">
        <p className="side-title">마이페이지</p>
        <NavLink to="/my/appointments">내 예약</NavLink>
        <NavLink to="/my/book">진료 예약하기</NavLink>
        <NavLink to="/my/pets">내 반려동물</NavLink>
        <NavLink to="/my/profile">내 정보</NavLink>
      </aside>
      <section className="desk-body">
        <Outlet />
      </section>
    </div>
  )
}
