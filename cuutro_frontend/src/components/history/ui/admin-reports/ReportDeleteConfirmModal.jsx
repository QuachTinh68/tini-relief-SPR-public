export default function ReportDeleteConfirmModal({ open, busy, reportTitle, onClose, onConfirm }) {
  if (!open) return null

  return (
    <div className="acr-modalbg" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className="acr-modal" onMouseDown={(e) => e.stopPropagation()}>
        <h3>Xóa báo cáo?</h3>
        <p className="acr-muted">
          Báo cáo sẽ bị xóa khỏi danh sách quản trị.
          {reportTitle ? ` (${reportTitle})` : ''}
        </p>

        <div className="acr-foot">
          <button type="button" className="acr-btn light" disabled={busy} onClick={onClose}>
            Hủy
          </button>
          <button type="button" className="acr-btn red" disabled={busy} onClick={onConfirm}>
            Xóa
          </button>
        </div>
      </div>
    </div>
  )
}

