import { useMemo, useState } from 'react'

function polarToCartesian(cx, cy, radius, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  }
}

function slicePath(cx, cy, radius, startDeg, endDeg) {
  const sweep = endDeg - startDeg
  if (sweep <= 0) return ''
  if (sweep >= 359.999) {
    return [
      `M ${cx} ${cy}`,
      `m 0 -${radius}`,
      `a ${radius} ${radius} 0 1 1 0 ${radius * 2}`,
      `a ${radius} ${radius} 0 1 1 0 -${radius * 2}`,
    ].join(' ')
  }

  const start = polarToCartesian(cx, cy, radius, startDeg)
  const end = polarToCartesian(cx, cy, radius, endDeg)
  const largeArc = sweep > 180 ? 1 : 0
  return `M ${cx} ${cy} L ${start.x} ${start.y} A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y} Z`
}

export default function DonutChart({ items, size = 160, pie = true }) {
  const [hoveredIndex, setHoveredIndex] = useState(null)
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 })

  const total = items.reduce((sum, item) => sum + Number(item.value || 0), 0) || 1
  const radius = size / 2 - 1
  const center = size / 2

  const segments = useMemo(() => {
    let offset = 0
    return items.map((item) => {
      const value = Number(item.value || 0)
      const pct = (value / total) * 100
      const startAngle = (offset / 100) * 360
      const endAngle = ((offset + pct) / 100) * 360
      offset += pct
      return {
        ...item,
        value,
        pct,
        startAngle,
        endAngle,
        path: slicePath(center, center, radius, startAngle, endAngle),
      }
    })
  }, [items, total, center, radius])

  const hovered = hoveredIndex !== null ? segments[hoveredIndex] : null

  function moveTooltip(event) {
    const shell = event.currentTarget.closest('.ad-donut-shell')
    if (!shell) return
    const rect = shell.getBoundingClientRect()
    setTooltipPos({
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    })
  }

  return (
    <div
      className="ad-donut-shell"
      style={{ width: size, height: size }}
      onMouseLeave={() => setHoveredIndex(null)}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={`ad-donut ${pie ? 'ad-pie' : ''}`}
        role="img"
        aria-label="Biểu đồ tròn"
      >
        {segments.map((segment, index) => (
          segment.path ? (
            <path
              key={segment.key || segment.label || index}
              d={segment.path}
              fill={segment.color}
              className={hoveredIndex === index ? 'is-active' : ''}
              onMouseEnter={(event) => {
                setHoveredIndex(index)
                moveTooltip(event)
              }}
              onMouseMove={moveTooltip}
            />
          ) : null
        ))}
      </svg>

      {hovered ? (
        <div
          className="ad-donut-tooltip"
          style={{ left: tooltipPos.x, top: tooltipPos.y }}
          role="tooltip"
        >
          <strong>{hovered.label}</strong>
          <span>
            {hovered.value}
            {' '}
            (
            {Math.round(hovered.pct)}
            %)
          </span>
        </div>
      ) : null}
    </div>
  )
}
