import { buildCloseoutNeedMetrics, calculateCloseoutOverallPct, labelCloseoutKind } from './closeoutProgress'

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

function formatCurrencyTick(value) {
  const n = Number(value || 0)
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} tỷ`
  if (n >= 1_000_000) return `${Math.round(n / 1_000_000)} tr`
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`
  return String(Math.round(n))
}

function parseDateMeta(value) {
  if (!value) return null
  try {
    const date = new Date(value)
    if (Number.isNaN(date.getTime())) return null
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    return {
      key: `${year}-${month}-${day}`,
      label: `${day}/${month}`,
      time: date.getTime(),
    }
  } catch {
    return null
  }
}

function buildValueSeries(financeByDay = [], cashLedger = []) {
  const points = Array.isArray(financeByDay) ? financeByDay : []
  if (points.length) {
    return points.map((point, index) => {
      return {
        id: `${point?.dayLabel || index}`,
        label: point?.dayLabel || `Mốc ${index + 1}`,
        amount: Number(point?.amount || 0),
      }
    })
  }

  const grouped = new Map()
  ;(Array.isArray(cashLedger) ? cashLedger : []).forEach((row) => {
    const meta = parseDateMeta(row?.verifiedAt)
    if (!meta) return
    const current = grouped.get(meta.key) || { id: meta.key, label: meta.label, time: meta.time, amount: 0 }
    current.amount += Number(row?.amount || 0)
    grouped.set(meta.key, current)
  })
  return [...grouped.values()].sort((a, b) => a.time - b.time)
}

function completionLevel(percent) {
  if (percent >= 90) return 'Sắp hoàn tất'
  if (percent >= 70) return 'Đạt tiến độ tốt'
  if (percent >= 40) return 'Đang triển khai'
  return 'Cần tăng cường huy động'
}

function buildSupportCountSeries(cashLedger = [], itemLedger = []) {
  const grouped = new Map()

  function pushRow(value, anonymous) {
    const meta = parseDateMeta(value)
    if (!meta) return
    const current = grouped.get(meta.key) || {
      id: meta.key,
      label: meta.label,
      time: meta.time,
      anonymousCount: 0,
      publicCount: 0,
    }
    if (anonymous) current.anonymousCount += 1
    else current.publicCount += 1
    grouped.set(meta.key, current)
  }

  ;(Array.isArray(cashLedger) ? cashLedger : []).forEach((row) => pushRow(row?.verifiedAt, row?.anonymous))
  ;(Array.isArray(itemLedger) ? itemLedger : []).forEach((row) => pushRow(row?.pledgedAt, row?.anonymous))

  return [...grouped.values()].sort((a, b) => a.time - b.time)
}

