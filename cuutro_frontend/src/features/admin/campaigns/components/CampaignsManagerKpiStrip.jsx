import PropTypes from 'prop-types'

function KpiCard({ className, icon, label, value }) {
  return (
    <article className={`acm-kpi-card ${className}`.trim()}>
      <div className="acm-kpi-label">
        <span className="acm-kpi-icon">
          <i className={icon} aria-hidden />
        </span>
        {label}
      </div>
      <div className="acm-kpi-value">{value}</div>
    </article>
  )
}

KpiCard.propTypes = {
  className: PropTypes.string,
  icon: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
}

export default function CampaignsManagerKpiStrip({ total, pending, active, ended }) {
  return (
    <section className="acm-kpi-grid">
      <KpiCard className="accent-blue" icon="fa-solid fa-bullhorn" label="Tổng chiến dịch" value={total} />
      <KpiCard className="accent-amber" icon="fa-solid fa-hourglass-half" label="Chờ mở" value={pending} />
      <KpiCard className="accent-green" icon="fa-solid fa-circle-play" label="Đang mở / vận hành" value={active} />
      <KpiCard className="accent-red" icon="fa-solid fa-flag-checkered" label="Đã kết thúc" value={ended} />
    </section>
  )
}

CampaignsManagerKpiStrip.propTypes = {
  total: PropTypes.number.isRequired,
  pending: PropTypes.number.isRequired,
  active: PropTypes.number.isRequired,
  ended: PropTypes.number.isRequired,
}
