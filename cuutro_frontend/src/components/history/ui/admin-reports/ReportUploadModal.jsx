import { useEffect, useState } from 'react'

export default function ReportUploadModal({ open, busy, onClose, onSubmit }) {
  const [file, setFile] = useState(null)
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!open) return
    setFile(null)
    setNote('')
  }, [open])

  if (!open) return null

  return (
    <div className="acr-modalbg" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className="acr-modal" onMouseDown={(e) => e.stopPropagation()}>
        <h3>Upload phiên bản PDF mới</h3>
        <p className="acr-muted">Tệp PDF sẽ được lưu vào attachment và tăng version của báo cáo.</p>

        <div className="acr-field">
          <label>File PDF</label>
          <input
            className="acr-input"
            type="file"
            accept="application/pdf"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          />
        </div>

        <div className="acr-field">
          <label>Ghi chú</label>
          <textarea className="acr-textarea" value={note} placeholder="Nhập ghi chú..." onChange={(e) => setNote(e.target.value)} />
        </div>

        <div className="acr-foot">
          <button type="button" className="acr-btn light" disabled={busy} onClick={onClose}>
            Hủy
          </button>
          <button
            type="button"
            className="acr-btn primary"
            disabled={busy || !file}
            onClick={() => onSubmit?.({ file, note: note.trim() })}
          >
            Upload
          </button>
        </div>
      </div>
    </div>
  )
}

