function totalPct(rows) {
  const list = Array.isArray(rows) ? rows : []
  let req = 0
  let rec = 0
  list.forEach((row) => {
    const kind = String(row?.kind || '').toUpperCase()
    if (kind === 'CASH') {
      req += Number(row?.requiredAmount || 0)
      rec += Number(row?.receivedAmount || 0)
      return
    }
    req += Number(row?.requiredQty || 0)
    rec += Number(row?.receivedQty || 0)
  })
  if (req <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((rec / req) * 100)))
}

export default function NeedsProgressCard({ rows = [] }) {
  const pct = totalPct(rows)
  const remain = Math.max(0, 100 - pct)
  return (
    <div className="chart-card">
      <div className="chart-title">
        <strong>Thanh tiến độ</strong>
      </div>
      <div className="progress" aria-hidden="true">
        <i style={{ width: `${pct}%` }} />
      </div>
      <div className="kpi-row">
        <div className="kpi"><span>Đã đạt</span><strong>{pct}%</strong></div>
        <div className="kpi"><span>Còn thiếu</span><strong>{remain}%</strong></div>
      </div>
    </div>
  )
}

