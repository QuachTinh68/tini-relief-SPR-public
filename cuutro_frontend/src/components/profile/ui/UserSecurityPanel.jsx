import AppInput from '../../common/AppInput'

export default function UserSecurityPanel({
  onRevoke,
  passwordForm,
  passwordError,
  passwordSuccess,
  passwordSubmitting,
  onPasswordChange,
  onPasswordSubmit,
}) {
  return (
    <>
      <section className="up-card">
        <h2>Bảo mật tài khoản</h2>
        <p className="up-sub">Đổi mật khẩu cần nhập mật khẩu hiện tại và xác nhận mật khẩu mới.</p>
        <form onSubmit={onPasswordSubmit} className="up-form-grid up-form-grid-single">
          <AppInput
            label="Mật khẩu hiện tại"
            name="currentPassword"
            type="password"
            placeholder="••••••••"
            value={passwordForm.currentPassword}
            onChange={onPasswordChange}
          />
          <AppInput
            label="Mật khẩu mới"
            name="newPassword"
            type="password"
            enablePasswordToggle
            value={passwordForm.newPassword}
            onChange={onPasswordChange}
          />
          <AppInput
            label="Nhập lại mật khẩu mới"
            name="confirmPassword"
            type="password"
            enablePasswordToggle
            value={passwordForm.confirmPassword}
            onChange={onPasswordChange}
          />
          <div className="up-form-actions">
            <button className="up-btn" type="submit" disabled={passwordSubmitting}>
              {passwordSubmitting ? 'Đang đổi...' : 'Đổi mật khẩu'}
            </button>
          </div>
        </form>
        {passwordError ? <div className="up-error">{passwordError}</div> : null}
        {passwordSuccess ? <div className="up-success">{passwordSuccess}</div> : null}
        <div className="up-actions">
          <button className="up-btn up-btn-secondary" type="button" onClick={onRevoke}>
            Đăng xuất thiết bị khác
          </button>
        </div>
      </section>
    </>
  )
}
