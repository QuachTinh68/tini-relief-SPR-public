import AidCard from '../shared/AidCard'
import EmptyState from '../widgets/EmptyState'

const GRANULARITY_OPTIONS = [
  { id: 'day', label: 'Ngày' },
  { id: 'month', label: 'Tháng' },
  { id: 'year', label: 'Năm' },
]

function formatCurrencyTick(value) {
  const n = Number(value || 0)
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)} tỷ`
  if (n >= 1_000_000) return `${Math.round(n / 1_000_000)} tr`
  if (n >= 1_000) return `${Math.round(n / 1_000)}k`
  return String(Math.round(n))
}

function periodUnitLabel(granularity) {
  if (granularity === 'day') return 'ngày'
  if (granularity === 'year') return 'năm'
  return 'tháng'
}

export default function SupportTimelineSection({
  timeline = [],
  granularity = 'month',
  onChangeGranularity = () => {},
  className = 'ad-col-8',
}) {
  const maxPoints = granularity === 'day' ? 10 : granularity === 'year' ? 6 : 8
  const points = timeline.slice(-maxPoints)

  if (!points.length) {
    return (
      <AidCard title="Hỗ trợ theo thời gian" className={className}>
        <div className="ad-filter-tabs" role="tablist" aria-label="Lọc theo chu kỳ thời gian">
          {GRANULARITY_OPTIONS.map((option) => (
            <button
              key={option.id}
              type="button"
              className={granularity === option.id ? 'active' : ''}
              onClick={() => onChangeGranularity(option.id)}
            >
              {option.label}
            </button>
          ))}
        </div>
        <EmptyState message="Không đủ dữ liệu timeline từ database." />
      </AidCard>
    )
  }

  const maxCount = Math.max(...points.map((p) => Number(p.anonymousCount || 0) + Number(p.publicCount || 0)), 1)
  const maxValue = Math.max(...points.map((p) => Number(p.donationValue || 0)), 1)
  const chart = { left: 72, right: 940, top: 26, bottom: 214 }
  const innerWidth = chart.right - chart.left
  const innerHeight = chart.bottom - chart.top
  const groupStep = points.length > 0 ? innerWidth / points.length : innerWidth
  const barWidth = Math.min(18, Math.max(10, groupStep * 0.16))
  const barGap = Math.max(4, Math.floor(barWidth * 0.45))
  const countTicks = 5
  const valueTicks = 5

  return (
    <AidCard title="Hỗ trợ theo thời gian" className={className}>
      <div className="ad-filter-tabs" role="tablist" aria-label="Lọc theo chu kỳ thời gian">
        {GRANULARITY_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={granularity === option.id ? 'active' : ''}
            onClick={() => onChangeGranularity(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="ad-chart-split">
        <section className="ad-chart-panel">
          <div className="ad-chart-panel__header">
            <strong>Số người ủng hộ theo thời gian</strong>
            <span>Theo {periodUnitLabel(granularity)}</span>
          </div>
          <div className="ad-line-chart">
            <svg viewBox="0 0 1000 280" preserveAspectRatio="none" aria-label="Biểu đồ cột số người ủng hộ">
              <rect x="0" y="0" width="1000" height="280" fill="#ffffff" />

              {Array.from({ length: countTicks + 1 }).map((_, i) => {
                const y = chart.bottom - (innerHeight * i) / countTicks
                const countValue = Math.round((maxCount * i) / countTicks)
                return (
                  <g key={`count-grid-${i}`}>
                    <line x1={chart.left} y1={y} x2={chart.right} y2={y} stroke="#d7dee8" strokeWidth="1" />
                    <text x={chart.left - 10} y={y + 4} fontSize="11" fill="#6b7280" textAnchor="end">{countValue}</text>
                  </g>
                )
              })}

              <line x1={chart.left} y1={chart.top} x2={chart.left} y2={chart.bottom} stroke="#6b7280" strokeWidth="1.6" />
              <line x1={chart.left} y1={chart.bottom} x2={chart.right + 1} y2={chart.bottom} stroke="#6b7280" strokeWidth="1.6" />
              <text x="22" y="120" fontSize="11" fill="#6b7280" textAnchor="middle" dominantBaseline="middle" transform="rotate(-90 22 120)">Số người ủng hộ</text>
              <text x="485" y="268" fontSize="11" fill="#6b7280">Mốc thời gian ({periodUnitLabel(granularity)})</text>

              {points.map((point, index) => {
                const anonymous = Number(point.anonymousCount || 0)
                const publicCount = Number(point.publicCount || 0)
                const anonymousHeight = Math.round((anonymous / maxCount) * innerHeight)
                const publicHeight = Math.round((publicCount / maxCount) * innerHeight)
                const x = chart.left + groupStep * (index + 0.5)
                const label = point.periodLabel || point.periodKey || ''
                return (
                  <g key={`count-bars-${point.periodKey || label}-${index}`}>
                    <rect x={x - barWidth - barGap / 2} y={chart.bottom - anonymousHeight} width={barWidth} height={anonymousHeight} fill="#16a34a" rx="4" />
                    <rect x={x + barGap / 2} y={chart.bottom - publicHeight} width={barWidth} height={publicHeight} fill="#2563eb" rx="4" />
                    <text x={x} y="236" fontSize="12" fill="#6b7280" textAnchor="middle">{label}</text>
                  </g>
                )
              })}
            </svg>
          </div>
          <div className="ad-chart-legend">
            <span><i className="ad-legend-dot" style={{ background: '#16a34a' }} />Số người ủng hộ ẩn danh</span>
            <span><i className="ad-legend-dot" style={{ background: '#2563eb' }} />Số người chuyển công khai</span>
          </div>
        </section>

        <section className="ad-chart-panel">
          <div className="ad-chart-panel__header">
            <strong>Giá trị hỗ trợ theo thời gian</strong>
            <span>Theo {periodUnitLabel(granularity)}</span>
          </div>
          <div className="ad-line-chart">
            <svg viewBox="0 0 1000 280" preserveAspectRatio="none" aria-label="Biểu đồ đường giá trị hỗ trợ">
              <rect x="0" y="0" width="1000" height="280" fill="#ffffff" />

              {Array.from({ length: valueTicks + 1 }).map((_, i) => {
                const y = chart.bottom - (innerHeight * i) / valueTicks
                const valueLabel = formatCurrencyTick((maxValue * i) / valueTicks)
                return (
                  <g key={`value-grid-${i}`}>
                    <line x1={chart.left} y1={y} x2={chart.right} y2={y} stroke="#d7dee8" strokeWidth="1" />
                    <text x={chart.left - 10} y={y + 4} fontSize="11" fill="#6b7280" textAnchor="end">{valueLabel}</text>
                  </g>
                )
              })}

              <line x1={chart.left} y1={chart.top} x2={chart.left} y2={chart.bottom} stroke="#6b7280" strokeWidth="1.6" />
              <line x1={chart.left} y1={chart.bottom} x2={chart.right + 1} y2={chart.bottom} stroke="#6b7280" strokeWidth="1.6" />
              <text x="22" y="120" fontSize="11" fill="#6b7280" textAnchor="middle" dominantBaseline="middle" transform="rotate(-90 22 120)">Giá trị hỗ trợ (VND)</text>
              <text x="485" y="268" fontSize="11" fill="#6b7280">Mốc thời gian ({periodUnitLabel(granularity)})</text>

              <polyline
                fill="none"
                stroke="#f97316"
                strokeWidth="3.5"
                points={points
                  .map((point, index) => {
                    const x = chart.left + groupStep * (index + 0.5)
                    const y = chart.bottom - Math.round((Number(point.donationValue || 0) / maxValue) * innerHeight)
                    return `${x},${y}`
                  })
                  .join(' ')}
              />
              {points.map((point, index) => {
                const x = chart.left + groupStep * (index + 0.5)
                const y = chart.bottom - Math.round((Number(point.donationValue || 0) / maxValue) * innerHeight)
                const label = point.periodLabel || point.periodKey || ''
                return (
                  <g key={`value-point-${point.periodKey || index}`}>
                    <circle cx={x} cy={y} r="4" fill="#f97316" />
                    <text x={x} y="236" fontSize="12" fill="#6b7280" textAnchor="middle">{label}</text>
                  </g>
                )
              })}
            </svg>
          </div>
          <div className="ad-chart-legend">
            <span><i className="ad-legend-dot" style={{ background: '#f97316' }} />Giá trị đóng góp (tiền + quy đổi hiện vật)</span>
          </div>
        </section>
      </div>
    </AidCard>
  )
}

