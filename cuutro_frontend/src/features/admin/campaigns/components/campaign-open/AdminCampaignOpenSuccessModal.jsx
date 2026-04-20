export default function AdminCampaignOpenSuccessModal({
  open,
  campaignName,
  requestCode,
  sendMailAfterOpen,
  onToggleSendMail,
  onClose,
  onContinue,
}) {
  if (!open) return null

  return (
    <div className="modal-backdrop show" role="presentation">
      <div className="success-modal" role="dialog" aria-modal="true" aria-labelledby="campaign-open-success-title">
        <div className="success-hero">
          <div className="success-icon">✓</div>
        </div>
        <h3 id="campaign-open-success-title" className="success-title">
          Mở chiến dịch thành công!
        </h3>
        <p className="success-meta">
          Chiến dịch {campaignName || '—'}
          {requestCode ? ` (${requestCode})` : ''} đã được lưu vào hệ thống.
        </p>
        <div className="success-divider" />
        <div className="success-option">
          <div>Gửi email thông báo mở chiến dịch ngay.</div>
          <button
            type="button"
            className={`success-toggle ${sendMailAfterOpen ? 'is-on' : ''}`}
            aria-pressed={sendMailAfterOpen ? 'true' : 'false'}
            onClick={onToggleSendMail}
          >
            <span className="success-toggle-knob" />
          </button>
        </div>
        <div className="success-actions">
          <button type="button" className="btn btn-light" onClick={onClose}>
            Đóng
          </button>
          <button type="button" className="btn btn-primary-solid" onClick={onContinue}>
            Tiếp tục
          </button>
        </div>
      </div>
    </div>
  )
}
