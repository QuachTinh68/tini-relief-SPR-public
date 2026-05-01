import AppInput from '../../../common/AppInput'
import AppSelect from '../../../common/AppSelect'
import AdminModalFrame from '../../../common/AdminModalFrame'
import { AVAILABLE_OPTIONS, ROLE_OPTIONS, STATUS_OPTIONS, VERIFY_EDIT_OPTIONS } from '../../../../features/history/admin-users/utils/adminUsersUi'

function updateVolunteer(setForm, key, value) {
  setForm((prev) => ({ ...prev, volunteer: { ...(prev.volunteer || {}), [key]: value } }))
}

export default function AdminUserFormModal({ open, mode, form, errors, setForm, onClose, onSubmit, pending }) {
  const nextErrors = errors || {}
  const volunteerVisible = form.role === 'VOLUNTEER'
  return (
    <AdminModalFrame
      open={open}
      wide
      title={mode === 'create' ? 'Thêm tài khoản mới' : 'Sửa tài khoản'}
      subtitle={mode === 'create'
        ? 'Admin tạo tài khoản, gán vai trò ban đầu và gửi thông báo kích hoạt.'
        : 'Cập nhật thông tin cơ bản, role và trạng thái.'}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="aum-btn aum-btn-light" onClick={onClose}>Hủy</button>
          <button type="button" className="aum-btn" disabled={pending} onClick={onSubmit}>
            <i className="fa-solid fa-floppy-disk" /> {mode === 'create' ? 'Tạo tài khoản' : 'Lưu thay đổi'}
          </button>
        </>
      )}
    >
      <section className="aum-form-section">
        <div className="aum-form-section-title">Thông tin chung</div>
        <div className="aum-form-grid">
          <AppInput label="Họ và tên *" error={nextErrors.fullName} value={form.fullName} onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))} />
          <AppInput label="Email" error={nextErrors.email} value={form.email} onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))} />
          <AppInput label="Số điện thoại" error={nextErrors.phone} value={form.phone} onChange={(event) => setForm((prev) => ({ ...prev, phone: event.target.value }))} />
          <AppInput label="Ngày sinh" type="date" value={form.dob || ''} onChange={(event) => setForm((prev) => ({ ...prev, dob: event.target.value }))} />
          <AppInput className="full" label="Địa chỉ" value={form.addressText} onChange={(event) => setForm((prev) => ({ ...prev, addressText: event.target.value }))} />
          {mode === 'create' ? <AppInput label="Mật khẩu hệ thống tự tạo" value={form.systemPassword} readOnly onChange={(event) => setForm((prev) => ({ ...prev, systemPassword: event.target.value }))} /> : null}
        </div>
      </section>

      <section className="aum-form-section">
        <div className="aum-form-section-title">Phân quyền & trạng thái</div>
        <div className="aum-form-grid">
          <AppSelect label="Vai trò *" value={form.role} options={ROLE_OPTIONS.slice(1)} onChange={(event) => setForm((prev) => ({ ...prev, role: event.target.value }))} />
          <AppSelect label="Trạng thái *" value={form.status} options={STATUS_OPTIONS.slice(1)} onChange={(event) => setForm((prev) => ({ ...prev, status: event.target.value }))} />
        </div>
      </section>

      <section className={`aum-form-section aum-volunteer-section ${volunteerVisible ? 'show' : ''}`.trim()}>
        {volunteerVisible ? (
          <>
          <div className="aum-form-section-title">Hồ sơ tình nguyện viên</div>
          <div className="aum-notice">Hồ sơ Volunteer chỉ hiển thị khi chọn vai trò Tình nguyện viên.</div>
          <div className="aum-form-grid">
            <AppSelect label="Trạng thái xác minh" value={form.volunteer.verifiedStatus} options={VERIFY_EDIT_OPTIONS} onChange={(event) => updateVolunteer(setForm, 'verifiedStatus', event.target.value)} />
            <AppSelect label="Trạng thái sẵn sàng" value={form.volunteer.availableStatus} options={AVAILABLE_OPTIONS} onChange={(event) => updateVolunteer(setForm, 'availableStatus', event.target.value)} />
            <AppInput label="Số CCCD" error={nextErrors.cccdNumber} value={form.volunteer.cccdNumber} onChange={(event) => updateVolunteer(setForm, 'cccdNumber', event.target.value)} />
            <AppInput label="Số GPLX" value={form.volunteer.driverLicenseNo} onChange={(event) => updateVolunteer(setForm, 'driverLicenseNo', event.target.value)} />
            <AppInput label="Người liên hệ khẩn cấp" value={form.volunteer.emergencyName} onChange={(event) => updateVolunteer(setForm, 'emergencyName', event.target.value)} />
            <AppInput label="SĐT khẩn cấp" error={nextErrors.emergencyPhone} value={form.volunteer.emergencyPhone} onChange={(event) => updateVolunteer(setForm, 'emergencyPhone', event.target.value)} />
          </div>
          </>
        ) : null}
      </section>

      <section className="aum-form-section">
        <div className="aum-form-section-title">Cài đặt & ghi chú</div>
        <div className="aum-form-grid">
          <div className="aum-field full">
            <span>Cài đặt gửi thông báo</span>
            <div className="aum-toggle-list">
              <label className="aum-toggle-item">
                <strong>Gửi email/SMS kích hoạt</strong>
                <span className="aum-switch">
                  <input type="checkbox" checked={Boolean(form.sendActivation)} onChange={(event) => setForm((prev) => ({ ...prev, sendActivation: event.target.checked }))} />
                  <span className="aum-switch-slider" />
                </span>
              </label>
              <label className="aum-toggle-item">
                <strong>Yêu cầu đổi mật khẩu lần đầu</strong>
                <span className="aum-switch">
                  <input type="checkbox" checked={Boolean(form.forcePasswordChange)} onChange={(event) => setForm((prev) => ({ ...prev, forcePasswordChange: event.target.checked }))} />
                  <span className="aum-switch-slider" />
                </span>
              </label>
            </div>
          </div>
          <label className="aum-field full">
            <span>Ghi chú quản trị</span>
            <textarea value={form.notes || ''} onChange={(event) => setForm((prev) => ({ ...prev, notes: event.target.value }))} />
          </label>
        </div>
      </section>
    </AdminModalFrame>
  )
}
