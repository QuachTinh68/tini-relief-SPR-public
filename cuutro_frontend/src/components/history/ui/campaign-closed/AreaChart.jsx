function moneyVnd(n) {
  const x = Number(n || 0)
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(x)
}

export default function AreaChart({ title, points = [] }) {
  const arr = Array.isArray(points) ? points : []
  const values = arr.map((p) => Number(p?.amount || 0))
  const max = Math.max(1, ...values)

  const w = 560
  const h = 170
  const pad = 16
  const xStep = arr.length > 1 ? (w - pad * 2) / (arr.length - 1) : 0
  const X = (i) => pad + i * xStep
  const Y = (v) => (h - pad) - (v / max) * (h - pad * 2)
  const d = arr.map((p, i) => `${i === 0 ? 'M' : 'L'} ${X(i).toFixed(1)} ${Y(Number(p?.amount || 0)).toFixed(1)}`).join(' ')
  const area = `${d} L ${(w - pad).toFixed(1)} ${(h - pad).toFixed(1)} L ${pad} ${(h - pad).toFixed(1)} Z`

  const total = values.reduce((s, v) => s + v, 0)

  return (
    <div className="chart-card">
      <div className="chart-title">
        <strong>{title}</strong>
        <span>{moneyVnd(total)}</span>
      </div>
      <svg viewBox={`0 0 ${w} ${h}`} style={{ width: '100%', height: 170 }} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="gAreaAdmin" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="rgba(22,163,74,.35)" />
            <stop offset="1" stopColor="rgba(22,163,74,.04)" />
          </linearGradient>
        </defs>
        <path d={area} fill="url(#gAreaAdmin)" />
        <path d={d} fill="none" stroke="rgba(22,163,74,.95)" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <div className="bar-legend">
        <span className="sub">Tổng hợp theo ngày (giao dịch tiền đã xác nhận).</span>
      </div>
    </div>
  )
}

