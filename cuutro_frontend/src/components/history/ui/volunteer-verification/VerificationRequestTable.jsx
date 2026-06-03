import PropTypes from 'prop-types'

function formatListDeadline(value) {
  if (value == null || value === '') return '—'
  const dt = new Date(value)
  if (Number.isNaN(dt.getTime())) return '—'
  return dt.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function isPastDeadline(value) {
  if (value == null || value === '') return false
  const dt = new Date(value)
  if (Number.isNaN(dt.getTime())) return false
  return dt.getTime() < Date.now()
}

function severityLabel(severity) {
  const map = { CRITICAL: 'Khẩn cấp', HIGH: 'Cao', MEDIUM: 'Trung bình', LOW: 'Thấp' }
  return map[String(severity || '').toUpperCase()] || 'Trung bình'
}

function statusLabel(status) {
  const map = {
    SUBMITTED: 'Chưa bắt đầu',
    FIELD_VERIFYING: 'Đang xác minh',
    FIELD_VERIFIED_SUBMITTED: 'Đã gửi báo cáo',
    NEED_MORE_INFO: 'Cần bổ sung',
    VERIFIED: 'Đủ điều kiện',
    REJECTED: 'Không đạt',
  }
  return map[String(status || '').toUpperCase()] || status || '—'
}

/** Yêu cầu đã gửi báo cáo → badge khác cho đồng bộ admin. */
function verificationRowBadge(row) {
  const statusUpper = String(row.status || '').toUpperCase()
  const submitted = Boolean(String(row.volunteerReportSubmittedAt || '').trim())
  if (statusUpper === 'FIELD_VERIFIED_SUBMITTED' || (statusUpper === 'FIELD_VERIFYING' && submitted)) {
    return { label: 'Đã gửi báo cáo', classSuffix: 'report_sent' }
  }
  return { label: statusLabel(row.status), classSuffix: String(row.status || '').toLowerCase() || 'unknown' }
}

export default function VerificationRequestTable({ rows, onOpenDetail }) {
  return (
    <table className="vvr-table">
      <thead>
        <tr>
          <th>Mã</th>
          <th>Yêu cầu</th>
          <th>Mức độ khẩn</th>
          <th>Trạng thái</th>
          <th>Địa bàn</th>
          <th>Hạn</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => {
          const statusBadge = verificationRowBadge(row)
          return (
            <tr key={row.requestId} onClick={() => onOpenDetail(row)}>
              <td><strong className="vvr-code">{row.code}</strong></td>
              <td>
                <div className="vvr-title">{row.title}</div>
                <div className="vvr-sub">{row.contactName} · {row.contactPhone}</div>
              </td>
              <td>
                <span className={`vvr-badge sev-${String(row.severity || '').toLowerCase()}`}>{severityLabel(row.severity)}</span>
              </td>
              <td>
                <span className={`vvr-badge st-${statusBadge.classSuffix}`}>{statusBadge.label}</span>
              </td>
              <td>{row.area || 'Khác'}</td>
              <td>
                <div className="vvr-deadline">{formatListDeadline(row.deadline)}</div>
                {row.deadline ? (
                  isPastDeadline(row.deadline) && !['VERIFIED', 'REJECTED'].includes(String(row.status || '').toUpperCase()) ? (
                    <div className="vvr-sub vvr-overdue">⚠ Quá hạn</div>
                  ) : (
                    <div className="vvr-sub">Còn hạn</div>
                  )
                ) : (
                  <div className="vvr-sub">Chưa có hạn</div>
                )}
              </td>
              <td>
                <button type="button" className="vvr-mini-btn" onClick={(e) => { e.stopPropagation(); onOpenDetail(row) }}>
                  <i className="fa-solid fa-eye" />
                </button>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

VerificationRequestTable.propTypes = {
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      requestId: PropTypes.string,
      status: PropTypes.string,
      volunteerReportSubmittedAt: PropTypes.string,
    }),
  ).isRequired,
  onOpenDetail: PropTypes.func.isRequired,
}
