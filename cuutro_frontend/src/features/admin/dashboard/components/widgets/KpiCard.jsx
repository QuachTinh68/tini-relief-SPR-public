import { useLayoutEffect, useRef } from 'react'

const KPI_FONT_MAX = 28
const KPI_FONT_MIN = 11

function fitKpiValueFont(el) {
  const card = el.closest('.ad-kpi')
  if (!card) return
  const maxWidth = Math.max(0, card.clientWidth - 32)
  let size = KPI_FONT_MAX
  el.style.fontSize = `${size}px`
  while (size > KPI_FONT_MIN && el.scrollWidth > maxWidth) {
    size -= 0.5
    el.style.fontSize = `${size}px`
  }
}

export default function KpiCard({ icon, label, value, tone = 'hot', onClick }) {
  const valueRef = useRef(null)
  const Tag = onClick ? 'button' : 'article'
  const interactiveProps = onClick
    ? { type: 'button', onClick, className: `ad-kpi ad-kpi-${tone} ad-kpi--clickable` }
    : { className: `ad-kpi ad-kpi-${tone}` }

  useLayoutEffect(() => {
    const el = valueRef.current
    if (!el) return undefined
    const run = () => fitKpiValueFont(el)
    run()
    const card = el.closest('.ad-kpi')
    const ro = new ResizeObserver(run)
    if (card) ro.observe(card)
    return () => ro.disconnect()
  }, [value])

  return (
    <Tag {...interactiveProps}>
      <div className="ad-kpi-head">
        <div className="ad-kpi-label">{label}</div>
        <span className="ad-kpi-icon" aria-hidden>
          <i className={icon} />
        </span>
      </div>
      <div ref={valueRef} className="ad-kpi-value">
        {value}
      </div>
    </Tag>
  )
}
