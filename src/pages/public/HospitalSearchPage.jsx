import { useSearchParams } from 'react-router'
import { publicApi } from '@/api/public'
import { StatusView, useAsync } from '@/shared'
import { HospitalCard } from '@/features/hospital/HospitalCard'
import { SearchBar } from '@/features/hospital/SearchBar'

export function HospitalSearchPage() {
  const [params, setParams] = useSearchParams()
  const name = params.get('name') || ''
  const specialtyId = params.get('specialtyId') || ''
  const specialties = useAsync(() => publicApi.listSpecialties(), [])
  const { data, error, loading } = useAsync(() => publicApi.searchHospitals(name, specialtyId), [name, specialtyId])
  const specialty = specialties.data?.find((item) => String(item.id) === specialtyId)

  const setQuery = (patch) => {
    const next = { name, specialtyId, ...patch }
    setParams(Object.fromEntries(Object.entries(next).filter(([, value]) => value)))
  }

  return (
    <div className="container page">
      <h1>병원 찾기</h1>
      <div className="search-row">
        <SearchBar
          key={name}
          defaultValue={name}
          placeholder="병원 이름으로 검색"
          onSearch={(next) => setQuery({ name: next })}
        />
        <select aria-label="진료과" value={specialtyId} onChange={(event) => setQuery({ specialtyId: event.target.value })}>
          <option value="">전체 진료과</option>
          {specialties.data?.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      <p className="result-count">
        {name || specialty ? <>{[name && '‘' + name + '’', specialty?.name].filter(Boolean).join(' · ')} 검색 결과 </> : '전체 병원 '}
        {data && <b>{data.length}곳</b>}
      </p>
      <StatusView loading={loading} error={error} empty={!data?.length} emptyText="조건에 맞는 병원이 없습니다.">
        <div className="grid-2">
          {data?.map((hospital) => <HospitalCard key={hospital.id} hospital={hospital} />)}
        </div>
      </StatusView>
    </div>
  )
}
