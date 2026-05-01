function moneyVnd(n) {
  const x = Number(n || 0)
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(x)
}

function formatQty(n) {
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 3 }).format(Number(n || 0))
}

function formatDate(d) {
  if (!d) return '—'
  try {
    const x = new Date(d)
    if (Number.isNaN(x.getTime())) return '—'
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'short' }).format(x)
  } catch {
    return '—'
  }
}

function labelKind(k) {
  const s = String(k || '').toUpperCase()
  if (s === 'ITEM') return 'Hiện vật'
  if (s === 'ASSET') return 'Tài sản mượn'
  return s || '—'
}

export default function PdfLedgerPage({ header, stats, kindDist = [], statusDist = [], ops, cashLedger = [], itemLedger = [] }) {
  const kinds = Array.isArray(kindDist) ? kindDist : []
  const statuses = Array.isArray(statusDist) ? statusDist : []
  const totalRows = Math.max(1, Number(stats?.contributionCount || 0) + itemLedger.length)

  return (
    <article className="pdf-page ledger-page print-ledger">
      <div className="ledger-title">
        <div>
          <h3>Sao kê & thống kê chiến dịch</h3>
          <div className="lead">Tổng hợp số người ủng hộ, lượt ủng hộ, theo loại đóng góp, theo trạng thái xác nhận và dữ liệu vận hành liên quan đến chiến dịch.</div>
        </div>
        <span className="badge closed">{header?.code || '—'}</span>
      </div>

      <div className="stats-bar">
        <div className="stats-chip"><span>Tổng giá trị xác nhận</span><strong>{moneyVnd(stats?.verifiedCash)}</strong></div>
        <div className="stats-chip"><span>Người ủng hộ</span><strong>{stats?.donorCount || 0}</strong></div>
        <div className="stats-chip"><span>Lượt ủng hộ</span><strong>{stats?.contributionCount || 0}</strong></div>
        <div className="stats-chip"><span>Ủng hộ ẩn danh</span><strong>{stats?.anonymousCount || 0}</strong></div>
      </div>

      <div className="ledger-grid">
        <section className="box">
          <h4>Phân bổ theo loại ủng hộ</h4>
          {kinds.map((r) => (
            <div key={r.label} className="chart-row">
              <div>{r.label}</div>
              <div className="bar"><span style={{ width: `${Math.min(100, (Number(r.count || 0) / totalRows) * 100)}%` }} /></div>
              <div>{r.count} lượt</div>
            </div>
          ))}
        </section>

        <section className="box">
          <h4>Phân bổ theo trạng thái</h4>
          {statuses.map((r) => (
            <div key={r.label} className="chart-row">
              <div>{r.label}</div>
              <div className="bar"><span style={{ width: `${Math.min(100, (Number(r.count || 0) / totalRows) * 100)}%` }} /></div>
              <div>{r.count} bản ghi</div>
            </div>
          ))}
        </section>
      </div>

      <section className="box" style={{ marginTop: 14 }}>
        <h4>Bảng sao kê rút gọn (Tiền mặt)</h4>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Người ủng hộ</th>
                <th>Chi tiết</th>
                <th style={{ textAlign: 'right' }}>Số tiền</th>
              </tr>
            </thead>
            <tbody>
              {cashLedger.map((d, idx) => (
                <tr key={String(d.verifiedAt || idx)}>
                  <td className="date">{formatDate(d.verifiedAt)}</td>
                  <td><strong>{d.anonymous ? 'Ẩn danh' : d.donorName}</strong></td>
                  <td>{d.detail || ''}</td>
                  <td className="num">{moneyVnd(d.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="box" style={{ marginTop: 14 }}>
        <h4>Bảng sao kê rút gọn (Hiện vật)</h4>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Ngày</th>
                <th>Người ủng hộ</th>
                <th>Loại</th>
                <th>Chi tiết</th>
                <th style={{ textAlign: 'right' }}>Số lượng</th>
              </tr>
            </thead>
            <tbody>
              {itemLedger.map((d, idx) => (
                <tr key={String(d.pledgedAt || idx)}>
                  <td className="date">{formatDate(d.pledgedAt)}</td>
                  <td><strong>{d.anonymous ? 'Ẩn danh' : d.donorName}</strong></td>
                  <td>{labelKind(d.kind)}</td>
                  <td>{d.detail || ''}</td>
                  <td className="num">{formatQty(d.qty)} {d.unit || ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </article>
  )
}

