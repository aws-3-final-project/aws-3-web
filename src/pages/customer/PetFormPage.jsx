import { useEffect } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { customerApi } from '@/api/customer'
import { Button, Field, Notice, StatusView, useAsync, useForm } from '@/shared'
import { todayKey } from '@/shared/utils/datetime'

// TODO(WAS): 반려동물 단건 조회가 없어서 수정 시 목록에서 찾는다.
async function loadPet(petId) {
  if (!petId) return null
  const pets = await customerApi.listPets()
  const pet = pets.find((item) => String(item.id) === String(petId))
  if (!pet) throw new ApiError(404, null, '반려동물을 찾을 수 없습니다.')
  return pet
}

export function PetFormPage() {
  const { petId } = useParams()
  const navigate = useNavigate()
  const types = useAsync(() => customerApi.listTypes(), [])
  const pet = useAsync(() => loadPet(petId), [petId])
  const { bind, setValues, submit, submitting, formError, setFieldErrors } = useForm({ name: '', typeId: '', birthDate: '' })

  useEffect(() => {
    if (pet.data) setValues({ name: pet.data.name, typeId: String(pet.data.type?.id ?? ''), birthDate: pet.data.birthDate })
  }, [pet.data, setValues])

  const onSubmit = submit(async (values) => {
    const local = {}
    if (!values.name.trim()) local.name = '이름을 입력해 주세요.'
    if (!values.typeId) local.typeId = '종류를 선택해 주세요.'
    if (!values.birthDate) local.birthDate = '생일을 입력해 주세요.'
    else if (values.birthDate > todayKey()) local.birthDate = '생일은 오늘 이후일 수 없습니다.'
    if (Object.keys(local).length) {
      setFieldErrors(local)
      return
    }
    const input = { name: values.name.trim(), typeId: Number(values.typeId), birthDate: values.birthDate }
    if (petId) await customerApi.updatePet(petId, input)
    else await customerApi.createPet(input)
    navigate('/my/pets', { replace: true })
  })

  const typeField = bind('typeId')

  return (
    <>
      <div className="desk-head">
        <h1>{petId ? '반려동물 정보 수정' : '반려동물 등록'}</h1>
        <Link to="/my/pets" className="text-link">← 목록</Link>
      </div>
      <StatusView loading={pet.loading || types.loading} error={pet.error || types.error}>
        <form className="card form form-narrow" onSubmit={onSubmit} noValidate>
          <Field label="이름" required maxLength={100} {...bind('name')} />
          <Field label="종류" name="typeId" error={typeField.error}>
            <select id="f-typeId" name="typeId" value={typeField.value} onChange={typeField.onChange}>
              <option value="">선택</option>
              {types.data?.map((type) => <option key={type.id} value={type.id}>{type.name}</option>)}
            </select>
          </Field>
          <Field label="생일" type="date" required max={todayKey()} {...bind('birthDate')} />
          {formError && <Notice tone="error">{formError.message}</Notice>}
          <div className="form-actions">
            <Button type="submit" disabled={submitting}>{submitting ? '저장 중…' : petId ? '저장' : '등록'}</Button>
          </div>
        </form>
      </StatusView>
    </>
  )
}
