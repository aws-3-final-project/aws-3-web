import { Notice } from './Notice'

// 로딩·오류·빈 목록 공통 처리
export function StatusView({ loading, error, empty, emptyText = '결과가 없습니다.', children }) {
  if (loading) return <p className="muted center">불러오는 중…</p>
  if (error) return <Notice tone="error">{error.message || String(error)}</Notice>
  if (empty) return <div className="empty">{emptyText}</div>
  return children
}
