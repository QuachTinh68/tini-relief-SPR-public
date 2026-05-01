export default function VolunteerSuccessModal({
  open,
  bodyText,
  onCloseOverlay,
  onHome,
  onClose,
}) {
  return (
    <div
      className={`success-modal-overlay ${open ? 'open' : ''}`}
      onClick={onCloseOverlay}
      aria-hidden={!open}
    >
      <div className="success-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <div className="success-progress"><span /></div>
        <div className="success-modal-top">
          <div className="success-modal-icon"><i className="fa-solid fa-check" aria-hidden /></div>
          <h2 id="successTitle">Trân trọng cảm ơn tấm lòng của bạn! 💚</h2>
          <p id="successBody">{bodyText}</p>
        </div>
        <div className="success-modal-actions">
          <button type="button" className="btn success-btn-primary" onClick={onHome}>
            <i className="fa-solid fa-house" aria-hidden /> Về trang chủ
          </button>
          <button type="button" className="btn secondary success-btn-secondary" onClick={onClose}>
            <i className="fa-solid fa-eye" aria-hidden /> Xem lại hồ sơ
          </button>
        </div>
      </div>
    </div>
  )
}
