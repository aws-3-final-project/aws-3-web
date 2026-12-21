// 입력 하나 + 라벨 + 서버/클라이언트 오류 메시지.
// name은 WAS ProblemDetail errors[].field와 같은 경로(예: credentials.loginId)로 둔다.
export function Field({ label, name, error, hint, children, ...input }) {
  const id = 'f-' + name
  return (
    <div className={'field' + (error ? ' field-invalid' : '')}>
      <label htmlFor={id}>{label}</label>
      {children || <input id={id} name={name} aria-invalid={Boolean(error)} {...input} />}
      {hint && !error && <small className="field-hint">{hint}</small>}
      {error && <small className="field-error">{error}</small>}
    </div>
  )
}
