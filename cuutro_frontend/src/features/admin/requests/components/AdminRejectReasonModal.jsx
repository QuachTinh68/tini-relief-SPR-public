import PropTypes from 'prop-types'

const QUICK_REASONS = [
  'Thông tin kêu gọi chưa rõ ràng, thiếu minh bạch.',
  'Minh chứng hình ảnh/văn bản không hợp lệ hoặc đã cũ.',
  'Khu vực này hiện đã nhận đủ hỗ trợ từ các đoàn khác.',
  'Mục tiêu hỗ trợ không khả thi so với tình hình thực tế.',
]

export default function AdminRejectReasonModal({
  open,
  requestCode,
  reason,
  error,
  submitting,
  onClose,
  onReasonChange,
  onAddQuickReason,
  onSubmit,
}) {
  if (!open) return null

  return (
    <div className="arr-reject-modal-overlay" onClick={onClose}>
      <div className="arr-reject-modal-box" onClick={(event) => event.stopPropagation()}>
        <div className="arr-reject-modal-header">
          <h3><i className="fa-solid fa-circle-exclamation" /> Từ chối yêu cầu</h3>
          <button type="button" className="close-btn" onClick={onClose}><i className="fa-solid fa-xmark" /></button>
        </div>

        <div className="arr-reject-modal-body">
          <p className="arr-reject-warning-text">
            <strong>Lưu ý:</strong> Lý do từ chối sẽ được lưu vào lịch sử và gửi thông báo đến người tạo yêu cầu mã <strong>{requestCode || '—'}</strong>.
          </p>

          <div className="arr-quick-reasons">
            {QUICK_REASONS.map((text) => (
              <button key={text} type="button" className="arr-tag-btn" onClick={() => onAddQuickReason(text)}>
                {text}
              </button>
            ))}
          </div>

          <div className="arr-form-group">
            <textarea
              value={reason}
              onChange={(event) => onReasonChange(event.target.value)}
              maxLength={500}
              className={error ? 'error' : ''}
              placeholder="Nhập chi tiết lý do từ chối... (bắt buộc)"
            />
            {error ? <div className="arr-error-msg">{error}</div> : null}
            <div className="arr-char-count">{reason.length}/500</div>
          </div>
        </div>

        <div className="arr-reject-modal-footer">
          <button className="btn btn-outline" type="button" onClick={onClose} disabled={submitting}>Hủy</button>
          <button className="btn btn-danger arr-danger-solid" type="button" onClick={onSubmit} disabled={submitting}>
            <i className={`fa-solid ${submitting ? 'fa-spinner fa-spin' : 'fa-paper-plane'}`} />
            {submitting ? 'Đang xử lý...' : 'Xác nhận từ chối'}
          </button>
        </div>
      </div>
    </div>
  )
}

AdminRejectReasonModal.propTypes = {
  open: PropTypes.bool.isRequired,
  requestCode: PropTypes.string,
  reason: PropTypes.string.isRequired,
  error: PropTypes.string,
  submitting: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onReasonChange: PropTypes.func.isRequired,
  onAddQuickReason: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
}

AdminRejectReasonModal.defaultProps = {
  requestCode: '',
  error: '',
}

