import PropTypes from 'prop-types'

function displayFileLabel(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  const normalized = raw.split('?')[0].split('#')[0]
  const parts = normalized.split('/')
  return parts[parts.length - 1] || raw
}

function beneficiaryKindLabel(code) {
  const v = String(code || '').toUpperCase()
  switch (v) {
    case 'SELF': return 'Chính tôi'
    case 'HOUSEHOLD': return 'Hộ gia đình'
    case 'GROUP': return 'Nhóm'
    case 'ORGANIZATION': return 'Tổ chức'
    case 'INDIVIDUAL':
    default: return 'Cá nhân'
  }
}

function Step5Review({ draft, submitState, onBack, onSubmit, onReset, onViewHistory }) {
  const imageLabels = (draft.evidence.imageNames || []).map(displayFileLabel)
  const docLabels = (draft.evidence.docNames || []).map(displayFileLabel)
  const isRepresentative =
    draft.senderType === 'individual'
    && String(draft.requestSubmitterType || 'SELF').toUpperCase() !== 'SELF'
  const beneficiary = draft.beneficiary || {}
  return (
    <>
      <div className="rr-section-title">
        <h2>Tóm tắt yêu cầu</h2>
      </div>

      <div className="rr-review-block">
        <h3>Liên hệ</h3>
        <div className="rr-review-line"><span>Loại người gửi</span><strong>{draft.senderType === 'organization' ? 'Tổ chức' : 'Cá nhân'}</strong></div>
        <div className="rr-review-line"><span>Người đại diện</span><strong>{draft.contactName || '—'}</strong></div>
        <div className="rr-review-line"><span>Số điện thoại</span><strong>{draft.contactPhone || '—'}</strong></div>
      </div>

      {isRepresentative ? (
        <div className="rr-review-block">
          <h3>Người được hỗ trợ</h3>
          <div className="rr-review-line"><span>Đối tượng</span><strong>{beneficiaryKindLabel(beneficiary.kind) || '—'}</strong></div>
          <div className="rr-review-line"><span>Tên</span><strong>{beneficiary.name || '—'}</strong></div>
          <div className="rr-review-line"><span>Số điện thoại</span><strong>{beneficiary.phone || '—'}</strong></div>
          <div className="rr-review-line"><span>Địa chỉ</span><strong>{beneficiary.addressText || '—'}</strong></div>
          <div className="rr-review-line"><span>Ghi chú</span><strong>{beneficiary.note || '—'}</strong></div>
        </div>
      ) : null}

      <div className="rr-review-block">
        <h3>Tình huống</h3>
        <div className="rr-review-line"><span>Tiêu đề</span><strong>{draft.title || '—'}</strong></div>
        <div className="rr-review-line"><span>Mức độ</span><strong>{draft.severity || '—'}</strong></div>
        <div className="rr-review-line"><span>Địa chỉ</span><strong>{draft.addressText || '—'}</strong></div>
        <div className="rr-review-line"><span>Tọa độ</span><strong>{draft.lat && draft.lng ? `${draft.lat}, ${draft.lng}` : '—'}</strong></div>
      </div>

      <div className="rr-review-block">
        <h3>Nhu cầu</h3>
        {draft.needs.length ? draft.needs.map((item, idx) => (
          <div key={`${item.name}-${idx}`} className="rr-review-line">
            <span>{item.kind} · {item.name}</span>
            <strong>{item.qty} {item.unit}</strong>
          </div>
        )) : (
          <div className="rr-notice"><i className="fa-solid fa-circle-info" /> <div>Chưa có hạng mục nhu cầu.</div></div>
        )}
      </div>

      <div className="rr-review-block">
        <h3>Minh chứng</h3>
        <div className="rr-review-line"><span>Ảnh</span><strong>{imageLabels.join(', ') || 'Không có'}</strong></div>
        <div className="rr-review-line"><span>Tài liệu</span><strong>{docLabels.join(', ') || 'Không có'}</strong></div>
        <div className="rr-review-line"><span>Ghi chú</span><strong>{draft.evidence.note || '—'}</strong></div>
      </div>

      <div className="rr-actions">
        <button className="rr-btn rr-btn-light" type="button" onClick={onBack}>
          <i className="fa-solid fa-arrow-left" /> Quay lại
        </button>
        <div className="rr-inline">
          <button className="rr-btn rr-btn-success" type="button" onClick={onSubmit} disabled={submitState.loading}>
            <i className="fa-solid fa-paper-plane" /> {submitState.loading ? 'Đang gửi...' : 'Gửi yêu cầu'}
          </button>
        </div>
      </div>

      {submitState.error ? <div className="rr-notice"><i className="fa-solid fa-triangle-exclamation" /><div>{submitState.error}</div></div> : null}

      {submitState.success ? (
        <div className="rr-success-modal-backdrop">
          <section className="rr-success rr-success-modal" role="dialog" aria-modal="true" aria-label="Gửi yêu cầu thành công">
            <div className="rr-success-icon">✓</div>
            <h2>Gửi yêu cầu thành công</h2>
            <p>Hệ thống đã ghi nhận và cấp mã theo dõi.</p>
            <div className="rr-success-code">{submitState.code}</div>
            <div className="rr-success-actions">
              <button className="rr-btn rr-btn-light" type="button" onClick={onViewHistory}>
                <i className="fa-solid fa-clock-rotate-left" /> Xem lịch sử yêu cầu
              </button>
              <button className="rr-btn rr-btn-primary" type="button" onClick={onReset}>
                <i className="fa-solid fa-rotate-left" /> Tạo yêu cầu mới
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </>
  )
}

Step5Review.propTypes = {
  draft: PropTypes.object.isRequired,
  submitState: PropTypes.object.isRequired,
  onBack: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
  onViewHistory: PropTypes.func.isRequired,
}

export default Step5Review

