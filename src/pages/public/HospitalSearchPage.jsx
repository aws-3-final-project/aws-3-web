import { useSearchParams } from 'react-router'
import { publicApi } from '@/api/public'
import { StatusView, useAsync } from '@/shared'
import { HospitalCard } from '@/features/hospital/HospitalCard'
import { SearchBar } from '@/features/hospital/SearchBar'

export function HospitalSearchPage() {
  const [params, setParams] = useSearchParams()
  const name = params.get('name') || ''
  const { data, error, loading } = useAsync(() => publicApi.searchHospitals(name), [name])

  return (
    <div className="container page">
      <h1>병원 찾기</h1>
      <SearchBar
        key={name}
        defaultValue={name}
        placeholder="병원 이름으로 검색"
        onSearch={(next) => setParams(next ? { name: next } : {})}
      />
      <p className="result-count">
        {name ? <>‘{name}’ 검색 결과 </> : '전체 병원 '}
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
