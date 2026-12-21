import { useState } from 'react'
import { ApiError } from '@/api/client'
import { adminApi } from '@/api/admin'
import { StatusView, useAsync } from '@/shared'

// 테이블 types·specialties — 둘 다 {id, name}
const TABLES = [
  {
    table: 'types', title: '동물 종류', hint: '보호자가 반려동물을 등록할 때 고릅니다.', placeholder: '예: 토끼',
    list: adminApi.listTypes, create: adminApi.createType, rename: adminApi.renameType,
  },
  {
    table: 'specialties', title: '진료과', hint: '병원 관리자가 수의사에게 지정합니다.', placeholder: '예: 안과',
    list: adminApi.listSpecialties, create: adminApi.createSpecialty, rename: adminApi.renameSpecialty,
  },
]

const problemText = (err) => (err instanceof ApiError && err.status === 409
  ? '이미 있는 이름입니다.'
  : err.fieldErrors?.name || err.message)

function NameRow({ item, onRename }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(item.name)
  const [error, setError] = useState(null)
  const [saving, setSaving] = useState(false)

  const save = async (event) => {
    event.preventDefault()
    const next = name.trim()
    if (!next) return setError('이름을 입력해 주세요.')
    if (next === item.name) return setEditing(false)
    setSaving(true)
    try {
      await onRename(item, next)
      setEditing(false)
      setError(null)
    } catch (err) {
      setError(problemText(err))
    } finally {
      setSaving(false)
    }
  }

  if (!editing) {
    return (
      <li className="master-row">
        <span>{item.name}</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setName(item.name); setEditing(true) }}>이름 변경</button>
      </li>
    )
  }
  return (
    <li>
      <form className="master-row" onSubmit={save}>
        <input aria-label={item.name + ' 새 이름'} value={name} maxLength={100} autoFocus
          onChange={(event) => { setName(event.target.value); setError(null) }}
          onKeyDown={(event) => event.key === 'Escape' && setEditing(false)} />
        <button type="submit" className="btn btn-sm" disabled={saving}>저장</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>취소</button>
      </form>
      {error && <p className="field-error">{error}</p>}
    </li>
  )
}

function NamePanel({ table, title, hint, placeholder, list, create, rename: renameItem }) {
  const [reload, setReload] = useState(0)
  const [name, setName] = useState('')
  const [error, setError] = useState(null)
  const [adding, setAdding] = useState(false)
  const { data, error: loadError, loading } = useAsync(() => list(), [table, reload])

  const add = async (event) => {
    event.preventDefault()
    const next = name.trim()
    if (!next) return setError('이름을 입력해 주세요.')
    setAdding(true)
    try {
      await create(next)
      setName('')
      setError(null)
      setReload((n) => n + 1)
    } catch (err) {
      setError(problemText(err))
    } finally {
      setAdding(false)
    }
  }

  const rename = async (item, next) => {
    await renameItem(item.id, next)
    setReload((n) => n + 1)
  }

  return (
    <section className="card master">
      <h2 className="sub-title">{title} <small className="muted">{data ? data.length + '개' : ''}</small></h2>
      <p className="muted small">{hint} 사용 중일 수 있어 삭제는 지원하지 않습니다.</p>
      <form className="master-row master-add" onSubmit={add}>
        <input aria-label={title + ' 추가'} placeholder={placeholder} value={name} maxLength={100}
          onChange={(event) => { setName(event.target.value); setError(null) }} />
        <button type="submit" className="btn btn-sm" disabled={adding}>추가</button>
      </form>
      {error && <p className="field-error">{error}</p>}
      <StatusView loading={loading && !data} error={loadError} empty={data && !data.length} emptyText="등록된 항목이 없습니다.">
        <ul className="master-list">
          {data?.map((item) => <NameRow key={item.id + ':' + item.name} item={item} onRename={rename} />)}
        </ul>
      </StatusView>
    </section>
  )
}

export function AdminTypesSpecialtiesPage() {
  return (
    <>
      <div className="desk-head"><h1>기준 정보</h1></div>
      <div className="master-grid">
        {TABLES.map((t) => <NamePanel key={t.table} {...t} />)}
      </div>
    </>
  )
}
