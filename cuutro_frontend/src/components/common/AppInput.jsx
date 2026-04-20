export default function AppInput({ label, className = '', error = '', ...props }) {
  const invalid = Boolean(error)
  return (
    <label className={`cm-field ${className}`.trim()}>
      {label ? <span className="cm-field-label">{label}</span> : null}
      <input className={`cm-input${invalid ? ' cm-input-invalid' : ''}`.trim()} aria-invalid={invalid} {...props} />
      {invalid ? <span className="cm-field-error-text" role="alert">{error}</span> : null}
    </label>
  )
}
