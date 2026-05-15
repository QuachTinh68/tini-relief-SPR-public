import AppInput from '../../common/AppInput'

export default function UserProfileEditForm({
  form,
  errors,
  saving,
  onChange,
  onSubmit,
  onCancel,
}) {
  return (
    <section className="up-card">
      <h2>Thông tin cá nhân chung</h2>
      <form onSubmit={onSubmit} className="up-form-grid">
        <AppInput
          label="Họ và tên *"
          name="fullName"
          value={form.fullName}
          onChange={onChange}
          error={errors.fullName}
        />
        <AppInput label="Email" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} />
        <AppInput label="Số điện thoại" name="phone" value={form.phone} onChange={onChange} error={errors.phone} />
        <AppInput label="Ngày sinh" name="dob" type="date" value={form.dob} onChange={onChange} />
        <AppInput label="Địa chỉ" name="address" value={form.address || ''} onChange={onChange} />
        <div className="up-form-actions">
          <button className="up-btn up-btn-secondary" type="button" onClick={onCancel}>Hủy</button>
          <button className="up-btn" type="submit" disabled={saving}>{saving ? 'Đang lưu...' : 'Lưu thay đổi'}</button>
        </div>
      </form>
    </section>
  )
}
