export const APPOINTMENT_STATUS = {
  REQUESTED: { label: '예약 신청', tone: 'req' },
  APPROVED: { label: '예약 확정', tone: 'ok' },
  COMPLETED: { label: '진료 완료', tone: 'done' },
  CANCELLED: { label: '취소됨', tone: 'cancel' },
}

// WAS Appointment.isOpen()과 같은 기준: 신청·확정 상태만 취소할 수 있다.
export const isOpen = (status) => status === 'REQUESTED' || status === 'APPROVED'
