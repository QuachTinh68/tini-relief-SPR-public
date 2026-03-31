import { memo, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'

import './ToastMessage.css'

const VARIANT_ICON = {
  success: '✓',
  warning: '⚠',
  error: '⛔',
  info: 'i',
}

function ToastMessage({
  open,
  title,
  message = '',
  variant = 'info',
  durationMs = 4000,
  onClose,
  position = 'top-right',
  showCountdown = true,
}) {
  const safeDuration = Math.max(1200, Number(durationMs) || 4000)
  const [remainingMs, setRemainingMs] = useState(safeDuration)

  useEffect(() => {
    if (!open) return undefined
    setRemainingMs(safeDuration)

    const startedAt = Date.now()
    const tickId = window.setInterval(() => {
      const elapsed = Date.now() - startedAt
      const next = Math.max(0, safeDuration - elapsed)
      setRemainingMs(next)
      if (next <= 0) {
        window.clearInterval(tickId)
      }
    }, 120)

    const closeId = window.setTimeout(() => {
      if (typeof onClose === 'function') onClose()
    }, safeDuration)

    return () => {
      window.clearInterval(tickId)
      window.clearTimeout(closeId)
    }
  }, [open, onClose, safeDuration])

  const countdownText = useMemo(() => {
    const seconds = Math.max(0, Math.ceil(remainingMs / 1000))
    return `Tự tắt sau ${seconds}s`
  }, [remainingMs])

  const progressPct = useMemo(() => {
    if (!safeDuration) return 0
    return Math.max(0, Math.min(100, (remainingMs / safeDuration) * 100))
  }, [remainingMs, safeDuration])

  if (!open || typeof document === 'undefined') return null

  return createPortal(
    <div className={`tm-toast-host tm-toast-host--${position}`} role="presentation">
      <div
        className={`tm-toast tm-toast--${variant}`}
        role="status"
        aria-live="polite"
        style={{ '--tm-life-ms': `${safeDuration}ms` }}
      >
        <div className="tm-toast__icon" aria-hidden>
          {VARIANT_ICON[variant] || VARIANT_ICON.info}
        </div>
        <div className="tm-toast__content">
          {title ? <strong className="tm-toast__title">{title}</strong> : null}
          {message ? <p className="tm-toast__message">{message}</p> : null}
          {showCountdown ? <small className="tm-toast__countdown">{countdownText}</small> : null}
        </div>
        <button
          type="button"
          className="tm-toast__close"
          aria-label="Đóng thông báo"
          onClick={() => {
            if (typeof onClose === 'function') onClose()
          }}
        >
          ×
        </button>
        <div className="tm-toast__progress" style={{ width: `${progressPct}%` }} />
      </div>
    </div>,
    document.body,
  )
}

export default memo(ToastMessage)
