import PropTypes from 'prop-types'

export default function CampaignsManagerKpiStrip({ total, pending, active, ended }) {
  return (
    <section className="acm-kpi-grid">
      <article className="acm-kpi-card">
        <div className="acm-kpi-label">Tổng chiến dịch</div>
        <div className="acm-kpi-value">{total}</div>
        <div className="acm-kpi-meta" />
      </article>
      <article className="acm-kpi-card">
        <div className="acm-kpi-label">Chờ mở</div>
        <div className="acm-kpi-value">{pending}</div>
        <div className="acm-kpi-meta" />
      </article>
      <article className="acm-kpi-card">
        <div className="acm-kpi-label">Đang mở / vận hành</div>
        <div className="acm-kpi-value">{active}</div>
        <div className="acm-kpi-meta" />
      </article>
      <article className="acm-kpi-card">
        <div className="acm-kpi-label">Đã kết thúc</div>
        <div className="acm-kpi-value">{ended}</div>
        <div className="acm-kpi-meta" />
      </article>
    </section>
  )
}

CampaignsManagerKpiStrip.propTypes = {
  total: PropTypes.number.isRequired,
  pending: PropTypes.number.isRequired,
  active: PropTypes.number.isRequired,
  ended: PropTypes.number.isRequired,
}
