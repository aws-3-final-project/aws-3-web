import { useState } from 'react'
import { Link } from 'react-router'
import { hospitalApi } from '@/api/hospital'
import { Notice, StatusView, useAsync } from '@/shared'

export function HospitalVetsPage() {
  const [reload, setReload] = useState(0)
  const [message, setMessage] = useState(null)
  const { data, error, loading } = useAsync(() => hospitalApi.listVets(), [reload])

  // TODO(WAS): VetView에 계정 상태가 없어 현재 상태를 보여 줄 수 없다. 두 동작을 모두 제공한다.
  const onStatus = async (vet, status) => {
    const text = status === 'SUSPENDED'
      ? vet.name + ' 수의사 계정을 정지할까요? 정지되면 로그인과 새 예약 접수가 막힙니다.'
      : vet.name + ' 수의사 계정의 정지를 해제할까요?'
    if (!window.confirm(text)) return
    try {
      await hospitalApi.changeVetStatus(vet.id, status)
      setMessage({ tone: 'info', text: vet.name + ' 수의사 계정을 ' + (status === 'SUSPENDED' ? '정지했습니다.' : '다시 활성화했습니다.') })
      setReload((n) => n + 1)
    } catch (err) {
      setMessage({ tone: 'error', text: err.status === 409 ? '탈퇴했거나 상태를 바꿀 수 없는 계정입니다.' : err.message })
    }
  }

  return (
    <>
      <div className="desk-head">
        <h1>수의사 관리</h1>
        <Link to="/hospital/vets/new" className="btn btn-sm">+ 수의사 계정 등록</Link>
      </div>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <StatusView loading={loading && !data} error={error} empty={!data?.length}
        emptyText="등록된 수의사가 없습니다. 수의사 계정을 만들어야 보호자가 예약할 수 있습니다.">
        <div className="card table-card">
          <table>
            <thead><tr><th>이름</th><th>진료과</th><th className="right">관리</th></tr></thead>
            <tbody>
              {data?.map((vet) => (
                <tr key={vet.id}>
                  <td><strong>🩺 {vet.name}</strong></td>
                  <td>
                    <div className="tags">
                      {vet.specialties.length
                        ? vet.specialties.map((s) => <span key={s.id} className="tag">{s.name}</span>)
                        : <span className="muted">일반 진료</span>}
                    </div>
                  </td>
                  <td className="right nowrap actions">
                    <Link to={'/hospital/vets/' + vet.id + '/edit'} className="btn btn-ghost btn-sm">정보 수정</Link>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => onStatus(vet, 'SUSPENDED')}>계정 정지</button>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => onStatus(vet, 'ACTIVE')}>정지 해제</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted small">계정 상태(활동·정지)는 아직 목록 응답에 없어 표시하지 않습니다.</p>
      </StatusView>
    </>
  )
}
