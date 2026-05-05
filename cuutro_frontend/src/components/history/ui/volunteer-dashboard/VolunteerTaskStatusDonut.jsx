import PropTypes from 'prop-types'

export default function VolunteerTaskStatusDonut({ charts }) {
  const rows = charts?.taskStatuses || []
  const totalRaw = rows.reduce((sum, r) => sum + Number(r.value || 0), 0)
  const total = Math.max(1, totalRaw)
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Trạng thái nhiệm vụ (7 ngày)</h3></div>
      {totalRaw <= 0 ? <div className="vdb-empty">Chưa có dữ liệu.</div> : null}
      {totalRaw > 0 ? (
        <div className="vdb-legend">
          {rows.map((r) => (
            <div key={r.label} className="vdb-legend-row">
              <span>{r.label}</span>
              <strong>{Math.round((Number(r.value || 0) / total) * 100)}%</strong>
            </div>
          ))}
        </div>
      ) : null}
    </article>
  )
}

VolunteerTaskStatusDonut.propTypes = { charts: PropTypes.object }

