function Card({ className, icon, label, value }) {
  return (
    <article className={`aum-stat-card ${className}`.trim()}>
      <div className="aum-stat-label">
        <span className="aum-stat-icon"><i className={icon} /></span>
        {label}
      </div>
      <div className="aum-stat-value">{value}</div>
    </article>
  )
}

export default function AdminUsersStatsGrid({ stats }) {
  return (
    <section className="aum-stats-grid">
      <Card className="accent-blue" icon="fa-solid fa-users" label="Tổng tài khoản" value={stats?.totalCount ?? 0} />
      <Card className="accent-green" icon="fa-solid fa-user-check" label="Đang hoạt động" value={stats?.activeCount ?? 0} />
      <Card className="accent-amber" icon="fa-solid fa-list-check" label="Cần xử lý" value={stats?.actionRequiredCount ?? 0} />
      <Card className="accent-red" icon="fa-solid fa-user-lock" label="Bị khóa" value={stats?.suspendedCount ?? 0} />
    </section>
  )
}
