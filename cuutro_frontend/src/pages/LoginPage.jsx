import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import brandLogo from '../assets/images/logos/logo_KL_tn.png'
import loginImg from '../assets/images/usefull/login.jpg'
import { login } from '../features/auth/api/authApi'
import { setAuthSession } from '../features/auth/api/authStorage'
import { resolveClientErrorMessage } from '../features/common/utils/apiError'

import '../assets/styles/auth/LoginPage.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')
  const successNotice = location.state?.notice || ''

  const canSubmit = useMemo(() => {
    return email.trim().length > 0 && password.trim().length > 0 && !submitting
  }, [email, password, submitting])

  async function onSubmit(e) {
    e.preventDefault()
    if (!canSubmit) return
    setApiError('')
    setSubmitting(true)

    try {
      const result = await login({
        email: email.trim(),
        password,
      })

      setAuthSession(result)
      navigate('/', { replace: true })
    } catch (error) {
      setApiError(resolveClientErrorMessage(error, 'Không thể đăng nhập. Vui lòng thử lại.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-page" style={{ backgroundImage: `url(${loginImg})` }}>
      <div className="glass-container">
        <div className="auth-logo" aria-hidden="true">
          <img src={brandLogo} alt="" />
        </div>

        <h1>Đăng nhập</h1>

        {successNotice ? <div className="auth-message auth-message--success">{successNotice}</div> : null}
        {apiError ? <div className="auth-message auth-message--error">{apiError}</div> : null}

        <form action="#" method="POST" onSubmit={onSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Nhập địa chỉ email"
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group form-group--password">
            <label htmlFor="password">Mật khẩu</label>

            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Nhập mật khẩu"
              required
              autoComplete="current-password"
              className="password-input"
            />

            <button
              className="password-toggle"
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              <i
                className={showPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}
                aria-hidden="true"
              />
            </button>

            <div className="password-links">
              <Link className="back-to-landing" to="/" aria-label="Quay lại landing page">
                Quay lại
              </Link>
              <Link className="forgot-password" to="/forgot-password">
                Quên mật khẩu?
              </Link>
            </div>
          </div>

          <button type="submit" className="btn-submit" disabled={!canSubmit}>
            {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
          </button>
        </form>

        <div className="register-link">
          Bạn chưa có tài khoản?{' '}
          <Link to="/register" className="auth-inline-link">
            Đăng ký ngay
          </Link>
        </div>

        <div className="terms-link">
          Bằng việc tiếp tục, bạn đồng ý với{' '}
          <button type="button" className="auth-inline-link">
            Điều khoản sử dụng
          </button>
        </div>
      </div>
    </div>
  )
}

