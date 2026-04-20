import { useEffect, useRef, useState } from 'react'

export default function CampaignSignatureModal({ open, onClose, onApply }) {
  const canvasRef = useRef(null)
  const [drawing, setDrawing] = useState(false)

  useEffect(() => {
    if (!open) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.strokeStyle = '#14532d'
    ctx.lineWidth = 2.2
    ctx.lineCap = 'round'
  }, [open])

  function pos(e) {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const r = canvas.getBoundingClientRect()
    const clientX = e.touches ? e.touches[0].clientX : e.clientX
    const clientY = e.touches ? e.touches[0].clientY : e.clientY
    return { x: clientX - r.left, y: clientY - r.top }
  }

  function start(e) {
    e.preventDefault()
    setDrawing(true)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return
    const p = pos(e)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
  }

  function move(e) {
    if (!drawing) return
    e.preventDefault()
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!ctx) return
    const p = pos(e)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }

  function end(e) {
    e.preventDefault()
    setDrawing(false)
  }

  function clear() {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  function apply() {
    const canvas = canvasRef.current
    if (!canvas) return
    const dataUrl = canvas.toDataURL('image/png')
    onApply(dataUrl)
    onClose()
  }

  if (!open) return null

  return (
    <div className="acdv2-modal-backdrop show" role="presentation">
      <div className="acdv2-sig-modal" role="dialog" aria-modal="true">
        <div className="acdv2-sig-head">
          <div className="acdv2-sig-title">Chữ ký tay</div>
          <button type="button" className="acdv2-sig-close" onClick={onClose} aria-label="Đóng">
            ×
          </button>
        </div>
        <div className="acdv2-sig-body">
          <div className="acdv2-draw-wrap">
            <canvas
              ref={canvasRef}
              width={900}
              height={320}
              id="acdv2-signature-canvas"
              onMouseDown={start}
              onMouseMove={move}
              onMouseUp={end}
              onMouseLeave={end}
              onTouchStart={start}
              onTouchMove={move}
              onTouchEnd={end}
            />
          </div>
        </div>
        <div className="acdv2-sig-foot">
          <button type="button" className="acdv2-btn acdv2-btn-light" onClick={clear}>
            Xóa nét
          </button>
          <div>
            <button type="button" className="acdv2-btn acdv2-btn-light" onClick={onClose}>
              Hủy
            </button>
            <button type="button" className="acdv2-btn acdv2-btn-primary" onClick={apply} style={{ marginLeft: 8 }}>
              Áp dụng
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
