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

export default function PdfLedgerPage({ header, stats, closeoutKpis, cashLedger = [], itemLedger = [] }) {
  const verifiedCash = closeoutKpis?.verifiedCash ?? stats?.verifiedCash
  const donorCount = closeoutKpis?.donorCount ?? stats?.donorCount
  const contributionCount = closeoutKpis?.contributionCount ?? stats?.contributionCount
  const anonymousCount = stats?.anonymousCount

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
        <div className="stats-chip"><span>Tổng giá trị xác nhận</span><strong>{moneyVnd(verifiedCash)}</strong></div>
        <div className="stats-chip"><span>Người ủng hộ</span><strong>{donorCount || 0}</strong></div>
        <div className="stats-chip"><span>Lượt ủng hộ</span><strong>{contributionCount || 0}</strong></div>
        <div className="stats-chip"><span>Ủng hộ ẩn danh</span><strong>{anonymousCount || 0}</strong></div>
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

