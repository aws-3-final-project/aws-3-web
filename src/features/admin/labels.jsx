export const USER_ROLE = { ADMIN: '플랫폼 관리자', HOSPITAL_MANAGER: '병원 관리자', VET: '수의사', CUSTOMER: '보호자' }

export const USER_STATUS = {
  ACTIVE: { label: '활동', tone: 'ok' },
  SUSPENDED: { label: '정지', tone: 'req' },
  WITHDRAWN: { label: '탈퇴', tone: 'cancel' },
}

export const HOSPITAL_APPLICATION_STATUS = {
  PENDING: { label: '심사 대기', tone: 'req' },
  APPROVED: { label: '승인', tone: 'ok' },
  REJECTED: { label: '반려', tone: 'cancel' },
}

export function Badge({ meta }) {
  return <span className={'badge badge-' + meta.tone}>{meta.label}</span>
}
