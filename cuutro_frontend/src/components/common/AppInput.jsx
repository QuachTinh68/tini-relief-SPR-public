import { useState } from 'react'

export default function AppInput({
  label,
  className = '',
  error = '',
  enablePasswordToggle = false,
  ...props
}) {
  const invalid = Boolean(error)
  const [showPassword, setShowPassword] = useState(false)
  const isPassword = props.type === 'password'
  const canToggle = enablePasswordToggle && isPassword
  const inputType = canToggle ? (showPassword ? 'text' : 'password') : props.type

  return (
    <label className={`cm-field ${className}`.trim()}>
      {label ? <span className="cm-field-label">{label}</span> : null}
      <span className="cm-input-wrap">
        <input
          className={`cm-input${invalid ? ' cm-input-invalid' : ''}`.trim()}
          aria-invalid={invalid}
          {...props}
          type={inputType}
        />
        {canToggle ? (
          <button
            type="button"
            className="cm-password-toggle"
            onClick={() => setShowPassword((v) => !v)}
            aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} />
          </button>
        ) : null}
      </span>
      {invalid ? <span className="cm-field-error-text" role="alert">{error}</span> : null}
    </label>
  )
}
