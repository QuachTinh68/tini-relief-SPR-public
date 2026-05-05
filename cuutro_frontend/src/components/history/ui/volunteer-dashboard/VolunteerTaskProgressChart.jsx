import PropTypes from 'prop-types'

export default function VolunteerTaskProgressChart({ charts }) {
  const points = charts?.progress || []
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Tiến độ nhiệm vụ</h3></div>
      <div className="vdb-bars">
        {points.map((p) => (
          <div className="vdb-bar-row" key={p.label}>
            <span>{p.label}</span>
            <div className="vdb-bar-track">
              <div
                className="vdb-bar-fill"
                style={{
                  width: `${Math.min(
                    100,
                    Math.round((((p.done || 0) + (p.submitted || 0)) / Math.max(1, p.total || 0)) * 100),
                  )}%`,
                }}
              />
            </div>
            <small>
              {(p.done || 0) + (p.submitted || 0)}/{p.total || 0}
            </small>
          </div>
        ))}
      </div>
    </article>
  )
}

VolunteerTaskProgressChart.propTypes = { charts: PropTypes.object }

