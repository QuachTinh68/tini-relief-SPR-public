export default function StatsCard({ className = '', iconClass, label, value }) {
  return (
    <article className={`acr-stat-card ${className}`.trim()}>
      <div className="acr-stat-label">
        <span className="acr-stat-icon">
          <i className={`fa-solid ${iconClass}`} aria-hidden />
        </span>
        {label}
      </div>
      <div className="acr-stat-value">{value ?? 0}</div>
    </article>
  )
}
