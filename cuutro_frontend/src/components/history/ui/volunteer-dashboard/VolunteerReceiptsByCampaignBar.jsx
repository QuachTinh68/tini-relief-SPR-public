import PropTypes from 'prop-types'

export default function VolunteerReceiptsByCampaignBar({ charts }) {
  const rows = charts?.receiptCampaigns || []
  const max = Math.max(1, ...rows.map((r) => Number(r.value || 0)))
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Tiếp nhận theo chiến dịch (30 ngày)</h3></div>
      <div className="vdb-bars">
        {rows.length === 0 ? <div className="vdb-empty">Chưa có dữ liệu.</div> : null}
        {rows.map((r) => (
          <div className="vdb-bar-row" key={r.label}>
            <span title={r.label}>{r.label}</span>
            <div className="vdb-bar-track">
              <div className="vdb-bar-fill" style={{ width: `${Math.round((Number(r.value || 0) / max) * 100)}%` }} />
            </div>
            <small>{r.value}</small>
          </div>
        ))}
      </div>
    </article>
  )
}

VolunteerReceiptsByCampaignBar.propTypes = { charts: PropTypes.object }

