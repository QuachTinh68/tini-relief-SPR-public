import PaginationControls from '../common/PaginationControls'
import SearchInput from '../common/SearchInput'
import StatusPill from '../common/StatusPill'

function formatMoney(v) {
  const n = Number(v || 0)
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(Number.isFinite(n) ? n : 0))}đ`
}

export default function CashSection({
  stats, q, onQChange, dateFrom, dateTo, onDateFromChange, onDateToChange, rows, page, size, total, onPageChange,
}) {
  return (
    <article className="adn-panel">
      <div className="adn-section-head">
        <h2>Đóng góp tiền mặt</h2>
        <span>Tự động đối soát chuyển khoản</span>
      </div>
      <div className="adn-cash-kpis">
        <div className="adn-kpi">
          <div>Số lượng giao dịch hôm nay</div>
          <strong>{stats?.todayTransactionCount || 0}</strong>
        </div>
        <div className="adn-kpi adn-kpi--total">
          <div>Tổng 7 ngày gần nhất</div>
          <strong>{formatMoney(stats?.sevenDayAmount || 0)}</strong>
          <small>{stats?.sevenDayTransactionCount || 0} giao dịch</small>
        </div>
      </div>
      <div className="adn-cash-tools">
        <div className="adn-date-range">
          <label>Từ</label>
          <input type="date" value={dateFrom} onChange={(e) => onDateFromChange(e.target.value)} />
          <label>Đến</label>
          <input type="date" value={dateTo} onChange={(e) => onDateToChange(e.target.value)} />
        </div>
        <SearchInput value={q} onChange={onQChange} placeholder="Tìm mã GD / người chuyển / chiến dịch..." />
      </div>
      <div className="adn-table">
        <div className="adn-head adn-head--cash">
          <div>Giao dịch</div>
          <div>Chiến dịch / Người chuyển</div>
          <div>Số tiền</div>
          <div>Thời gian</div>
          <div>Trạng thái</div>
        </div>
        {rows.map((row) => (
          <div key={row.donationId} className="adn-row adn-row--cash">
            <div>{row.donationCode}</div>
            <div>
              <strong>{row.donorName}</strong>
              <div className="adn-sub">{row.campaignName}</div>
            </div>
            <div>{formatMoney(row.amount)}</div>
            <div>{row.paidAt}</div>
            <div><StatusPill code={row.paymentStatusCode} /></div>
          </div>
        ))}
        {!rows.length ? <div className="adn-empty">Không có giao dịch tiền mặt phù hợp.</div> : null}
      </div>
      <PaginationControls page={page} size={size} total={total} onPageChange={onPageChange} />
    </article>
  )
}
