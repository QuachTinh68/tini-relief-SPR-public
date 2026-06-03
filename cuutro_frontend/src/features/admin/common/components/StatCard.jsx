import PropTypes from 'prop-types'
import { useLayoutEffect, useRef } from 'react'

const STAT_VALUE_FONT_MAX = 32
const STAT_VALUE_FONT_MIN = 11

function fitStatValueFont(el, maxSize = STAT_VALUE_FONT_MAX, minSize = STAT_VALUE_FONT_MIN) {
  const card = el.closest('.stat-card')
  if (!card) return
  const maxWidth = Math.max(0, card.clientWidth - 36)
  let size = maxSize
  el.style.fontSize = `${size}px`
  while (size > minSize && el.scrollWidth > maxWidth) {
    size -= 0.5
    el.style.fontSize = `${size}px`
  }
}

export default function StatCard({
  className = 'stat-card',
  iconClassName = '',
  label,
  value,
  valueClassName = 'stat-value',
  autoFitValue = false,
  valueFontMax = STAT_VALUE_FONT_MAX,
  valueFontMin = STAT_VALUE_FONT_MIN,
}) {
  const valueRef = useRef(null)

  useLayoutEffect(() => {
    if (!autoFitValue) return undefined
    const el = valueRef.current
    if (!el) return undefined
    const run = () => fitStatValueFont(el, valueFontMax, valueFontMin)
    run()
    const card = el.closest('.stat-card')
    const ro = new ResizeObserver(run)
    if (card) ro.observe(card)
    return () => ro.disconnect()
  }, [value, autoFitValue, valueFontMax, valueFontMin])

  return (
    <article className={className}>
      <div className="stat-label">
        {iconClassName ? (
          <span className="stat-icon">
            <i className={iconClassName} aria-hidden />
          </span>
        ) : null}
        {label}
      </div>
      <div ref={autoFitValue ? valueRef : undefined} className={valueClassName}>
        {value}
      </div>
    </article>
  )
}

StatCard.propTypes = {
  className: PropTypes.string,
  iconClassName: PropTypes.string,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  valueClassName: PropTypes.string,
  autoFitValue: PropTypes.bool,
  valueFontMax: PropTypes.number,
  valueFontMin: PropTypes.number,
}
