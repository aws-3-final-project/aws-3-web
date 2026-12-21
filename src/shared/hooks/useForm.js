import { useState } from 'react'
import { ApiError } from '@/api/client'

// 폼 값 + 제출 상태 + 필드 오류. 값 키는 서버 필드 경로(점 표기)를 그대로 쓴다.
export function useForm(initial) {
  const [values, setValues] = useState(initial)
  const [fieldErrors, setFieldErrors] = useState({})
  const [formError, setFormError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const onChange = (event) => {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
    setFieldErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev))
  }

  const bind = (name) => ({ name, value: values[name] ?? '', onChange, error: fieldErrors[name] })

  // run(values)가 던진 ApiError의 필드 오류를 각 입력 아래에 붙인다.
  const submit = (run) => async (event) => {
    event.preventDefault()
    setSubmitting(true)
    setFormError(null)
    setFieldErrors({})
    try {
      await run(values)
    } catch (error) {
      if (error instanceof ApiError && Object.keys(error.fieldErrors).length) {
        setFieldErrors(error.fieldErrors)
      } else {
        setFormError(error)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return { values, setValues, bind, submit, submitting, fieldErrors, setFieldErrors, formError }
}
