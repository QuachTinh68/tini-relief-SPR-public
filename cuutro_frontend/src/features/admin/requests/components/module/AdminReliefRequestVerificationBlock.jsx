import PropTypes from 'prop-types'

function volunteerOptionLabel(v) {
  const bits = [v.fullName || '—']
  if (v.phone) bits.push(v.phone)
  else if (v.email) bits.push(v.email)
  return bits.join(' · ')
}

export default function AdminReliefRequestVerificationBlock({
  verification,
  volunteerOptions = [],
  volunteersLoadState = 'success',
  onVerificationChange,
  onSaveVerification,
  onMarkVerifying,
  onMarkVerified,
}) {
  const assigned = String(verification.assignedUserId || '').trim()
  const hasAssignedInList =
    !assigned || volunteerOptions.some((o) => String(o.id) === assigned)

  return (
    <div className="arm-review-block arm-verification-block">
      <h3>Kết quả xác minh</h3>
      <div className="arm-grid-3 arm-verification-fields">
        <div className="arm-field">
          <label htmlFor="arm-vol">Tình nguyện viên phụ trách</label>
          <select
            id="arm-vol"
            value={assigned}
            onChange={(e) => onVerificationChange({ assignedUserId: e.target.value })}
            disabled={volunteersLoadState === 'pending'}
          >
            <option value="">— Chọn tình nguyện viên —</option>
            {!hasAssignedInList && assigned ? (
              <option value={assigned}>Đã gán (không còn trong danh sách): {assigned}</option>
            ) : null}
            {volunteerOptions.map((v) => (
              <option key={v.id} value={v.id}>
                {volunteerOptionLabel(v)}
              </option>
            ))}
          </select>
          {volunteersLoadState === 'pending' ? (
            <div className="arm-small-note" style={{ marginTop: 6 }}>
              Đang tải danh sách tình nguyện viên…
            </div>
          ) : null}
          {volunteersLoadState === 'error' ? (
            <div className="arm-small-note" style={{ marginTop: 6, color: '#b45309' }}>
              Không tải được danh sách tình nguyện viên. Vẫn có thể giữ người đã gán nếu có.
            </div>
          ) : null}
        </div>
        <div className="arm-field">
          <label htmlFor="arm-auth">Đầu mối địa phương</label>
          <input
            id="arm-auth"
            value={verification.authorityContact}
            onChange={(e) => onVerificationChange({ authorityContact: e.target.value })}
            placeholder="Ông/Bà..., số điện thoại"
          />
        </div>
        <div className="arm-field">
          <label htmlFor="arm-vs">Trạng thái xác minh</label>
          <select
            id="arm-vs"
            value={verification.verifyStatus}
            onChange={(e) => onVerificationChange({ verifyStatus: e.target.value })}
          >
            <option value="NOT_STARTED">Chưa bắt đầu</option>
            <option value="IN_FIELD">Đang đi hiện trường</option>
            <option value="WAITING_MORE_INFO">Chờ bổ sung</option>
            <option value="VERIFIED">Đã xác minh</option>
            <option value="REJECTED">Không đạt</option>
          </select>
        </div>
      </div>
      <div className="arm-field">
        <label htmlFor="arm-vn">Ghi chú xác minh</label>
        <textarea
          id="arm-vn"
          value={verification.verifyNote}
          onChange={(e) => onVerificationChange({ verifyNote: e.target.value })}
          placeholder="Mô tả mức độ thiệt hại, số hộ, nguồn xác minh, kiến nghị hỗ trợ..."
        />
      </div>
      <div className="arm-action-group arm-verification-actions">
        <button type="button" className="btn btn-light" onClick={onSaveVerification}>
          Lưu xác minh
        </button>
        <button type="button" className="btn btn-light" onClick={onMarkVerifying}>
          Đặt đang xác minh
        </button>
        <button type="button" className="btn btn-light" onClick={onMarkVerified}>
          Đánh dấu đã xác minh
        </button>
      </div>
    </div>
  )
}

AdminReliefRequestVerificationBlock.propTypes = {
  verification: PropTypes.shape({
    assignedUserId: PropTypes.string,
    authorityContact: PropTypes.string,
    verifyStatus: PropTypes.string,
    verifyNote: PropTypes.string,
  }).isRequired,
  volunteerOptions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      fullName: PropTypes.string,
      phone: PropTypes.string,
      email: PropTypes.string,
    }),
  ),
  volunteersLoadState: PropTypes.oneOf(['pending', 'error', 'success']),
  onVerificationChange: PropTypes.func.isRequired,
  onSaveVerification: PropTypes.func.isRequired,
  onMarkVerifying: PropTypes.func.isRequired,
  onMarkVerified: PropTypes.func.isRequired,
}
