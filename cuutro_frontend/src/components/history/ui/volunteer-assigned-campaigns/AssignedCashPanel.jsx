import PropTypes from 'prop-types'
import { useEffect, useMemo, useState } from 'react'

function displayDonationCode(row) {
  const code = String(row?.code || '').trim()
  if (code) return code
  const id = String(row?.id || '').trim()
  return id ? id.slice(0, 8).toUpperCase() : '—'
}

export default function AssignedCashPanel({ cashRows, money, fmt }) {
  const PAGE_SIZE = 5
  const [page, setPage] = useState(1)
  const total = cashRows.reduce((sum, row) => sum + (row.cash?.amount || 0), 0)
  const totalPages = Math.max(1, Math.ceil(cashRows.length / PAGE_SIZE))
  const pagedRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return cashRows.slice(start, start + PAGE_SIZE)
  }, [page, cashRows])
  const fromRecord = cashRows.length ? (page - 1) * PAGE_SIZE + 1 : 0
  const toRecord = cashRows.length ? Math.min(page * PAGE_SIZE, cashRows.length) : 0

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages)
    }
  }, [page, totalPages])

  return (
    <article className="panel" id="cashPanel">
      <div className="section-head">
        <div>
          <h2>Đóng góp tiền mặt</h2>
        </div>
        <span className="pill soft">Chỉ đọc · {fromRecord}-{toRecord}/{cashRows.length}</span>
      </div>
      <div className="money-grid">
        <div className="money-card kpi-count"><div className="money-label">Số giao dịch</div><div className="money-value">{cashRows.length}</div></div>
        <div className="money-card kpi-total"><div className="money-label">Tổng tiền</div><div className="money-value">{money(total)}</div></div>
      </div>
      <div className="cash-table">
        <div className="cash-head">
          <div>Mã ủng hộ</div>
          <div>Giao dịch</div>
          <div>Chiến dịch / Mã CK</div>
          <div>Số tiền</div>
          <div>Thời gian</div>
        </div>
        {pagedRows.map((row) => (
          <div key={row.id} className="cash-row">
            <div className="cell-code"><strong>{displayDonationCode(row)}</strong></div>
            <div className="cash-main"><strong>{row.donor}</strong><div className="muted">{row.cash.bank}</div></div>
            <div className="cash-main"><strong>{row.campaignName}</strong><div className="muted">{row.cash.bankRef}</div></div>
            <div className="cash-amount">{money(row.cash.amount)}</div>
            <div className="cash-time">{fmt(row.cash.paidAt)}</div>
          </div>
        ))}
        {!cashRows.length ? <div className="empty">Không có giao dịch tiền mặt trong phạm vi này.</div> : null}
      </div>
      {cashRows.length ? (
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

AssignedCashPanel.propTypes = {
  cashRows: PropTypes.arrayOf(PropTypes.object).isRequired,
  money: PropTypes.func.isRequired,
  fmt: PropTypes.func.isRequired,
}
