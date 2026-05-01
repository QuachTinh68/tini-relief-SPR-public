import PropTypes from 'prop-types'

export default function AssignedCashPanel({ cashRows, money, fmt }) {
  const total = cashRows.reduce((sum, row) => sum + (row.cash?.amount || 0), 0)
  return (
    <article className="panel" id="cashPanel">
      <div className="section-head">
        <div>
          <h2>Đóng góp tiền mặt</h2>
        </div>
        <span className="pill soft">Chỉ đọc</span>
      </div>
      <div className="money-grid">
        <div className="money-card kpi-count"><div className="money-label">Số giao dịch</div><div className="money-value">{cashRows.length}</div></div>
        <div className="money-card kpi-total"><div className="money-label">Tổng tiền</div><div className="money-value">{money(total)}</div></div>
      </div>
      <div className="cash-table">
        <div className="cash-head">
          <div>Giao dịch</div>
          <div>Chiến dịch / Mã CK</div>
          <div>Số tiền</div>
          <div>Thời gian</div>
          <div>Trạng thái</div>
        </div>
        {cashRows.map((row) => (
          <div key={row.id} className="cash-row">
            <div className="cash-main"><strong>{row.donor} · {row.id}</strong><div className="muted">{row.cash.bank}</div></div>
            <div className="cash-main"><strong>{row.campaignName}</strong><div className="muted">{row.cash.bankRef}</div></div>
            <div className="cash-amount">{money(row.cash.amount)}</div>
            <div className="cash-time">{fmt(row.cash.paidAt)}</div>
            <div><span className={`status ${row.status === 'CASH_VERIFIED' ? 'status-green' : 'status-blue'}`}>{row.status === 'CASH_VERIFIED' ? 'Tiền đã xác minh' : 'Tiền chờ đối soát'}</span></div>
          </div>
        ))}
        {!cashRows.length ? <div className="empty">Không có giao dịch tiền mặt trong phạm vi này.</div> : null}
      </div>
    </article>
  )
}

AssignedCashPanel.propTypes = {
  cashRows: PropTypes.arrayOf(PropTypes.object).isRequired,
  money: PropTypes.func.isRequired,
  fmt: PropTypes.func.isRequired,
}
