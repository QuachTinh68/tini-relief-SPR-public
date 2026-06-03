import PropTypes from 'prop-types'

function formatCounter(value) {
  return String(value).padStart(2, '0')
}

export default function AboutMetricCounter({ value, label }) {
  return (
    <div className="metric">
      <strong>{formatCounter(value)}</strong>
      <span>{label}</span>
    </div>
  )
}

AboutMetricCounter.propTypes = {
  value: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
}
