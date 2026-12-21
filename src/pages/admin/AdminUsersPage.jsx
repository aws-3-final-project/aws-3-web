import { useCallback, useEffect, useState } from 'react'
import { adminApi } from '@/api/admin'
import { Notice, StatusView, useAsync } from '@/shared'
import { useSessionStore } from '@/stores/sessionStore'
import { publicApi } from '@/api/public'
import { USER_STATUS, Badge, USER_ROLE } from '@/features/admin/labels'

const PAGE = 100 // WAS가 한 번에 주는 건수

export function AdminUsersPage() {
  const myId = useSessionStore((state) => state.user?.userId)
  const [users, setUsers] = useState([])
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [role, setRole] = useState('')
  const [query, setQuery] = useState('')
  // AccountView에는 hospitalId만 있어 병원 이름은 공개 병원 목록으로 채운다.
  const hospitals = useAsync(() => publicApi.searchHospitals(''), [])
  const hospitalName = (id) => hospitals.data?.find((h) => h.id === id)?.name || '병원 #' + id

  const loadPage = useCallback(async (after) => {
    setLoading(true)
    setError(null)
    try {
      const page = await adminApi.listUsers(after)
      setUsers((prev) => (after ? [...prev, ...page] : page))
      setHasMore(page.length === PAGE)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { loadPage(0) }, [loadPage])

  const onStatus = async (user, status) => {
    const verb = { SUSPENDED: '정지', ACTIVE: '활동으로 복구', WITHDRAWN: '탈퇴 처리' }[status]
    const warn = status === 'WITHDRAWN' ? ' 탈퇴 처리한 계정은 되돌릴 수 없습니다.' : ''
    if (!window.confirm(user.loginId + ' 계정을 ' + verb + '할까요?' + warn)) return
    try {
      await adminApi.changeUserStatus(user.id, status)
      setUsers((prev) => prev.map((a) => (a.id === user.id ? { ...a, status } : a)))
      setMessage({ tone: 'info', text: user.loginId + ' 계정을 ' + verb + '했습니다.' })
    } catch (err) {
      setMessage({ tone: 'error', text: err.status === 409 ? '본인 계정이거나 탈퇴한 계정은 바꿀 수 없습니다.' : err.message })
    }
  }

  const keyword = query.trim().toLowerCase()
  const rows = users.filter((a) => (!role || a.role === role) && (!keyword || a.loginId.toLowerCase().includes(keyword)))

  return (
    <>
      <div className="desk-head"><h1>계정 관리</h1></div>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <div className="toolbar">
        <div className="tabs" role="tablist">
          {['', 'CUSTOMER', 'VET', 'HOSPITAL_MANAGER', 'ADMIN'].map((key) => (
            <button key={key} type="button" role="tab" aria-selected={role === key}
              className={'tab' + (role === key ? ' on' : '')} onClick={() => setRole(key)}>
              {key ? USER_ROLE[key] : '전체'}
            </button>
          ))}
        </div>
        <input type="search" className="select-auto" placeholder="아이디 검색" aria-label="아이디 검색"
          value={query} onChange={(event) => setQuery(event.target.value)} />
      </div>
      <StatusView loading={loading && !users.length} error={!users.length && error}>
        {rows.length ? (
          <div className="card table-card">
            <table>
              <thead><tr><th>#</th><th>아이디</th><th>역할</th><th>소속 병원</th><th>상태</th><th /></tr></thead>
              <tbody>
                {rows.map((a) => {
                  const self = a.id === myId
                  return (
                    <tr key={a.id} className={a.status === 'WITHDRAWN' ? 'row-dim' : ''}>
                      <td className="muted">{a.id}</td>
                      <td><strong>{a.loginId}</strong>{self && <span className="tag">나</span>}</td>
                      <td>{USER_ROLE[a.role] || a.role}</td>
                      <td>{a.hospitalId ? hospitalName(a.hospitalId) : <span className="muted">-</span>}</td>
                      <td><Badge meta={USER_STATUS[a.status] || { label: a.status, tone: 'cancel' }} /></td>
                      <td className="right nowrap actions">
                        {!self && a.status === 'ACTIVE' && (
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => onStatus(a, 'SUSPENDED')}>정지</button>
                        )}
                        {!self && a.status === 'SUSPENDED' && (
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onStatus(a, 'ACTIVE')}>정지 해제</button>
                        )}
                        {!self && a.status !== 'WITHDRAWN' && (
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onStatus(a, 'WITHDRAWN')}>탈퇴 처리</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          !loading && <div className="empty">조건에 맞는 계정이 없습니다.</div>
        )}
        {error && users.length > 0 && <Notice tone="error">{error.message}</Notice>}
        <div className="more">
          <span className="muted small">불러온 계정 {users.length}개{(role || keyword) && ' 중 ' + rows.length + '개 표시'}</span>
          {hasMore && (
            <button type="button" className="btn btn-ghost btn-sm" disabled={loading}
              onClick={() => loadPage(users[users.length - 1]?.id ?? 0)}>
              {loading ? '불러오는 중…' : '더 불러오기'}
            </button>
          )}
        </div>
      </StatusView>
    </>
  )
}
