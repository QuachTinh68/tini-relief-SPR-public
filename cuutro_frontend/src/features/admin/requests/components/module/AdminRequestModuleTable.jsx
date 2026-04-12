import PropTypes from 'prop-types'

import { getReliefRequestStatusMeta } from '../../../../common/constants/reliefRequestStatus'
import { formatDateTime, severityMeta } from '../../utils/adminReliefRequestUtils'

/** Bảng danh sách — chỉ hiển thị + gọi onRowNavigate (logic ở trang cha). */
export default function AdminRequestModuleTable({ rows, onRowNavigate }) {
  return (
    <div className="arm-table-wrap">
      <table className="arm-table">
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
            const st = getReliefRequestStatusMeta(item.status)
            return (
              <tr
                key={item.id}
                role="button"
                tabIndex={0}
                onClick={() => onRowNavigate(item.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') onRowNavigate(item.id)
                }}
              >
                <td>
                  <span className="arm-td-code">{item.code}</span>
                </td>
                <td>
                  <span className="arm-request-title">{item.title}</span>
                  <div className="arm-small-note">{item.addressText || '—'}</div>
                </td>
                <td>
                  <span className="arm-request-title">{item.requesterName}</span>
                  <div className="arm-small-note">{item.contactPhone || '—'}</div>
                </td>
                <td>
                  <span className="arm-badge">{urgency.label}</span>
                </td>
                <td>
                  <span className="arm-badge">{st.label}</span>
                </td>
                <td className="arm-small-note">{formatDateTime(item.createdAt)}</td>
                <td>
                  <button
                    type="button"
                    className="arm-btn arm-btn-light"
                    onClick={(e) => {
                      e.stopPropagation()
                      onRowNavigate(item.id)
                    }}
                  >
                    Xem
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

AdminRequestModuleTable.propTypes = {
  rows: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      code: PropTypes.string,
      title: PropTypes.string,
      requesterName: PropTypes.string,
      contactPhone: PropTypes.string,
      addressText: PropTypes.string,
      severity: PropTypes.string,
      status: PropTypes.string,
      createdAt: PropTypes.string,
    }),
  ).isRequired,
  onRowNavigate: PropTypes.func.isRequired,
}
