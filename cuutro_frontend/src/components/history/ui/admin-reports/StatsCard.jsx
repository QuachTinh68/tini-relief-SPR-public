export default function StatsCard({ tone = '', iconClass, label, value, hint }) {
  return (
    <div className={`acr-stat ${tone}`.trim()}>
      <div className="label">
        <i className={`fa-solid ${iconClass}`} />
        {label}
      </div>
      <b>{value ?? 0}</b>
      <span>{hint}</span>
    </div>
  )
}

