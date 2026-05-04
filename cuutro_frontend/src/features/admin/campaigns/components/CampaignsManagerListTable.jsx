import PropTypes from 'prop-types'

import CampaignsListEmptyState from './CampaignsListEmptyState'
import { campaignStatusBadgeClass, campaignStatusLabelVi } from '../utils/campaignAdminLabels'
import { formatVnd, progressPct } from '../utils/campaignMoney'

function shortId(uuid) {
  if (!uuid) return '—'
  const s = String(uuid)
  return s.length > 8 ? s.slice(0, 8) : s
}

export default function CampaignsManagerListTable({
  rows,
  onRowNavigate,
  statusColumnLabel = 'Trạng thái',
  showActionsColumn = false,
  appliedSearchQuery = '',
  onClearFilters,
}) {
  const colSpan = showActionsColumn ? 6 : 5
  const isEmpty = !rows || rows.length === 0

  return (
    <div className="acm-table-wrap">
      <table>
        <thead>
          <tr>
            <th>Chiến dịch</th>
            <th>Địa bàn</th>
            <th>Tiến độ</th>
            <th>Ủng hộ</th>
            <th>{statusColumnLabel}</th>
            {showActionsColumn ? <th className="acm-th-actions">Thao tác</th> : null}
          </tr>
        </thead>
        <tbody>
          {isEmpty ? (
            <tr className="acm-table-empty-row" aria-live="polite">
              <td colSpan={colSpan} className="acm-table-empty-cell">
                <CampaignsListEmptyState appliedSearchQuery={appliedSearchQuery} onClearFilters={onClearFilters} />
              </td>
            </tr>
          ) : (
            rows.map((c) => {
              const pct = progressPct(c.received, c.requested)
              return (
                <tr
                  key={c.id}
                  className="acm-row"
                  onClick={() => onRowNavigate(c.id)}
                  onKeyDown={(e) => e.key === 'Enter' && onRowNavigate(c.id)}
                  role="button"
                  tabIndex={0}
                >
                  <td className="acm-cell-campaign">
                    <div className="acm-cell-title" title={c.title || undefined}>
                      {c.title}
                    </div>
                    <div className="acm-cell-meta">
                      Mã: {shortId(c.id)}
                      <span className="acm-footer-dot">•</span>
                      Loại: {c.categoryName || '—'}
                    </div>
                  </td>
                  <td>
                    <div className="acm-table-loc">
                      <i className="fa-solid fa-location-dot acm-loc-icon" aria-hidden="true" />
                      <span>{c.location}</span>
                    </div>
                  </td>
                  <td>
                    <div className="acm-table-money">
                      {formatVnd(c.received)} <span className="acm-money-sep">/</span> {formatVnd(c.requested)}
                    </div>
                    <div className="acm-sub">{pct}%</div>
                  </td>
                  <td>
                    <span className="acm-people-inline">
                      <i className="fa-solid fa-hand-holding-heart acm-people-ico" aria-hidden="true" />
                      <strong>{new Intl.NumberFormat('vi-VN').format(c.donors || 0)}</strong>
                    </span>
                  </td>
                  <td>
                    <span className={`acm-badge ${campaignStatusBadgeClass(c.status)}`}>
                      {campaignStatusLabelVi(c.status)}
                    </span>
                  </td>
                  {showActionsColumn ? (
                    <td className="acm-cell-actions">
                      <button
                        type="button"
                        className="acm-table-actions-btn"
                        aria-label="Xem chi tiết"
                        title="Xem chi tiết"
                        onClick={(e) => {
                          e.stopPropagation()
                          onRowNavigate(c.id)
                        }}
                      >
                        <i className="fa-solid fa-eye" aria-hidden="true" />
                      </button>
                    </td>
                  ) : null}
                </tr>
              )
            })
          )}
        </tbody>
      </table>
    </div>
  )
}

CampaignsManagerListTable.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  onRowNavigate: PropTypes.func.isRequired,
  statusColumnLabel: PropTypes.string,
  showActionsColumn: PropTypes.bool,
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func,
}
