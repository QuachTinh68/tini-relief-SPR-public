import PropTypes from 'prop-types'

function KpiCard({ icon, label, value }) {
  return (
    <article className="vdb-kpi-card">
      <i className={`fa-solid ${icon}`} />
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
    </article>
  )
}

KpiCard.propTypes = {
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
}

export default function VolunteerKpiGrid({ kpis }) {
  const list = [
    ['fa-calendar-day', 'Nhiệm vụ hôm nay', kpis?.todayCount ?? 0],
    ['fa-triangle-exclamation', 'Xác minh khẩn', kpis?.urgentCount ?? 0],
    ['fa-box-open', 'Phiếu tiếp nhận', kpis?.receiptCount ?? 0],
    ['fa-clock', 'Quá hạn', kpis?.overdueCount ?? 0],
    ['fa-star', 'Điểm hoàn thành', `${kpis?.scorePercent ?? 0}%`],
  ]
  return <section className="vdb-kpi-grid">{list.map(([i, l, v]) => <KpiCard key={l} icon={i} label={l} value={v} />)}</section>
}

VolunteerKpiGrid.propTypes = { kpis: PropTypes.object }

