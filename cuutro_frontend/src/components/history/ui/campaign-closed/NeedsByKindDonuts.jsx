import { buildCloseoutNeedMetrics } from './closeoutProgress'

export default function NeedsByKindDonuts({ rows = [] }) {
  const list = buildCloseoutNeedMetrics(rows)
  if (!list.length) return null

  return (
    <div className="chart-card">
      <div className="chart-title">
        <strong>Biểu đồ tròn</strong>
      </div>

      <div className="mini-grid" style={{ marginTop: 0, gridTemplateColumns: '1fr' }}>
        {list.slice(0, 4).map((row) => {
          const p = row.percent
          const remain = Math.max(0, 100 - p)

          return (
            <div key={row.kind} className="mini-card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div className="donut" style={{ ['--p']: `${p}%`, ['--q']: `${remain}%`, width: 64, height: 64 }}>
                <div className="donut-center" style={{ fontSize: 11 }}>{p}%</div>
              </div>
              <div style={{ display: 'grid', gap: 4 }}>
                <div style={{ fontWeight: 900 }}>{row.label}</div>
                <div className="sub">
                  Đã đạt: <strong>{p}%</strong> • Còn: <strong>{remain}%</strong>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

