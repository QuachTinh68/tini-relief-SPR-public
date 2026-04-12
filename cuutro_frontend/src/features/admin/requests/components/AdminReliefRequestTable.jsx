import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'

import { getReliefRequestStatusMeta } from '../../../common/constants/reliefRequestStatus'
import { formatDateTime, severityMeta } from '../utils/adminReliefRequestUtils'

export default function AdminReliefRequestTable({ rows, onOpenDetail }) {
  return (
    <div className="arr-table-wrap">
      <table className="arr-table">
        <thead>
          <tr>
            <th>MÃ YC</th>
            <th>THÔNG TIN YÊU CẦU</th>
            <th>NGƯỜI GỬI</th>
            <th>MỨC ĐỘ</th>
            <th>TRẠNG THÁI</th>
            <th>NGÀY GỬI</th>
            <th>HÀNH ĐỘNG</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((item) => {
            const urgency = severityMeta(item.severity)
            const statusMeta = getReliefRequestStatusMeta(item.status)
            return (
              <tr key={item.id} onClick={() => onOpenDetail(item.id)}>
                <td><span className="td-code">{item.code}</span></td>
                <td>
                  <span className="td-title">{item.title}</span>
                  <span className="td-meta"><i className="fa-solid fa-location-dot" /> {item.addressText || '—'}</span>
                </td>
                <td>
                  <span className="td-title">{item.requesterName}</span>
                  <span className="td-meta">{item.contactPhone || '—'}</span>
                </td>
                <td><span className={`badge ${urgency.cls}`}>{urgency.label}</span></td>
                <td><span className={`badge status-${statusMeta.badgeClass}`}>{statusMeta.label}</span></td>
                <td className="td-meta">{formatDateTime(item.createdAt)}</td>
                <td>
                  <Link
                    to={`/admin/requests/${item.id}`}
                    className="btn-action"
                    aria-label={`Xem chi tiết ${item.code || item.id}`}
                    title="Xem chi tiết"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <i className="fa-solid fa-eye" aria-hidden />
                  </Link>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

AdminReliefRequestTable.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    code: PropTypes.string,
    title: PropTypes.string,
    requesterName: PropTypes.string,
    contactPhone: PropTypes.string,
    addressText: PropTypes.string,
    severity: PropTypes.string,
    status: PropTypes.string,
    createdAt: PropTypes.string,
  })).isRequired,
  onOpenDetail: PropTypes.func.isRequired,
}

