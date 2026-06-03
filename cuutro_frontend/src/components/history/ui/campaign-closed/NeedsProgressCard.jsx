import { calculateCloseoutOverallPct } from './closeoutProgress'

export default function NeedsProgressCard({ rows = [] }) {
  const pct = calculateCloseoutOverallPct(rows)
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

