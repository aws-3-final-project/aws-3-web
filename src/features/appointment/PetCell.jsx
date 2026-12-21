import { ageOf } from '@/shared/utils/datetime'
import { petIcon } from '@/features/pet/petIcon'

// 표 안의 환자(반려동물) 한 칸
export function PetCell({ pet }) {
  if (!pet) return <span className="muted">-</span>
  return (
    <span className="patient">
      <span aria-hidden="true">{petIcon(pet.type?.name)}</span>
      <strong>{pet.name}</strong>
      <span className="muted">{pet.type?.name} · {ageOf(pet.birthDate)}</span>
    </span>
  )
}
