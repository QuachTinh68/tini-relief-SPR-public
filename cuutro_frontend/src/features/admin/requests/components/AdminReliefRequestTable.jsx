import PropTypes from 'prop-types'
import { Link } from 'react-router-dom'

import { getReliefRequestStatusMeta } from '../../../common/constants/reliefRequestStatus'
import { formatDateTime, severityMeta } from '../utils/adminReliefRequestUtils'

function EmptyTableBody({ appliedSearchQuery, onClearFilters }) {
  const q = String(appliedSearchQuery || '').trim()
  return (
    <tr className="arr-empty-row" aria-live="polite">
      <td colSpan={7} className="arr-empty-cell">
        <div className="arr-empty-inner">
          <div className="arr-empty-icon-wrap" aria-hidden>
            <i className="fa-solid fa-magnifying-glass arr-empty-icon-main" />
            <i className="fa-solid fa-xmark arr-empty-icon-x" />
          </div>
          <p className="arr-empty-title">Không tìm thấy yêu cầu phù hợp</p>
          <p className="arr-empty-desc">
            {q ? (
              <>
                Không có kết quả nào khớp với từ khóa <strong className="arr-empty-keyword">&ldquo;{q}&rdquo;</strong>
                {' '}hoặc bộ lọc bạn đang chọn.
              </>
            ) : (
              <>Không có kết quả nào khớp với từ khóa hoặc bộ lọc bạn đang chọn.</>
            )}
          </p>
          <button type="button" className="btn btn-primary arr-empty-cta" onClick={onClearFilters}>
            Xóa bộ lọc & Tìm kiếm
          </button>
        </div>
      </td>
    </tr>
  )
}

EmptyTableBody.propTypes = {
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func.isRequired,
}

export default function AdminReliefRequestTable({ rows, onOpenDetail, onDelete, appliedSearchQuery = '', onClearFilters }) {
  const isEmpty = !rows || rows.length === 0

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
          {isEmpty ? (
            <EmptyTableBody appliedSearchQuery={appliedSearchQuery} onClearFilters={onClearFilters} />
          ) : (
            rows.map((item) => {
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
                    <div className="arr-actions">
                      <Link
                        to={`/admin/requests/${item.id}`}
                        className="btn-action"
                        aria-label={`Xem chi tiết ${item.code || item.id}`}
                        title="Xem chi tiết"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <i className="fa-solid fa-eye" aria-hidden />
                      </Link>
                      {onDelete ? (
                        <button
                          type="button"
                          className="btn-action btn-action--danger"
                          aria-label={`Xóa yêu cầu ${item.code || item.id}`}
                          title="Xóa yêu cầu"
                          onClick={(event) => {
                            event.stopPropagation()
                            onDelete(item)
                          }}
                        >
                          <i className="fa-solid fa-trash" aria-hidden />
                        </button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              )
            })
          )}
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
  onDelete: PropTypes.func,
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func.isRequired,
}

