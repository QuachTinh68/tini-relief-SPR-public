import { useEffect, useRef, useState } from 'react'

const TABS = [
  { id: 'default', label: '★ Default' },
  { id: 'draw', label: '✎ Draw' },
  { id: 'auto', label: '↗ Auto' },
  { id: 'upload', label: '⬆ Upload' },
]

export default function CampaignSignatureModalFull({ open, onClose, onApply, defaultSavedHint }) {
  const [tab, setTab] = useState('draw')
  const canvasRef = useRef(null)
  const [drawing, setDrawing] = useState(false)
  const [autoName, setAutoName] = useState('Nguyễn Thị Minh Châu')
  const [autoRole, setAutoRole] = useState('Quản trị hệ thống')
  const [uploadPreview, setUploadPreview] = useState('')
  const [saveAsDefault, setSaveAsDefault] = useState(false)

  useEffect(() => {
    if (!open) return
    setTab('draw')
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
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const p = pos(e)
    ctx.beginPath()
    ctx.moveTo(p.x, p.y)
  }
  function move(e) {
    if (!drawing) return
    e.preventDefault()
    const ctx = canvasRef.current?.getContext('2d')
    if (!ctx) return
    const p = pos(e)
    ctx.lineTo(p.x, p.y)
    ctx.stroke()
  }
  function end(e) {
    e.preventDefault()
    setDrawing(false)
  }
  function clearCanvas() {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }

  function onPickUpload(e) {
    const f = e.target.files?.[0]
    if (!f || !f.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => setUploadPreview(String(reader.result || ''))
    reader.readAsDataURL(f)
  }

  function apply() {
    if (tab === 'draw') {
      const canvas = canvasRef.current
      if (!canvas) return
      onApply({ dataUrl: canvas.toDataURL('image/png'), mode: 'draw', saveAsDefault })
      onClose()
      return
    }
    if (tab === 'auto') {
      onApply({ mode: 'auto', signerName: autoName, signerRole: autoRole, saveAsDefault })
      onClose()
      return
    }
    if (tab === 'upload' && uploadPreview) {
      onApply({ dataUrl: uploadPreview, mode: 'upload', saveAsDefault })
      onClose()
      return
    }
    if (tab === 'default') {
      onApply({ mode: 'default', saveAsDefault })
      onClose()
    }
  }

  if (!open) return null

  return (
    <div className="modal-backdrop modal-backdrop--dark show" role="presentation">
      <div className="modal modal--wide" role="dialog" aria-modal="true">
        <div className="modal-head">
          <div className="modal-title">Signature</div>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Đóng">
            ×
          </button>
        </div>
        <div className="signature-tabs">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`signature-tab ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="modal-body">
          <div className={`tab-panel ${tab === 'default' ? 'active' : ''}`}>
            <div className="tab-title">Chữ ký mặc định đã lưu</div>
            <div className="default-preview-box" style={{ border: '2px dashed #dbe8de', borderRadius: 18, padding: 18, minHeight: 220 }}>
              <div style={{ display: 'grid', placeItems: 'center', minHeight: 180, color: '#8aa0b1' }}>
                {defaultSavedHint || 'Chưa có chữ ký mặc định được lưu.'}
              </div>
            </div>
          </div>
          <div className={`tab-panel ${tab === 'draw' ? 'active' : ''}`}>
            <div className="tab-title">Draw your signature in the box below:</div>
            <div className="draw-wrap">
              <canvas
                ref={canvasRef}
                width={960}
                height={340}
                style={{ display: 'block', width: '100%', height: 340, touchAction: 'none', background: '#fff' }}
                onMouseDown={start}
                onMouseMove={move}
                onMouseUp={end}
                onMouseLeave={end}
                onTouchStart={start}
                onTouchMove={move}
                onTouchEnd={end}
              />
              <div style={{ padding: '10px 14px', borderTop: '1px solid #eef2ef', display: 'flex', justifyContent: 'center' }}>
                <button type="button" className="btn btn-light btn-sm" onClick={clearCanvas}>
                  Clear
                </button>
              </div>
            </div>
          </div>
          <div className={`tab-panel ${tab === 'auto' ? 'active' : ''}`}>
            <div className="tab-title">Tạo chữ ký tự động từ tên người ký</div>
            <div className="field-grid" style={{ marginBottom: 12 }}>
              <div className="field">
                <label>Tên hiển thị</label>
                <input value={autoName} onChange={(e) => setAutoName(e.target.value)} />
              </div>
              <div className="field">
                <label>Chức vụ</label>
                <input value={autoRole} onChange={(e) => setAutoRole(e.target.value)} />
              </div>
            </div>
            <div className="auto-sign-box">{autoName}</div>
          </div>
          <div className={`tab-panel ${tab === 'upload' ? 'active' : ''}`}>
            <div className="tab-title">Tải ảnh chữ ký từ máy</div>
            <label className="upload-box" htmlFor="sig-upload-full">
              <strong>Chọn ảnh chữ ký</strong>
              <div className="sub">Hỗ trợ PNG / JPG nền trong suốt hoặc nền trắng.</div>
              <input id="sig-upload-full" type="file" accept="image/*" onChange={onPickUpload} />
            </label>
            <div className="upload-preview-box" style={{ border: '2px dashed #dbe8de', borderRadius: 18, padding: 18, minHeight: 160, marginTop: 14 }}>
              {uploadPreview ? (
                <img src={uploadPreview} alt="" style={{ maxWidth: '100%', maxHeight: 180 }} />
              ) : (
                <div className="upload-preview">Chưa có ảnh chữ ký.</div>
              )}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <label className="helper" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={saveAsDefault} onChange={(e) => setSaveAsDefault(e.target.checked)} />
            Lưu làm chữ ký mặc định
          </label>
          <div className="toolbar">
            <button type="button" className="btn btn-light" onClick={onClose}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary-solid" onClick={apply}>
              Sign and lock document
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
