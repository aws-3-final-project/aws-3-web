export function Button({ children, variant = 'primary', size, type = 'button', ...rest }) {
  const className = ['btn', variant !== 'primary' && 'btn-' + variant, size && 'btn-' + size].filter(Boolean).join(' ')
  return <button type={type} className={className} {...rest}>{children}</button>
}
