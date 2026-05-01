function pct(received, required) {
  const r = Number(received || 0)
  const q = Number(required || 0)
  if (q <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((r / q) * 100)))
}

const KIND_LABEL = {
  CASH: 'Tiền mặt',
  ITEM: 'Hiện vật',
  ASSET: 'Tài sản',
}

export default function NeedsByKindDonuts({ rows = [] }) {
  const list = Array.isArray(rows) ? rows : []
  if (!list.length) return null

  return (
    <div className="chart-card">
      <div className="chart-title">
        <strong>Biểu đồ tròn</strong>
      </div>

      <div className="mini-grid" style={{ marginTop: 0, gridTemplateColumns: '1fr' }}>
        {list.slice(0, 4).map((row) => {
          const kind = String(row?.kind || 'OTHER').toUpperCase()
          const isCash = kind === 'CASH'
          const required = isCash ? row?.requiredAmount : row?.requiredQty
          const received = isCash ? row?.receivedAmount : row?.receivedQty
          const p = pct(received, required)
          const remain = Math.max(0, 100 - p)

          return (
            <div key={kind} className="mini-card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
              <div className="donut" style={{ ['--p']: `${p}%`, ['--q']: `${remain}%`, width: 64, height: 64 }}>
                <div className="donut-center" style={{ fontSize: 11 }}>{p}%</div>
              </div>
              <div style={{ display: 'grid', gap: 4 }}>
                <div style={{ fontWeight: 900 }}>{KIND_LABEL[kind] || kind}</div>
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

