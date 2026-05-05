import PropTypes from 'prop-types'

export default function FormField({ label, htmlFor, className, children }) {
  return (
    <div className={className ? `field ${className}` : 'field'}>
      {label ? <label htmlFor={htmlFor}>{label}</label> : null}
      {children}
    </div>
  )
}

FormField.propTypes = {
  label: PropTypes.string,
  htmlFor: PropTypes.string,
  className: PropTypes.string,
  children: PropTypes.node.isRequired,
}

FormField.defaultProps = {
  label: '',
  htmlFor: undefined,
  className: '',
}

