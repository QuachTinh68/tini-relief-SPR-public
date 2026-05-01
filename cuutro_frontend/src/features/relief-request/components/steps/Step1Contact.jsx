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
  const isIndividual = draft.senderType === 'individual'
  const submitterType = String(draft.requestSubmitterType || 'SELF').toUpperCase()
  const isRepresentative = isIndividual && submitterType !== 'SELF'
  const beneficiary = draft.beneficiary || {}
  const beneficiaryKind = String(beneficiary.kind || 'INDIVIDUAL').toUpperCase()

  const beneficiaryNameLabel = (() => {
    if (beneficiaryKind === 'HOUSEHOLD') return 'Chủ hộ'
    if (beneficiaryKind === 'GROUP') return 'Tên nhóm'
    if (beneficiaryKind === 'ORGANIZATION') return 'Tên tổ chức'
    return 'Họ tên'
  })()

  const beneficiaryNamePlaceholder = (() => {
    if (beneficiaryKind === 'HOUSEHOLD') return 'Ví dụ: Ông Trần Văn C (chủ hộ)'
    if (beneficiaryKind === 'GROUP') return 'Ví dụ: Nhóm thiện nguyện ABC'
    if (beneficiaryKind === 'ORGANIZATION') return 'Ví dụ: UBND xã..., Hội chữ thập đỏ...'
    return 'Ví dụ: Bà Nguyễn Thị B'
  })()

  const contactNameLabel = isIndividual ? 'Họ tên' : 'Người đại diện'
  const contactNamePlaceholder = isIndividual
    ? 'Ví dụ: Nguyễn Thị Thanh Hà'
    : 'Ví dụ: Công ty ABC (bà Nguyễn Thị Thanh Hà)'

  return (
    <>
      <div className="rr-section-title">
        <h2>
          <i className="fa-solid fa-id-card" /> Thông tin người gửi
        </h2>
      </div>

      <div className="rr-grid">
        <div className="rr-field">
          <label>Loại người gửi <span className="rr-required">*</span></label>
          <select value={draft.senderType} onChange={(e) => onChange('senderType', e.target.value)}>
            <option value="individual">Cá nhân</option>
            <option value="organization">Tổ chức</option>
          </select>
        </div>
        {!isIndividual ? (
          <div className="rr-field">
            <label>Vai trò</label>
            <input
              value={draft.contactRole || ''}
              onChange={(e) => onChange('contactRole', e.target.value)}
              placeholder="Ví dụ: Đại diện tổ chức, điều phối viên, trưởng nhóm..."
            />
          </div>
        ) : null}
        {isIndividual ? (
          <>
            <div className="rr-field">
              <label>Tạo yêu cầu cho</label>
              <select
                value={draft.requestSubmitterType || 'SELF'}
                onChange={(e) => onChange('requestSubmitterType', e.target.value)}
              >
                <option value="SELF">Chính tôi</option>
                <option value="REPRESENTATIVE">Đại diện cho người khác</option>
              </select>
            </div>
          </>
        ) : null}
        <div className="rr-field">
          <label className={errors.contactName ? 'rr-label-error' : ''}>
            {contactNameLabel} <span className="rr-required">*</span>
          </label>
          <input
            className={errors.contactName ? 'rr-input-error' : ''}
            value={draft.contactName}
            onChange={(e) => onChange('contactName', e.target.value)}
            placeholder={contactNamePlaceholder}
          />
          {errors.contactName ? <div className="rr-error-text">Vui lòng nhập {contactNameLabel.toLowerCase()}.</div> : null}
        </div>

        <div className="rr-field">
          <label>Địa chỉ liên hệ</label>
          <input value={draft.contactAddress} onChange={(e) => onChange('contactAddress', e.target.value)} placeholder="Số nhà, thôn/xóm, xã/phường..." />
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
        <div className="rr-field full">
          <label>Ghi chú liên hệ</label>
          <textarea value={draft.contactNote} onChange={(e) => onChange('contactNote', e.target.value)} placeholder="Khung giờ dễ liên hệ, đầu mối địa phương, số điện thoại phụ..." />
        </div>

        {isRepresentative ? (
          <>
            <div className="rr-section-title" style={{ gridColumn: '1 / -1', marginTop: 10 }}>
              <h2>
                <i className="fa-solid fa-hand-holding-heart" /> Thông tin người được hỗ trợ
              </h2>
            </div>

            <div className="rr-field">
              <label>Đối tượng <span className="rr-required">*</span></label>
              <select value={beneficiary.kind || 'INDIVIDUAL'} onChange={(e) => onChange('beneficiary.kind', e.target.value)}>
                <option value="INDIVIDUAL">Cá nhân</option>
                <option value="HOUSEHOLD">Hộ gia đình</option>
                <option value="GROUP">Nhóm</option>
                <option value="ORGANIZATION">Tổ chức</option>
              </select>
            </div>

            <div className="rr-field">
              <label className={errors.beneficiaryName ? 'rr-label-error' : ''}>
                {beneficiaryNameLabel} <span className="rr-required">*</span>
              </label>
              <input
                className={errors.beneficiaryName ? 'rr-input-error' : ''}
                value={beneficiary.name || ''}
                onChange={(e) => onChange('beneficiary.name', e.target.value)}
                placeholder={beneficiaryNamePlaceholder}
              />
              {errors.beneficiaryName ? <div className="rr-error-text">Vui lòng nhập tên người/nhóm được hỗ trợ.</div> : null}
            </div>

            <div className="rr-field">
              <label className={errors.beneficiaryPhone ? 'rr-label-error' : ''}>
                Số điện thoại <span className="rr-required">*</span>
              </label>
              <input
                className={errors.beneficiaryPhone ? 'rr-input-error' : ''}
                value={beneficiary.phone || ''}
                onChange={(e) => onChange('beneficiary.phone', e.target.value)}
                placeholder="09xxxxxxxx"
              />
              {errors.beneficiaryPhone ? <div className="rr-error-text">Vui lòng nhập số điện thoại người được hỗ trợ.</div> : null}
            </div>

            <div className="rr-field">
              <label>Số người ảnh hưởng</label>
              <input
                type="number"
                min={0}
                value={beneficiary.affectedPeople || ''}
                onChange={(e) => onChange('beneficiary.affectedPeople', e.target.value)}
                placeholder="Ví dụ: 5"
              />
            </div>

            <div className="rr-field">
              <label>Địa chỉ đối tượng</label>
              <input
                value={beneficiary.addressText || ''}
                onChange={(e) => onChange('beneficiary.addressText', e.target.value)}
                placeholder="Số nhà, thôn/xóm, xã/phường..."
              />
            </div>

            <div className="rr-field">
              <label>Mối quan hệ</label>
              <input
                value={beneficiary.relation || ''}
                onChange={(e) => onChange('beneficiary.relation', e.target.value)}
                placeholder="Ví dụ: người thân, trưởng thôn, đại diện nhóm..."
              />
            </div>

            <div className="rr-field full">
              <label>Ghi chú</label>
              <textarea
                value={beneficiary.note || ''}
                onChange={(e) => onChange('beneficiary.note', e.target.value)}
                placeholder="Thông tin bổ sung để admin xác minh nhanh hơn..."
              />
            </div>
          </>
        ) : null}
      </div>

      <div className="rr-actions">
        <button className="rr-btn rr-btn-light" type="button" onClick={onSaveDraft}>
          <i className="fa-regular fa-floppy-disk" /> Lưu nháp
        </button>
        <button className="rr-btn rr-btn-primary" type="button" onClick={onNext}>
          <i className="fa-solid fa-arrow-right" /> Tiếp tục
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

