export default function KpiCard({ icon, label, value, tone = 'hot' }) {
  return (
    <article className={`ad-kpi ad-kpi-${tone}`}>
      <i className={icon} aria-hidden />
      <div className="ad-kpi-label">{label}</div>
      <div className="ad-kpi-value">{value}</div>
    </article>
  )
}

