import PropTypes from 'prop-types'
import { useEffect, useMemo, useState } from 'react'

export default function AssignedDonationPanel({
  tabs, activeTab, tabCounts, onTabChange, typeFilter, onTypeFilterChange, keyword, onKeywordChange, rows, onOpenDetail, onQuickAction, fmt, statusMeta,
}) {
  const PAGE_SIZE = 5
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE))
  const pagedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return rows.slice(start, start + PAGE_SIZE)
  }, [page, rows])
  const fromRecord = rows.length ? (page - 1) * PAGE_SIZE + 1 : 0
  const toRecord = rows.length ? Math.min(page * PAGE_SIZE, rows.length) : 0

  useEffect(() => {
    setPage(1)
  }, [activeTab, typeFilter, keyword])

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  const rowAction = (row) => {
    if (row.status === 'PLEDGED') return <button type="button" className="mini-btn solid" onClick={() => onQuickAction(row.id, 'APPROVE_ALL')}>Duyệt</button>
    if (row.status === 'SCHEDULED') return <button type="button" className="mini-btn solid" onClick={() => onQuickAction(row.id, 'CONFIRM_ALL')}>Đã nhận</button>
    if (row.status === 'NEED_MORE_INFO') return <button type="button" className="mini-btn solid" onClick={() => onOpenDetail(row.id)}>Tiếp nhận</button>
    if (row.status === 'RECEIVED_PENDING_CONFIRM') return <button type="button" className="mini-btn blue" onClick={() => onQuickAction(row.id, 'FINALIZE')}>Xác nhận</button>
    return <button type="button" className="mini-btn" disabled>Đã đóng</button>
  }
  const displayDonationCode = (row) => {
    const code = String(row?.code || '').trim()
    if (code) return code
    const id = String(row?.id || '').trim()
    return id ? id.slice(0, 8).toUpperCase() : '—'
  }

  return (
    <article className="panel">
      <div className="process-toolbar">
        <div className="tabs">
          {tabs.map(([key, label]) => (
            <button key={key} type="button" className={`tab ${activeTab === key ? 'active' : ''}`} onClick={() => onTabChange(key)}>
              {label} ({tabCounts[key] || 0})
            </button>
          ))}
        </div>
        <div className="filters">
          <select value={typeFilter} onChange={(event) => onTypeFilterChange(event.target.value)}>
            <option value="ALL">Tất cả loại hỗ trợ</option>
            <option value="ITEM">Hiện vật</option>
            <option value="ASSET">Tài sản mượn</option>
            <option value="SERVICE">Dịch vụ / vận chuyển</option>
          </select>
          <div className="search-box">
            <span className="search-icon"><i className="fa-solid fa-magnifying-glass" /></span>
            <input value={keyword} onChange={(event) => onKeywordChange(event.target.value)} placeholder="Tìm mã ủng hộ / chiến dịch / donor / vật phẩm..." />
          </div>
        </div>
      </div>
      <div className="section-head">
        <div><h2>Danh sách đóng góp cần xử lý</h2></div>
        <span className="pill">{fromRecord}-{toRecord}/{rows.length} phiếu</span>
      </div>
      <div className="process-table">
        <div className="process-head">
          <div>Mã ủng hộ</div>
          <div>Đóng góp</div>
          <div>Hạng mục</div>
          <div>Trạng thái</div>
          <div>Thời gian</div>
          <div style={{ textAlign: 'right' }}>Thao tác</div>
        </div>
        {pagedRows.map((row) => (
          <div key={row.id} className="process-row">
            <div className="cell-code">
              <strong>{displayDonationCode(row)}</strong>
            </div>
            <div className="cell-main">
              <strong>{row.donor || 'Ẩn danh'}</strong>
              <div className="cell-sub">{row.campaignName}<br />{row.donorNote || ''}</div>
            </div>
            <div className="cell-list">
              {row.items.slice(0, 3).map((item) => <div key={item.id}>{item.name} <span>{item.kind === 'CASH' ? row.cash?.amount || 0 : item.pledged} {item.kind === 'CASH' ? 'đ' : item.unit}</span></div>)}
            </div>
            <div><span className={`status ${statusMeta[row.status]?.cls || 'status-blue'}`}>{statusMeta[row.status]?.label || row.status}</span></div>
            <div className="cell-time">{fmt(row.createdAt)}</div>
            <div className="cell-actions">
              <button type="button" className="mini-btn" onClick={() => onOpenDetail(row.id)}><i className="fa-solid fa-eye" /> Xem</button>
              {rowAction(row)}
            </div>
          </div>
        ))}
        {!rows.length ? <div className="empty">Không có phiếu phù hợp bộ lọc.</div> : null}
      </div>
      {rows.length ? (
        <div className="panel-pagination">
          <button type="button" className="mini-btn" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}>
            <i className="fa-solid fa-chevron-left" /> Trước
          </button>
          <span>Trang {page}/{totalPages}</span>
          <button type="button" className="mini-btn" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
            Sau <i className="fa-solid fa-chevron-right" />
          </button>
        </div>
      ) : null}
    </article>
  )
}

AssignedDonationPanel.propTypes = {
  tabs: PropTypes.arrayOf(PropTypes.array).isRequired,
  activeTab: PropTypes.string.isRequired,
  tabCounts: PropTypes.objectOf(PropTypes.number).isRequired,
  onTabChange: PropTypes.func.isRequired,
  typeFilter: PropTypes.string.isRequired,
  onTypeFilterChange: PropTypes.func.isRequired,
  keyword: PropTypes.string.isRequired,
  onKeywordChange: PropTypes.func.isRequired,
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  onOpenDetail: PropTypes.func.isRequired,
  onQuickAction: PropTypes.func.isRequired,
  fmt: PropTypes.func.isRequired,
  statusMeta: PropTypes.object.isRequired,
}
