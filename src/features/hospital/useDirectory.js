import { useEffect, useState } from 'react'
import { publicApi } from '@/api/public'

// AppointmentView·RecordView에는 id만 있어서 병원·수의사 이름을 공개 API로 채운다.
// TODO(WAS): 응답에 hospitalName·vetName이 포함되면 이 훅을 없앤다.
export function useDirectory(hospitalIds) {
  const key = [...new Set(hospitalIds.filter(Boolean).map(String))].sort().join(',')
  const [directory, setDirectory] = useState({ hospitals: {}, vets: {} })

  useEffect(() => {
    if (!key) return undefined
    let alive = true
    const ids = key.split(',')
    Promise.all([
      publicApi.searchHospitals('').catch(() => []),
      ...ids.map((id) => publicApi.listHospitalVets(id).catch(() => [])),
    ]).then(([hospitals, ...vetLists]) => {
      if (!alive) return
      setDirectory({
        hospitals: Object.fromEntries(hospitals.map((h) => [String(h.id), h])),
        vets: Object.fromEntries(vetLists.flat().map((v) => [String(v.id), v])),
      })
    })
    return () => { alive = false }
  }, [key])

  return {
    hospitalName: (id) => directory.hospitals[String(id)]?.name || '병원 #' + id,
    vetName: (id) => (directory.vets[String(id)]?.name ? directory.vets[String(id)].name + ' 수의사' : '수의사 #' + id),
  }
}
