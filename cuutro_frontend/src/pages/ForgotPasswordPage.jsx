import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import brandLogo from '../assets/images/logos/logo_KL_tn.png'
import loginImg from '../assets/images/usefull/login.jpg'
import { forgotPassword, resetPassword } from '../features/auth/api/authApi'
import { resolveClientErrorMessage } from '../features/common/utils/apiError'

import '../assets/styles/auth/ForgotPasswordPage.css'

export default function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [step, setStep] = useState(1)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [apiError, setApiError] = useState('')
  const [apiSuccess, setApiSuccess] = useState('')

  const canSendCode = useMemo(
    () => email.trim().length > 0 && !submitting,
    [email, submitting],
  )

  const canReset = useMemo(
    () => code.trim().length === 6 && newPassword.trim().length > 0 && confirmPassword.trim().length > 0 && !submitting,
    [code, newPassword, confirmPassword, submitting],
  )

  async function onSendCode(e) {
    e.preventDefault()
    if (!canSendCode) return
    setApiError('')
    setApiSuccess('')
    setSubmitting(true)
    try {
      const result = await forgotPassword(email.trim())
      setApiSuccess(result.message || 'Mã xác thực đã được gửi về email.')
      setStep(2)
    } catch (error) {
      setApiError(resolveClientErrorMessage(error, 'Không thể gửi mã xác thực.'))
    } finally {
      setSubmitting(false)
    }
  }

  async function onResetPassword(e) {
    e.preventDefault()
    if (!canReset) return
    setApiError('')
    setApiSuccess('')

    if (newPassword.length < 6) {
      setApiError('Mật khẩu mới tối thiểu 6 ký tự.')
      return
    }
    if (newPassword !== confirmPassword) {
      setApiError('Mật khẩu nhập lại không khớp.')
      return
    }

    setSubmitting(true)
    try {
      const result = await resetPassword({
        email: email.trim(),
        code: code.trim(),
        newPassword,
      })
      navigate('/login', {
        replace: true,
        state: { notice: result.message || 'Đặt lại mật khẩu thành công. Vui lòng đăng nhập.' },
      })
    } catch (error) {
      setApiError(resolveClientErrorMessage(error, 'Không thể đặt lại mật khẩu.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fp-page" style={{ backgroundImage: `url(${loginImg})` }}>
      <div className="fp-glass">
        <div className="fp-logo" aria-hidden="true">
          <img src={brandLogo} alt="" />
        </div>
        <h1>Quên mật khẩu</h1>

        {apiSuccess ? <div className="fp-message fp-message--success">{apiSuccess}</div> : null}
        {apiError ? <div className="fp-message fp-message--error">{apiError}</div> : null}

        {step === 1 ? (
          <form className="fp-form" onSubmit={onSendCode}>
            <label htmlFor="fp-email">Email đăng ký</label>
            <input
              id="fp-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              autoComplete="email"
              required
            />
            <button type="submit" disabled={!canSendCode}>
              {submitting ? 'Đang gửi mã...' : 'Gửi mã xác thực'}
            </button>
          </form>
        ) : (
          <form className="fp-form" onSubmit={onResetPassword}>
            <label htmlFor="fp-code">Mã xác thực 6 số</label>
            <input
              id="fp-code"
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              inputMode="numeric"
              required
            />

            <label htmlFor="fp-new-password">Mật khẩu mới</label>
            <div className="fp-password-wrap">
              <input
                id="fp-new-password"
                type={showNewPassword ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nhập mật khẩu mới"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="fp-toggle"
                onClick={() => setShowNewPassword((v) => !v)}
                aria-label={showNewPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                <i className={showNewPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'} aria-hidden="true" />
              </button>
            </div>

            <label htmlFor="fp-confirm-password">Nhập lại mật khẩu mới</label>
            <div className="fp-password-wrap">
              <input
                id="fp-confirm-password"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="fp-toggle"
                onClick={() => setShowConfirmPassword((v) => !v)}
                aria-label={showConfirmPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
              >
                <i
                  className={showConfirmPassword ? 'fa-regular fa-eye-slash' : 'fa-regular fa-eye'}
                  aria-hidden="true"
                />
              </button>
            </div>

            <button type="submit" disabled={!canReset}>
              {submitting ? 'Đang đặt lại...' : 'Đặt lại mật khẩu'}
            </button>
          </form>
        )}

        <div className="fp-links">
          <Link to="/login">Quay lại đăng nhập</Link>
          {step === 2 ? (
            <button type="button" onClick={() => setStep(1)}>
              Gửi lại mã
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
