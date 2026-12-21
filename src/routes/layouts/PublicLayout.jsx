import { Link, NavLink, Outlet, ScrollRestoration, useNavigate } from 'react-router'
import { HOME_BY_ROLE, useSessionStore } from '@/stores/sessionStore'

const USER_ROLE = { ADMIN: '관리자', HOSPITAL_MANAGER: '병원 관리자', VET: '수의사', CUSTOMER: '보호자' }

const meta = (name) => document.querySelector('meta[name="' + name + '"]')?.content

export function PublicLayout() {
  const navigate = useNavigate()
  const { status, user, logout } = useSessionStore()

  const onLogout = async () => {
    await logout()
    navigate('/')
  }

  const onLogoutAll = async () => {
    if (!window.confirm('이 계정으로 로그인한 모든 브라우저에서 로그아웃할까요?')) return
    await logout({ all: true })
    navigate('/')
  }

  const webAz = meta('web-availability-zone')
  const webInstanceId = meta('web-instance-id')

  return (
    <div className="site">
      <ScrollRestoration />
      <header className="gnb">
        <div className="gnb-inner">
          <Link to="/" className="brand" aria-label="VitaPet 홈">
            <span className="brand-mark">🐾</span>VitaPet
          </Link>
          <nav className="gnb-menu" aria-label="주 메뉴">
            <NavLink to="/hospitals">병원 찾기</NavLink>
            <NavLink to="/partner/apply">병원 입점 신청</NavLink>
          </nav>
          <div className="gnb-auth">
            {status === 'authenticated' ? (
              <>
                <Link to={HOME_BY_ROLE[user?.role] || '/'} className="gnb-user">
                  {USER_ROLE[user?.role] || '내 메뉴'}
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={onLogout}>로그아웃</button>
                <button className="btn btn-ghost btn-sm" onClick={onLogoutAll}>모든 기기 로그아웃</button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost btn-sm">로그인</Link>
                <Link to="/signup" className="btn btn-sm">회원가입</Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="footer-inner">
          <strong>VitaPet</strong>
          <small>
            반려동물 병원 예약·진료 기록 서비스
            {webAz && <> · WEB AZ: {webAz}</>}
            {webInstanceId && <> · WEB 인스턴스: {webInstanceId}</>}
          </small>
        </div>
      </footer>
    </div>
  )
}
