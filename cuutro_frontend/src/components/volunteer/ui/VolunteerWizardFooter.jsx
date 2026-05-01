export default function VolunteerWizardFooter({
  step,
  maxStep,
  onBack,
  onDraft,
  onNext,
  onSubmit,
  submitting,
}) {
  return (
    <div className="form-footer">
      <button
        type="button"
        className="btn secondary"
        onClick={onBack}
        disabled={submitting}
      >
        <i className="fa-solid fa-arrow-left" aria-hidden /> Quay lại
      </button>
      <div className="footer-actions">
        <button type="button" className="btn secondary" onClick={onDraft}>
          <i className="fa-solid fa-floppy-disk" aria-hidden /> Lưu nháp
        </button>
        {step < maxStep ? (
          <button type="button" className="btn" onClick={onNext}>
            Tiếp tục <i className="fa-solid fa-arrow-right" aria-hidden />
          </button>
        ) : (
          <button type="button" className="btn" onClick={onSubmit} disabled={submitting}>
            <i className="fa-solid fa-paper-plane" aria-hidden />{' '}
            {submitting ? 'Đang gửi…' : 'Gửi đăng ký'}
          </button>
        )}
      </div>
    </div>
  )
}
