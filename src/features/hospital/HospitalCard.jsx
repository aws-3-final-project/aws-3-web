import { Link } from 'react-router'

export function HospitalCard({ hospital }) {
  return (
    <Link to={'/hospitals/' + hospital.id} className="card hospital-card">
      <span className="thumb" aria-hidden="true">🏥</span>
      <span className="hospital-card-body">
        <strong>{hospital.name}</strong>
        <span className="muted">{hospital.address}</span>
        <span className="muted">☎ {hospital.phone}</span>
      </span>
      <span className="hospital-card-go">상세 보기 →</span>
    </Link>
  )
}
