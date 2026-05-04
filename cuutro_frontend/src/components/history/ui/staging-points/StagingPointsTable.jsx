import TableHeadRow from '../../../common/TableHeadRow'
import StagingPointsListEmptyState from './StagingPointsListEmptyState'

const COLUMNS = [
  { key: 'name', label: 'Điểm tập kết' },
  { key: 'address', label: 'Địa chỉ', className: 'sp-col-address' },
  { key: 'campaignCount', label: 'Số chiến dịch', className: 'sp-col-campaign-count' },
  { key: 'volunteer', label: 'Volunteer' },
  { key: 'actions', label: 'Hành động', className: 'sp-col-actions' },
]

export default function StagingPointsTable({
  rows,
  onOpenDetail,
  onEdit,
  onDelete,
  deleteBusy = false,
  appliedSearchQuery = '',
  onClearFilters,
}) {
  const isEmpty = !rows || rows.length === 0

  return (
    <div className="sp-table-wrap">
      <table>
        <thead>
          <TableHeadRow columns={COLUMNS} />
        </thead>
        <tbody>
          {isEmpty ? (
            <tr className="sp-table-empty-row" aria-live="polite">
              <td colSpan={5} className="sp-table-empty-cell">
                <StagingPointsListEmptyState appliedSearchQuery={appliedSearchQuery} onClearFilters={onClearFilters} />
              </td>
            </tr>
          ) : (
            rows.map((row) => (
              <tr key={row.id} className="sp-row-hover" onClick={() => onOpenDetail(row.id)}>
                <td>{row.name}</td>
                <td className="sp-col-address" title={row.addressText ? String(row.addressText) : undefined}>
                  <span className="sp-address-ellipsis">{row.addressText}</span>
                </td>
                <td className="sp-col-campaign-count">{Number(row.campaignCount) || 0}</td>
                <td>
                  <div>{row.volunteerName || 'Chưa gán volunteer'}</div>
                  <div className="sp-sub">{row.volunteerPhone || ''}</div>
                </td>
                <td className="sp-col-actions">
                  <div className="sp-table-actions">
                    <button type="button" className="sp-btn-icon edit" onClick={(event) => { event.stopPropagation(); onEdit(row.id) }}>
                      <i className="fa-solid fa-pen" />
                    </button>
                    <button
                      type="button"
                      className="sp-btn-icon delete"
                      disabled={deleteBusy}
                      aria-busy={deleteBusy || undefined}
                      onClick={(event) => { event.stopPropagation(); if (!deleteBusy) onDelete(row.id, row.name) }}
                    >
                      <i className="fa-solid fa-trash" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
