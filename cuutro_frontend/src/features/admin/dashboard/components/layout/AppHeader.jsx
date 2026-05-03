import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import logo from '../../../../../assets/images/logos/logo.png'
import defaultAdminAvatar from '../../../../../assets/images/avatars/avt_admin.jpg'
import { clearAuthSession, getAuthSession, onAuthSessionChange } from '../../../../auth/api/authStorage'
import { resolveApiMediaUrl } from '../../../../common/utils/resolveApiMediaUrl'

function formatHeaderMeta(now) {
  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(now)
  const day = String(now.getDate()).padStart(2, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const year = now.getFullYear()
  const hh = String(now.getHours()).padStart(2, '0')
  const mm = String(now.getMinutes()).padStart(2, '0')
  return `${weekday}, ${day}/${month}/${year} ${hh}:${mm}`
}

export default function AppHeader() {
  const [authSession, setAuthSession] = useState(() => getAuthSession())
  const [now, setNow] = useState(() => new Date())
  const navigate = useNavigate()
  const [openAdminMenu, setOpenAdminMenu] = useState(false)
  const adminMenuRef = useRef(null)

  useEffect(() => onAuthSessionChange(setAuthSession), [])
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  useEffect(() => {
    const onDocMouseDown = (e) => {
      if (!adminMenuRef.current?.contains(e.target)) setOpenAdminMenu(false)
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [])

  const profile = useMemo(() => {
    const user = authSession?.user || {}
    const name = user?.fullName?.trim() || 'Admin'
    const role = String(user?.role || 'ADMIN').toUpperCase()
    const avatarUrl = resolveApiMediaUrl(user?.avatarUrl) || defaultAdminAvatar
    return { name, role, avatarUrl }
  }, [authSession])

  return (
    <header className="ad-header">
      <div className="ad-brand">
        <img src={logo} alt="TiNi Relief" />
        <div className="ad-brand-name">TiNi Relief</div>
      </div>
      <div className="ad-header-center">
        <div className="ad-header-meta">{formatHeaderMeta(now)}</div>
        <div className="ad-header-greeting">Chào mừng quay trở lại, hãy tiếp tục điều phối cứu trợ hôm nay</div>
      </div>
      <div className="ad-header-right">
        <button type="button" className="ad-icon-btn" aria-label="Thông báo">
          <i className="fa-solid fa-bell" aria-hidden />
        </button>
        <button type="button" className="ad-icon-btn" aria-label="Cài đặt">
          <i className="fa-solid fa-gear" aria-hidden />
        </button>
        <div className={`ad-admin-menu ${openAdminMenu ? 'open' : ''}`} ref={adminMenuRef}>
          <button
            type="button"
            className="ad-admin-mini"
            aria-label="Tài khoản admin"
            aria-expanded={openAdminMenu}
            aria-haspopup="menu"
            onClick={() => setOpenAdminMenu((v) => !v)}
          >
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              className="ad-admin-avatar"
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = defaultAdminAvatar
              }}
            />
            <span className="ad-admin-who">
              <strong className="ad-admin-name">{profile.name}</strong>
              <small className="ad-admin-role">{profile.role}</small>
            </span>
            <i className="fa-solid fa-chevron-down" aria-hidden />
          </button>

          {openAdminMenu ? (
            <div className="ad-admin-dropdown" role="menu" aria-label="Tài khoản admin">
              <button type="button" className="ad-admin-item" onClick={() => navigate('/', { replace: false })} role="menuitem">
                <i className="fa-solid fa-house" aria-hidden />
                Về trang chủ
              </button>
              <button
                type="button"
                className="ad-admin-item danger"
                onClick={() => {
                  clearAuthSession()
                  navigate('/', { replace: true })
                }}
                role="menuitem"
              >
                <i className="fa-solid fa-right-from-bracket" aria-hidden />
                Đăng xuất
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  )
}

