import PropTypes from 'prop-types'
import { getReliefRequestStatusMeta } from '../../common/constants/reliefRequestStatus'
import { severityLabel, statusLabel } from '../utils/requestHistoryMapper'

function formatDate(value) {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return '—'
  return parsed.toLocaleString('vi-VN')
}

export default function RequestHistoryTable({ rows, onOpenDetail }) {
  return (
    <div className="rh-table-wrap">
      <table className="rh-table">
        <thead>
          <tr>
            <th>Mã</th>
            <th>Yêu cầu</th>
            <th>Địa bàn</th>
            <th>Khẩn cấp</th>
            <th>Trạng thái</th>
            <th>Cập nhật</th>
            <th />
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const statusMeta = getReliefRequestStatusMeta(row.status)
            return (
              <tr key={row.id}>
                <td><strong>{row.code}</strong></td>
                <td><span className="rh-td-ellipsis" title={row.title}>{row.title}</span></td>
                <td>{row.area}</td>
                <td><span className={`rh-badge urgency ${String(row.severity || '').toLowerCase()}`}>{severityLabel(row.severity)}</span></td>
                <td><span className={`rh-badge status ${statusMeta.badgeClass}`}>{statusLabel(row.status)}</span></td>
                <td>{formatDate(row.updatedAt)}</td>
                <td>
                  <button className="rh-btn rh-btn-detail" type="button" onClick={() => onOpenDetail(row.id)}>
                    Chi tiết
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

RequestHistoryTable.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    code: PropTypes.string.isRequired,
    status: PropTypes.string,
    title: PropTypes.string,
    severity: PropTypes.string,
    area: PropTypes.string,
    updatedAt: PropTypes.string,
  })).isRequired,
  onOpenDetail: PropTypes.func.isRequired,
}