export default function PdfLedgerPage({
  header,
  stats,
  closeoutKpis,
  financeByDay = [],
  needsByKind = [],
  cashLedger = [],
  itemLedger = [],
}) {
  const verifiedCash = closeoutKpis?.verifiedCash ?? stats?.verifiedCash
  const donorCount = closeoutKpis?.donorCount ?? stats?.donorCount
  const contributionCount = closeoutKpis?.contributionCount ?? stats?.contributionCount
  const anonymousCount = stats?.anonymousCount
  const valueSeries = buildValueSeries(financeByDay, cashLedger)
  const supportCountSeries = buildSupportCountSeries(cashLedger, itemLedger)
  const needMetrics = buildCloseoutNeedMetrics(needsByKind)
  const overallPct = calculateCloseoutOverallPct(needsByKind)
  const overallRemain = Math.max(0, 100 - overallPct)
  const overallLabel = completionLevel(overallPct)
  const maxCount = Math.max(...supportCountSeries.map((row) => Number(row.anonymousCount || 0) + Number(row.publicCount || 0)), 1)
  const maxValue = Math.max(...valueSeries.map((row) => Number(row.amount || 0)), 1)
  const chart = { left: 72, right: 940, top: 26, bottom: 214 }
  const innerWidth = chart.right - chart.left
  const innerHeight = chart.bottom - chart.top
  const countStep = supportCountSeries.length > 0 ? innerWidth / supportCountSeries.length : innerWidth
  const countBarWidth = Math.min(18, Math.max(10, countStep * 0.16))
  const countBarGap = Math.max(4, Math.floor(countBarWidth * 0.45))
  const valueStep = valueSeries.length > 0 ? innerWidth / valueSeries.length : innerWidth
  const countTicks = 5
  const valueTicks = 5
  const valuePoints = valueSeries
    .map((row, index) => {
      const x = chart.left + valueStep * (index + 0.5)
      const y = chart.bottom - Math.round((Number(row.amount || 0) / maxValue) * innerHeight)
      return `${x},${y}`
    })
    .join(' ')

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

      <section className="ledger-charts">
        <div className="chart-card">
          <div className="chart-title">
            <strong>Số lượt ủng hộ theo thời gian</strong>
            <span>{contributionCount || supportCountSeries.reduce((sum, row) => sum + row.anonymousCount + row.publicCount, 0)} lượt</span>
          </div>
          {supportCountSeries.length ? (
            <>
              <svg
                viewBox="0 0 1000 280"
                className="ledger-chart-svg"
                preserveAspectRatio="none"
                aria-label="Biểu đồ cột số lượt ủng hộ theo thời gian"
              >
                <rect x="0" y="0" width="1000" height="280" fill="#ffffff" />
                {Array.from({ length: countTicks + 1 }).map((_, index) => {
                  const y = chart.bottom - (innerHeight * index) / countTicks
                  const countValue = Math.round((maxCount * index) / countTicks)
                  return (
                    <g key={`count-grid-${index}`}>
                      <line x1={chart.left} y1={y} x2={chart.right} y2={y} stroke="#d7dee8" strokeWidth="1" />
                      <text x={chart.left - 10} y={y + 4} fontSize="11" fill="#6b7280" textAnchor="end">
                        {countValue}
                      </text>
                    </g>
                  )
                })}

                <line x1={chart.left} y1={chart.top} x2={chart.left} y2={chart.bottom} stroke="#6b7280" strokeWidth="1.6" />
                <line x1={chart.left} y1={chart.bottom} x2={chart.right + 1} y2={chart.bottom} stroke="#6b7280" strokeWidth="1.6" />
                <text x="22" y="120" fontSize="11" fill="#6b7280" textAnchor="middle" dominantBaseline="middle" transform="rotate(-90 22 120)">
                  Số lượt ủng hộ
                </text>
                <text x="485" y="268" fontSize="11" fill="#6b7280">Mốc thời gian (ngày)</text>

                {supportCountSeries.map((row, index) => {
                  const anonymousHeight = Math.round((Number(row.anonymousCount || 0) / maxCount) * innerHeight)
                  const publicHeight = Math.round((Number(row.publicCount || 0) / maxCount) * innerHeight)
                  const x = chart.left + countStep * (index + 0.5)
                  return (
                    <g key={row.id}>
                      <rect
                        x={x - countBarWidth - countBarGap / 2}
                        y={chart.bottom - anonymousHeight}
                        width={countBarWidth}
                        height={anonymousHeight}
                        fill="#16a34a"
                        rx="4"
                      />
                      <rect
                        x={x + countBarGap / 2}
                        y={chart.bottom - publicHeight}
                        width={countBarWidth}
                        height={publicHeight}
                        fill="#2563eb"
                        rx="4"
                      />
                      <text x={x} y="236" fontSize="12" fill="#6b7280" textAnchor="middle">
                        {row.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
              <div className="ledger-chart-legend">
                <span><i className="ledger-legend-dot" style={{ background: '#16a34a' }} />Ẩn danh</span>
                <span><i className="ledger-legend-dot" style={{ background: '#2563eb' }} />Công khai</span>
              </div>
            </>
          ) : (
            <div className="ledger-chart-empty">Chưa đủ dữ liệu theo thời gian để dựng biểu đồ cột.</div>
          )}
        </div>

        <div className="chart-card">
          <div className="chart-title">
            <strong>Giá trị hỗ trợ theo thời gian</strong>
            <span>{moneyVnd(verifiedCash)}</span>
          </div>
          {valueSeries.length ? (
            <>
              <svg
                viewBox="0 0 1000 280"
                className="ledger-chart-svg"
                preserveAspectRatio="none"
                aria-label="Biểu đồ đường giá trị hỗ trợ theo thời gian"
              >
                <rect x="0" y="0" width="1000" height="280" fill="#ffffff" />
                {Array.from({ length: valueTicks + 1 }).map((_, index) => {
                  const y = chart.bottom - (innerHeight * index) / valueTicks
                  const label = formatCurrencyTick((maxValue * index) / valueTicks)
                  return (
                    <g key={`value-grid-${index}`}>
                      <line x1={chart.left} y1={y} x2={chart.right} y2={y} stroke="#d7dee8" strokeWidth="1" />
                      <text x={chart.left - 10} y={y + 4} fontSize="11" fill="#6b7280" textAnchor="end">
                        {label}
                      </text>
                    </g>
                  )
                })}

                <line x1={chart.left} y1={chart.top} x2={chart.left} y2={chart.bottom} stroke="#6b7280" strokeWidth="1.6" />
                <line x1={chart.left} y1={chart.bottom} x2={chart.right + 1} y2={chart.bottom} stroke="#6b7280" strokeWidth="1.6" />
                <text x="22" y="120" fontSize="11" fill="#6b7280" textAnchor="middle" dominantBaseline="middle" transform="rotate(-90 22 120)">
                  Giá trị hỗ trợ (VND)
                </text>
                <text x="485" y="268" fontSize="11" fill="#6b7280">Mốc thời gian (ngày)</text>

                <polyline fill="none" stroke="#f97316" strokeWidth="3.5" points={valuePoints} />
                {valueSeries.map((row, index) => {
                  const x = chart.left + valueStep * (index + 0.5)
                  const y = chart.bottom - Math.round((Number(row.amount || 0) / maxValue) * innerHeight)
                  return (
                    <g key={row.id || index}>
                      <circle cx={x} cy={y} r="4" fill="#f97316" />
                      <text x={x} y="236" fontSize="12" fill="#6b7280" textAnchor="middle">
                        {row.label}
                      </text>
                    </g>
                  )
                })}
              </svg>
              <div className="ledger-chart-legend">
                <span><i className="ledger-legend-dot" style={{ background: '#f97316' }} />Giá trị hỗ trợ đã xác nhận</span>
              </div>
            </>
          ) : (
            <div className="ledger-chart-empty">Chưa đủ dữ liệu theo thời gian để dựng biểu đồ đường.</div>
          )}
        </div>

        <div className="chart-card ledger-chart-card--wide">
          <div className="chart-title">
            <strong>Tiến độ hoàn thành chiến dịch và từng hạng mục</strong>
            <span>{overallPct}%</span>
          </div>
          <div className="ledger-completion">
            <div className="donut" style={{ ['--p']: `${overallPct}%`, ['--q']: `${overallRemain}%` }}>
              <div className="donut-center">{overallPct}%</div>
            </div>
            <div>
              <div style={{ fontWeight: 900, marginBottom: 4 }}>{overallLabel}</div>
              <div className="sub">
                Tỷ lệ tổng quan được tính từ mức độ đáp ứng của từng nhóm nhu cầu hiện có trong chiến dịch.
              </div>
            </div>
          </div>
          <div className="ledger-completion-list">
            {needMetrics.length ? needMetrics.map((row) => (
              <div key={row.kind} className="ledger-progress-row">
                <span>{row.label}</span>
                <div className="progress" aria-hidden="true">
                  <i style={{ width: `${row.percent}%` }} />
                </div>
                <strong>{row.percent}%</strong>
              </div>
            )) : <div className="ledger-chart-empty">Chưa có dữ liệu tiến độ theo từng hạng mục.</div>}
          </div>
        </div>
      </section>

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
                  <td>{labelCloseoutKind(d.kind)}</td>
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

