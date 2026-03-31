import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import brandLogo from '../assets/images/logos/logo_KL_tn.png'
import loginImg from '../assets/images/usefull/login.jpg'
import { register } from '../features/auth/api/authApi'
import { resolveClientErrorMessage } from '../features/common/utils/apiError'

import '../assets/styles/auth/RegisterPage.css'

export default function RegisterPage() {
  const navigate = useNavigate()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})

  function validateForm() {
    const errors = {}
    const trimmedFullName = fullName.trim()
    const trimmedEmail = email.trim()
    const trimmedPhone = phone.trim()

    if (!trimmedFullName) errors.fullName = 'Vui lòng nhập họ và tên.'
    if (!trimmedEmail) {
      errors.email = 'Vui lòng nhập email.'
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = 'Email không hợp lệ.'
    }

    if (!trimmedPhone) {
      errors.phone = 'Vui lòng nhập số điện thoại.'
    } else if (!/^0\d{9,10}$/.test(trimmedPhone)) {
      errors.phone = 'Số điện thoại không hợp lệ.'
    }

    if (!password.trim()) {
      errors.password = 'Vui lòng nhập mật khẩu.'
    } else if (password.length < 6) {
      errors.password = 'Mật khẩu tối thiểu 6 ký tự.'
    }

    if (!confirmPassword.trim()) {
      errors.confirmPassword = 'Vui lòng nhập lại mật khẩu.'
    } else if (confirmPassword !== password) {
      errors.confirmPassword = 'Mật khẩu nhập lại không khớp.'
    }

    return errors
  }

  const canSubmit = useMemo(() => {
    return (
      fullName.trim().length > 0 &&
      email.trim().length > 0 &&
      phone.trim().length > 0 &&
      password.trim().length > 0 &&
      confirmPassword.trim().length > 0 &&
      !submitting
    )
  }, [fullName, email, phone, password, confirmPassword, submitting])

  async function onSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setApiError('')
    const errors = validateForm()
    setFieldErrors(errors)
    if (Object.keys(errors).length > 0) return
    setSubmitting(true)

    try {
      await register({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      })

      navigate('/login', {
        replace: true,
        state: { notice: 'Đăng ký thành công. Vui lòng đăng nhập.' },
      })
    } catch (error) {
      const readable = resolveClientErrorMessage(error, 'Không thể đăng ký. Vui lòng thử lại.')
      setApiError(readable)
      const serverErrors = {}
      if (readable.includes('Email')) serverErrors.email = readable
      if (readable.includes('điện thoại')) serverErrors.phone = readable
      if (readable.includes('Mật khẩu')) serverErrors.password = readable
      setFieldErrors((current) => ({ ...current, ...serverErrors }))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="register-page" style={{ backgroundImage: `url(${loginImg})` }}>
      <div className="register-glass">
        <div className="register-logo" aria-hidden="true">
          <img src={brandLogo} alt="" />
        </div>

        <h1>Đăng ký tài khoản</h1>

        {apiError ? <div className="register-message register-message--error">{apiError}</div> : null}

        <form className="register-form" onSubmit={onSubmit}>
          <div className="register-group">
            <label htmlFor="fullName">Họ và tên</label>
            <input
              id="fullName"
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value)
                setFieldErrors((current) => ({ ...current, fullName: '' }))
              }}
              placeholder="Nguyễn Văn A"
              autoComplete="name"
              className={fieldErrors.fullName ? 'input-error' : ''}
              required
            />
            {fieldErrors.fullName ? <small className="register-field-error">{fieldErrors.fullName}</small> : null}
          </div>

          <div className="register-group">
            <label htmlFor="registerEmail">Email</label>
            <input
              id="registerEmail"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value)
                setFieldErrors((current) => ({ ...current, email: '' }))
              }}
              placeholder="name@example.com"
              autoComplete="email"
              className={fieldErrors.email ? 'input-error' : ''}
              required
            />
            {fieldErrors.email ? <small className="register-field-error">{fieldErrors.email}</small> : null}
          </div>

          <div className="register-group">
            <label htmlFor="phone">Số điện thoại</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => {
                setPhone(e.target.value)
                setFieldErrors((current) => ({ ...current, phone: '' }))
              }}
              placeholder="09xxxxxxxx"
              autoComplete="tel"
              className={fieldErrors.phone ? 'input-error' : ''}
              required
            />
            {fieldErrors.phone ? <small className="register-field-error">{fieldErrors.phone}</small> : null}
          </div>

          <div className="register-group register-group--password">
            <label htmlFor="registerPassword">Mật khẩu</label>
            <div className="register-password-wrap">
              <input
                id="registerPassword"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value)
                  setFieldErrors((current) => ({ ...current, password: '' }))
                }}
                placeholder="........"
                autoComplete="new-password"
                className={fieldErrors.password ? 'input-error' : ''}
                required
              />
              <button
                type="button"
                className="register-password-toggle"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                <i className={showPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'} aria-hidden="true" />
              </button>
            </div>
            {fieldErrors.password ? <small className="register-field-error">{fieldErrors.password}</small> : null}
          </div>

          <div className="register-group register-group--password">
            <label htmlFor="confirmPassword">Nhập lại mật khẩu</label>
            <div className="register-password-wrap">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  setFieldErrors((current) => ({ ...current, confirmPassword: '' }))
                }}
                placeholder="........"
                autoComplete="new-password"
                className={fieldErrors.confirmPassword ? 'input-error' : ''}
                required
              />
              <button
                type="button"
                className="register-password-toggle"
                onClick={() => setShowConfirmPassword((value) => !value)}
                aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                <i
                  className={showConfirmPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}
                  aria-hidden="true"
                />
              </button>
            </div>
            {fieldErrors.confirmPassword ? (
              <small className="register-field-error">{fieldErrors.confirmPassword}</small>
            ) : null}
          </div>

          <button type="submit" className="register-submit" disabled={!canSubmit}>
            {submitting ? 'Đang đăng ký...' : 'Đăng Ký Ngay'}
          </button>
        </form>

        <div className="register-switch">
          Bạn đã có tài khoản?{' '}
          <Link to="/login" className="register-switch__link">
            Đăng nhập ngay
          </Link>
        </div>

        <div className="register-legal">
          <a href="#">Trợ giúp</a>
          <span>•</span>
          <a href="#">Liên hệ</a>
          <span>•</span>
          <a href="#">Điều khoản</a>
        </div>
      </div>
    </div>
  )
}

