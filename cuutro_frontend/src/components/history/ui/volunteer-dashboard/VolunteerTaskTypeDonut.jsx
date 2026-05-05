import PropTypes from 'prop-types'

export default function VolunteerTaskTypeDonut({ charts }) {
  const types = charts?.taskTypes || []
  const totalRaw = types.reduce((sum, t) => sum + Number(t.value || 0), 0)
  const total = Math.max(1, totalRaw)
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Cơ cấu nhiệm vụ</h3></div>
      {totalRaw <= 0 ? <div className="vdb-empty">Chưa có dữ liệu.</div> : null}
      {totalRaw > 0 ? (
        <div className="vdb-legend">
          {types.map((t) => (
            <div key={t.type} className="vdb-legend-row">
              <span>{t.type}</span>
              <strong>{Math.round((Number(t.value || 0) / total) * 100)}%</strong>
            </div>
          ))}
        </div>
      ) : null}
    </article>
  )
}

VolunteerTaskTypeDonut.propTypes = { charts: PropTypes.object }

