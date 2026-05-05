import PropTypes from 'prop-types'

function severityLabelVi(code) {
  const c = String(code || '').toUpperCase()
  if (c === 'CRITICAL' || c === 'SOS') return 'Khẩn cấp'
  if (c === 'HIGH') return 'Cao'
  if (c === 'MEDIUM') return 'Trung bình'
  if (c === 'LOW') return 'Thấp'
  return code || '—'
}

function statusLabelVi(code) {
  const c = String(code || '').toUpperCase()
  if (c === 'ASSIGNED') return 'Đã phân công'
  if (c === 'IN_PROGRESS' || c === 'WORKING') return 'Đang xử lý'
  if (c === 'SUBMITTED') return 'Đã gửi Admin'
  if (c === 'APPROVED' || c === 'ADMIN_VERIFIED' || c === 'VERIFIED') return 'Đã duyệt'
  if (c === 'NEED_MORE_INFO' || c === 'WAITING_MORE_INFO') return 'Cần bổ sung'
  if (c === 'REJECTED' || c === 'CANCELLED') return 'Từ chối'
  if (c === 'CLOSED' || c === 'COMPLETED') return 'Hoàn tất'
  return code || '—'
}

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
              <td>{severityLabelVi(r.severity)}</td>
              <td>{statusLabelVi(r.status)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </article>
  )
}

RecentVerificationTable.propTypes = { rows: PropTypes.arrayOf(PropTypes.object) }
RecentVerificationTable.defaultProps = { rows: [] }

