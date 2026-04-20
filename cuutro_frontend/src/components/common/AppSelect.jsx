export default function AppSelect({ label, options = [], className = '', error = '', ...props }) {
  const invalid = Boolean(error)
  return (
    <label className={`cm-field ${className}`.trim()}>
      {label ? <span className="cm-field-label">{label}</span> : null}
      <select className={`cm-input${invalid ? ' cm-input-invalid' : ''}`.trim()} aria-invalid={invalid} {...props}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {invalid ? <span className="cm-field-error-text" role="alert">{error}</span> : null}
    </label>
  )
}
