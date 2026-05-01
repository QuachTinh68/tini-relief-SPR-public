import PropTypes from 'prop-types'

export default function VolunteerTaskTypeDonut({ charts }) {
  const types = charts?.taskTypes || []
  const total = types.reduce((sum, t) => sum + (t.value || 0), 0) || 1
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Cơ cấu nhiệm vụ</h3></div>
      <div className="vdb-legend">
        {types.map((t) => (
          <div key={t.type} className="vdb-legend-row">
            <span>{t.type}</span>
            <strong>{Math.round((t.value / total) * 100)}%</strong>
          </div>
        ))}
      </div>
    </article>
  )
}

VolunteerTaskTypeDonut.propTypes = { charts: PropTypes.object }

