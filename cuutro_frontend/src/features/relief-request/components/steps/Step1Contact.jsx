import PropTypes from 'prop-types'

function Step1Contact({
  draft,
  onChange,
  errors,
  canSendOtp,
  otpState,
  onSendOtp,
  onVerifyOtp,
  onSaveDraft,
  onNext,
}) {
  return (
    <>
      <div className="rr-section-title">
        <h2>
          <i className="fa-solid fa-id-card" /> Thông tin người gửi
        </h2>
      </div>

      <div className="rr-grid">
        <div className="rr-field">
          <label>Loại người gửi</label>
          <select value={draft.senderType} onChange={(e) => onChange('senderType', e.target.value)}>
            <option value="individual">Cá nhân</option>
            <option value="organization">Tổ chức</option>
          </select>
        </div>
        <div className="rr-field">
          <label>Mức công khai</label>
          <select value={draft.displayLevel} onChange={(e) => onChange('displayLevel', e.target.value)}>
            <option value="public">Công khai yêu cầu</option>
            <option value="limited">Giới hạn thông tin nhạy cảm</option>
            <option value="private">Riêng tư, chỉ đội xử lý thấy</option>
          </select>
        </div>
        <div className="rr-field full">
          <label className={errors.contactName ? 'rr-label-error' : ''}>Họ tên / người đại diện <span className="rr-required">*</span></label>
          <input className={errors.contactName ? 'rr-input-error' : ''} value={draft.contactName} onChange={(e) => onChange('contactName', e.target.value)} placeholder="Ví dụ: Nguyễn Thị Thanh Hà" />
          {errors.contactName ? <div className="rr-error-text">Vui lòng nhập họ tên/người đại diện.</div> : null}
        </div>

        <div className={`rr-field full rr-phone ${errors.contactPhone ? 'rr-block-error' : ''}`}>
          <div className="rr-phone-head">
            <label className={errors.contactPhone ? 'rr-label-error' : ''}>Số điện thoại <span className="rr-required">*</span></label>
            {draft.otpVerified ? (
              <span className="rr-otp-verified">
                <i className="fa-solid fa-circle-check" /> Đã xác minh
              </span>
            ) : null}
          </div>
          <div className="rr-phone-row">
            <input className={errors.contactPhone ? 'rr-input-error' : ''} value={draft.contactPhone} onChange={(e) => onChange('contactPhone', e.target.value)} placeholder="09xxxxxxxx" />
            {!draft.otpVerified ? (
              <button className="rr-btn rr-btn-light" type="button" onClick={onSendOtp} disabled={!canSendOtp}>
                <i className="fa-solid fa-paper-plane" /> Gửi OTP
              </button>
            ) : null}
          </div>
          {errors.contactPhone ? (
            <div className="rr-error-text">
              {errors.contactPhoneFormat
                ? 'Số điện thoại không hợp lệ.'
                : 'Vui lòng nhập số điện thoại.'}
            </div>
          ) : null}
          {errors.otpVerified ? <div className="rr-error-text">Cần xác minh OTP trước khi tiếp tục.</div> : null}
          {!draft.otpVerified ? <div className="rr-help">Bắt buộc xác minh trước khi gửi chính thức.</div> : null}
          {otpState.showBox && !draft.otpVerified ? (
            <div className="rr-otp-box">
              <div className="rr-inline">
                <input value={otpState.code} onChange={(e) => onChange('otpCode', e.target.value)} placeholder="Nhập 6 số OTP" maxLength={6} />
                <button className="rr-btn rr-btn-primary" type="button" onClick={onVerifyOtp}>
                  <i className="fa-solid fa-circle-check" /> Xác minh
                </button>
              </div>
              <div className={`rr-otp-status ${otpState.error ? 'error' : ''}`}>{otpState.message}</div>
            </div>
          ) : null}
        </div>

        <div className="rr-field">
          <label>Địa chỉ liên hệ (tuỳ chọn)</label>
          <input value={draft.contactAddress} onChange={(e) => onChange('contactAddress', e.target.value)} placeholder="Số nhà, thôn/xóm, xã/phường..." />
        </div>
        <div className="rr-field full">
          <label>Ghi chú liên hệ</label>
          <textarea value={draft.contactNote} onChange={(e) => onChange('contactNote', e.target.value)} placeholder="Khung giờ dễ liên hệ, đầu mối địa phương, số điện thoại phụ..." />
        </div>
      </div>

      <div className="rr-actions">
        <button className="rr-btn rr-btn-light" type="button" onClick={onSaveDraft}>
          <i className="fa-regular fa-floppy-disk" /> Lưu nháp
        </button>
        <button className="rr-btn rr-btn-primary" type="button" onClick={onNext}>
          <i className="fa-solid fa-arrow-right" /> Tiếp tục: Tình huống
        </button>
      </div>
    </>
  )
}

Step1Contact.propTypes = {
  draft: PropTypes.object.isRequired,
  onChange: PropTypes.func.isRequired,
  errors: PropTypes.object.isRequired,
  canSendOtp: PropTypes.bool.isRequired,
  otpState: PropTypes.object.isRequired,
  onSendOtp: PropTypes.func.isRequired,
  onVerifyOtp: PropTypes.func.isRequired,
  onSaveDraft: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
}

export default Step1Contact

