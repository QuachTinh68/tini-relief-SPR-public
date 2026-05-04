import AdminModalFrame from '../../../common/AdminModalFrame'
import { AVAILABLE_OPTIONS, VERIFY_EDIT_OPTIONS, skillCodeText } from '../../../../features/history/admin-users/utils/adminUsersUi'

function text(value, fallback = 'Chưa cập nhật') {
  const v = String(value || '').trim()
  return v || fallback
}

function maskMiddle(value, start = 3, end = 3) {
  const raw = String(value || '').trim()
  if (!raw) return 'Chưa cập nhật'
  if (raw.length <= start + end) return raw
  return `${raw.slice(0, start)}******${raw.slice(-end)}`
}

export default function AdminUserVerifyModal({ open, state, detail, loading, issues = [], setState, error, onClose, onSubmit, pending }) {
  const profile = detail?.volunteerProfile
  const hasIssues = issues.length > 0

  return (
    <AdminModalFrame
      open={open}
      title="Xác minh hồ sơ Volunteer"
      subtitle="Admin kiểm tra giấy tờ, kỹ năng, khu vực hoạt động và quyết định trạng thái xác minh. Ghi chú là bắt buộc để minh bạch."
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="aum-btn aum-btn-light" onClick={onClose}>Hủy</button>
          <button type="button" className="aum-btn" disabled={pending || loading} onClick={onSubmit}>
            <i className="fa-solid fa-check" /> Lưu kết quả
          </button>
        </>
      )}
    >
      {loading ? <div className="aum-notice">Đang tải hồ sơ tình nguyện viên...</div> : null}

      {!loading ? (
        <div className="aum-section-card" style={{ marginBottom: 12 }}>
          <h3>{text(detail?.fullName, 'Tình nguyện viên')}</h3>
          <div className="aum-sub" style={{ marginBottom: 10 }}>
            CCCD: {maskMiddle(profile?.cccdNumber)} · GPLX: {maskMiddle(profile?.driverLicenseNo)}
          </div>
          <div className="aum-summary-line">
            <span>Kỹ năng</span>
            <strong>{text((profile?.skillsCodes || []).map((code) => skillCodeText(code)).join(', '))}</strong>
          </div>
          <div className="aum-summary-line"><span>Khu vực hoạt động</span><strong>{text((profile?.areaCodes || []).join(', '))}</strong></div>
          <div className="aum-summary-line"><span>Tệp minh chứng</span><strong>{Array.isArray(detail?.files) ? `${detail.files.length} tệp` : '0 tệp'}</strong></div>
        </div>
      ) : null}

      {hasIssues ? (
        <div className="aum-notice aum-notice-red" style={{ marginBottom: 12 }}>
          Hồ sơ chưa đầy đủ, vui lòng bổ sung trước khi lưu kết quả xác minh:
          <ul style={{ marginTop: 8, marginBottom: 0 }}>
            {issues.map((issue) => <li key={issue}>{issue}</li>)}
          </ul>
        </div>
      ) : null}

      <div className="aum-form-grid">
        <label className="aum-field">
          <span>Kết quả xác minh</span>
          <select value={state.verifiedStatus} onChange={(event) => setState((prev) => ({ ...prev, verifiedStatus: event.target.value }))}>
            {VERIFY_EDIT_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label className="aum-field">
          <span>Trạng thái khả dụng</span>
          <select value={state.availableStatus} onChange={(event) => setState((prev) => ({ ...prev, availableStatus: event.target.value }))}>
            {AVAILABLE_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
          </select>
        </label>
        <label className="aum-field full">
          <span>Ghi chú xét duyệt</span>
          <textarea placeholder="Bắt buộc nhập lý do, hướng xử lý hoặc yêu cầu bổ sung..." value={state.note} onChange={(event) => setState((prev) => ({ ...prev, note: event.target.value }))} />
          {error ? <small className="aum-field-error">{error}</small> : null}
        </label>
      </div>
    </AdminModalFrame>
  )
}
