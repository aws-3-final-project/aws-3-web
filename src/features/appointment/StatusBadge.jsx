import { APPOINTMENT_STATUS } from './status'

export function StatusBadge({ status }) {
  const meta = APPOINTMENT_STATUS[status] || { label: status, tone: 'cancel' }
  return <span className={'badge badge-' + meta.tone}>{meta.label}</span>
}
