import PropTypes from 'prop-types'

export default function StatCard({ className, iconClassName, label, value, valueClassName }) {
  return (
    <article className={className}>
      <div className="stat-label">
        {iconClassName ? (
          <span className="stat-icon">
            <i className={iconClassName} aria-hidden />
          </span>
        ) : null}
        {label}
      </div>
      <div className={valueClassName}>{value}</div>
    </article>
  )
}

StatCard.propTypes = {
  className: PropTypes.string,
  iconClassName: PropTypes.string,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  valueClassName: PropTypes.string,
}

StatCard.defaultProps = {
  className: 'stat-card',
  iconClassName: '',
  valueClassName: 'stat-value',
}

