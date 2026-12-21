import { Link } from 'react-router'
import { adminApi } from '@/api/admin'
import { StatusView, useAsync } from '@/shared'

async function load() {
  const [summary, hospitalApplications] = await Promise.all([adminApi.dashboard(), adminApi.listHospitalApplications()])
  return { summary, pending: hospitalApplications.filter((a) => a.status === 'PENDING').length }
}

const fmt = (n) => Number(n).toLocaleString('ko-KR')

export function AdminDashboardPage() {
  const { data, error, loading } = useAsync(load, [])
  return (
    <>
      <div className="desk-head"><h1>대시보드</h1></div>
      <StatusView loading={loading} error={error}>
        {data && (
          <>
            <div className="stats stats-4">
              <Link to="/admin/hospital-applications" className={'card stat' + (data.pending ? ' stat-alert' : '')}>
                <span>심사 대기 입점 신청</span><b>{fmt(data.pending)}</b>
              </Link>
              <div className="card stat"><span>입점 병원</span><b>{fmt(data.summary.hospitals)}</b></div>
              <div className="card stat"><span>전체 예약</span><b>{fmt(data.summary.appointments)}</b></div>
              <Link to="/admin/users" className="card stat"><span>전체 계정</span><b>{fmt(data.summary.users)}</b></Link>
            </div>
            {data.pending > 0 && (
              <p className="muted">
                심사를 기다리는 입점 신청이 {data.pending}건 있습니다. <Link to="/admin/hospital-applications" className="text-link">심사하러 가기 →</Link>
              </p>
            )}
          </>
        )}
      </StatusView>
    </>
  )
}
