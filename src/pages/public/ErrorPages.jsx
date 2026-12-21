import { Link } from 'react-router'

function ErrorPage({ code, title, text }) {
  return (
    <div className="container page narrow">
      <div className="card done">
        <span className="error-code">{code}</span>
        <h1>{title}</h1>
        <p className="muted">{text}</p>
        <Link to="/" className="btn">홈으로</Link>
      </div>
    </div>
  )
}

export const ForbiddenPage = () => (
  <ErrorPage code="403" title="접근 권한이 없습니다." text="현재 계정으로는 이 화면을 볼 수 없습니다." />
)

export const NotFoundPage = () => (
  <ErrorPage code="404" title="페이지를 찾을 수 없습니다." text="주소가 바뀌었거나 없는 페이지입니다." />
)
