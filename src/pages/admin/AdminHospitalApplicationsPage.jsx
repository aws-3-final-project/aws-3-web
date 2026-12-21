import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { ApiError } from '@/api/client'
import { adminApi } from '@/api/admin'
import { Button, Dialog, Field, Notice, StatusView, useAsync, useForm } from '@/shared'
import { HOSPITAL_APPLICATION_STATUS, Badge } from '@/features/admin/labels'

const TABS = ['PENDING', 'APPROVED', 'REJECTED']

// 승인 = 병원 생성 + 병원 관리자 계정 발급. 계정 아이디·초기 비밀번호를 여기서 정한다.
function ApproveDialog({ hospitalApplication, onClose, onDone }) {
  const { bind, submit, submitting, formError, setFieldErrors } = useForm({ loginId: '', password: '', passwordConfirm: '' })

  const onSubmit = submit(async (input) => {
    const local = {}
    if (!input.loginId.trim()) local.loginId = '아이디를 입력해 주세요.'
    if (input.password.length < 8) local.password = '비밀번호는 8자 이상이어야 합니다.'
    else if (input.password !== input.passwordConfirm) local.passwordConfirm = '비밀번호가 일치하지 않습니다.'
    if (Object.keys(local).length) {
      setFieldErrors(local)
      return
    }
    try {
      await adminApi.approveHospitalApplication(hospitalApplication.id, { loginId: input.loginId.trim(), password: input.password })
    } catch (err) {
      // 409: 아이디 중복 또는 이미 처리된 신청 — 서버가 구분해 주지 않는다.
      if (err instanceof ApiError && err.status === 409) {
        setFieldErrors({ loginId: '이미 사용 중인 아이디이거나, 이미 처리된 신청입니다.' })
        return
      }
      throw err
    }
    onDone(input.loginId.trim())
  })

  return (
    <Dialog title="입점 승인" onClose={onClose} width={480}>
      <p className="muted">
        <b>{hospitalApplication.name}</b>을(를) 등록하고 병원 관리자 계정을 발급합니다.
        발급한 아이디와 초기 비밀번호는 신청자({hospitalApplication.applicantPhone})에게 직접 전달해 주세요.
      </p>
      <form className="form-plain" onSubmit={onSubmit} noValidate>
        <Field label="관리자 아이디" autoComplete="off" maxLength={100} {...bind('loginId')} />
        <Field label="초기 비밀번호" type="password" autoComplete="new-password" maxLength={128} hint="8자 이상" {...bind('password')} />
        <Field label="비밀번호 확인" type="password" autoComplete="new-password" {...bind('passwordConfirm')} />
        {formError && <Notice tone="error">{formError.message}</Notice>}
        <div className="form-actions">
          <Button variant="ghost" onClick={onClose}>닫기</Button>
          <Button type="submit" disabled={submitting}>{submitting ? '승인 중…' : '승인하고 계정 발급'}</Button>
        </div>
      </form>
    </Dialog>
  )
}

export function AdminHospitalApplicationsPage() {
  const [params, setParams] = useSearchParams()
  const tab = TABS.includes(params.get('status')) ? params.get('status') : 'PENDING'
  const [reload, setReload] = useState(0)
  const [message, setMessage] = useState(null)
  const [approving, setApproving] = useState(null)
  const { data, error, loading } = useAsync(() => adminApi.listHospitalApplications(), [reload])

  const rows = (data || []).filter((a) => a.status === tab)
  const count = (status) => (data || []).filter((a) => a.status === status).length
  const refresh = (tone, text) => {
    setMessage({ tone, text })
    setReload((n) => n + 1)
  }

  const onReject = async (hospitalApplication) => {
    if (!window.confirm(hospitalApplication.name + ' 입점 신청을 반려할까요? 반려한 신청은 되돌릴 수 없습니다.')) return
    try {
      await adminApi.rejectHospitalApplication(hospitalApplication.id)
      refresh('info', hospitalApplication.name + ' 입점 신청을 반려했습니다.')
    } catch (err) {
      refresh('error', err.status === 409 ? '이미 처리된 신청입니다. 목록을 새로 불러왔습니다.' : err.message)
    }
  }

  return (
    <>
      <div className="desk-head"><h1>입점 신청</h1></div>
      {message && <Notice tone={message.tone}>{message.text}</Notice>}
      <StatusView loading={loading && !data} error={error}>
        <div className="toolbar">
          <div className="tabs" role="tablist">
            {TABS.map((key) => (
              <button key={key} type="button" role="tab" aria-selected={tab === key}
                className={'tab' + (tab === key ? ' on' : '')}
                onClick={() => setParams(key === 'PENDING' ? {} : { status: key }, { replace: true })}>
                {HOSPITAL_APPLICATION_STATUS[key].label}<b>{count(key)}</b>
              </button>
            ))}
          </div>
        </div>
        {rows.length ? (
          <div className="card table-card">
            <table>
              <thead><tr><th>병원</th><th>병원 전화</th><th>신청자 연락처</th><th>상태</th><th /></tr></thead>
              <tbody>
                {rows.map((a) => (
                  <tr key={a.id}>
                    <td><strong>{a.name}</strong><div className="muted small">{a.address}</div></td>
                    <td className="nowrap">{a.phone}</td>
                    <td className="nowrap">{a.applicantPhone}</td>
                    <td><Badge meta={HOSPITAL_APPLICATION_STATUS[a.status]} /></td>
                    <td className="right nowrap actions">
                      {a.status === 'PENDING' && (
                        <>
                          <button type="button" className="btn btn-sm" onClick={() => setApproving(a)}>승인</button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => onReject(a)}>반려</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty">{tab === 'PENDING' ? '심사를 기다리는 입점 신청이 없습니다.' : '해당하는 신청이 없습니다.'}</div>
        )}
      </StatusView>
      {approving && (
        <ApproveDialog hospitalApplication={approving} onClose={() => setApproving(null)}
          onDone={(loginId) => {
            setApproving(null)
            refresh('info', approving.name + '을(를) 승인했습니다. 병원 관리자 아이디: ' + loginId)
          }} />
      )}
    </>
  )
}
