import { Link } from 'react-router'
import { customerApi } from '@/api/customer'
import { StatusView, useAsync } from '@/shared'
import { ageOf, formatDate } from '@/shared/utils/datetime'
import { petIcon } from '@/features/pet/petIcon'

export function MyPetsPage() {
  const { data, error, loading } = useAsync(() => customerApi.listPets(), [])

  return (
    <>
      <div className="desk-head">
        <h1>내 반려동물</h1>
        <Link to="/my/pets/new" className="btn btn-sm">+ 반려동물 등록</Link>
      </div>
      <StatusView loading={loading} error={error} empty={!data?.length}
        emptyText="등록된 반려동물이 없습니다. 예약하려면 먼저 반려동물을 등록해 주세요.">
        <div className="grid-2">
          {data?.map((pet) => (
            <div key={pet.id} className="card pet-card">
              <span className="thumb" aria-hidden="true">{petIcon(pet.type?.name)}</span>
              <div className="pet-card-body">
                <strong>{pet.name}</strong>
                <span className="muted">{pet.type?.name} · {ageOf(pet.birthDate)} · {formatDate(pet.birthDate)} 생</span>
                <div className="row-links">
                  <Link to={'/my/pets/' + pet.id + '/medical-records'} className="text-link">진료 기록</Link>
                  <Link to={'/my/pets/' + pet.id + '/edit'} className="text-link">정보 수정</Link>
                  <Link to={'/my/book?petId=' + pet.id} className="text-link">예약하기</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </StatusView>
    </>
  )
}
