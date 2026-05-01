import PropTypes from 'prop-types'

export default function RecentVerificationTable({ rows }) {
  return (
    <article className="vdb-card">
      <div className="vdb-card-head"><h3>Nhiệm vụ xác minh gần đây</h3></div>
      <table className="vdb-table">
        <thead><tr><th>Mã</th><th>Nội dung</th><th>Mức độ</th><th>Trạng thái</th></tr></thead>
        <tbody>
          {(rows || []).map((r) => (
            <tr key={r.code}>
              <td>{r.code}</td>
              <td>{r.title}</td>
              <td>{r.severity}</td>
              <td>{r.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  )
}

RecentVerificationTable.propTypes = { rows: PropTypes.arrayOf(PropTypes.object) }
RecentVerificationTable.defaultProps = { rows: [] }

