import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { clearAuthSession, getAuthSession, onAuthSessionChange } from '../../features/auth/api/authStorage'
import { getDefaultAvatarForUser } from '../../features/common/utils/defaultAvatarForUser'
import { resolveApiMediaUrl } from '../../features/common/utils/resolveApiMediaUrl'

import '../../assets/styles/landing/Navbar.css'

function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return
  const offset = 100
  const top = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top, behavior: 'smooth' })
}

function FloatingNavbar({ brandLabel, brandLogoSrc }) {
  const [scrolled, setScrolled] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [authSession, setAuthSession] = useState(() => getAuthSession())
  const navRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const isLoggedIn = Boolean(authSession?.refreshToken)
  const userName = authSession?.user?.fullName || 'Người dùng'
  const avatarSrc = resolveApiMediaUrl(authSession?.user?.avatarUrl) || getDefaultAvatarForUser(authSession?.user)
  const rawRole = String(authSession?.user?.role || '').toUpperCase()
  const userRole = rawRole.startsWith('ROLE_') ? rawRole.slice(5) : rawRole
  const isAdmin = userRole === 'ADMIN'
  const isVolunteer = userRole === 'VOLUNTEER'

  const goToRoleProfile = useCallback(() => {
    if (userRole === 'VOLUNTEER') {
      navigate('/volunteer/profile')
      return
    }
    navigate('/profile')
  }, [navigate, userRole])

  const goToHome = useCallback(() => {
    setOpenDropdown(null)

    if (location.pathname === '/') {
      scrollToId('home')
      return
    }

    navigate('/')
  }, [location.pathname, navigate])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!navRef.current?.contains(event.target)) {
        setOpenDropdown(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => onAuthSessionChange(setAuthSession), [])

  const menu = useMemo(
    () => [
      {
        label: 'Trang chủ',
        onClick: goToHome,
      },
      {
        label: 'Chiến dịch',
        dropdown: [
          { label: 'Danh sách chiến dịch', onClick: () => navigate('/campaigns') },
      
          { label: 'Bản đồ chiến dịch', onClick: () => navigate('/campaign-map') },
        ],
      },
      {
        label: 'Tham gia',
        dropdown: [
          { label: 'Trở thành tình nguyện viên', onClick: () => navigate('/volunteer/register') },
          { label: 'Sự kiện', onClick: () => scrollToId('join') },
        ],
      },
      {
        label: 'Tin tức / Blog',
        onClick: () => scrollToId('blog'),
      },
      {
        label: 'Giới thiệu',
        dropdown: [
          { label: 'Về chúng tôi', onClick: () => scrollToId('about') },
          { label: 'Hỏi đáp', onClick: () => scrollToId('faq') },
          { label: 'Điều khoản / Chính sách', onClick: () => scrollToId('policies') },
        ],
      },
    ],
    [goToHome, navigate],
  )

  const onLogout = useCallback(() => {
    clearAuthSession()
    setOpenDropdown(null)
    navigate('/login')
  }, [navigate])

  const userActions = useMemo(
    () => [
      { label: 'Xem trang cá nhân', onClick: goToRoleProfile },
      { label: 'Ủng hộ của tôi', onClick: () => navigate('/my-donations') },
      { label: 'Lịch sử yêu cầu hỗ trợ', onClick: () => navigate('/relief-request/history') },
      { label: 'Đăng xuất', onClick: onLogout, tone: 'danger' },
    ],
    [goToRoleProfile, navigate, onLogout],
  )

  return (
    <div className={`nb-wrap ${scrolled ? 'scrolled' : ''}`}>
      <nav className="nb" ref={navRef}>
        <button className="nb-brand" type="button" onClick={goToHome}>
          <img className="nb-brand__logo" src={brandLogoSrc} alt={`${brandLabel} logo`} />
          <span className="nb-brand__label">{brandLabel}</span>
        </button>

        <ul className="nb-menu" aria-label="Primary">
          {menu.map((item) => (
            <li
              key={item.label}
              className={`nb-item ${item.dropdown ? 'has-dropdown' : ''} ${openDropdown === item.label ? 'is-open' : ''}`}
            >
              <button
                type="button"
                className="nb-link"
                onClick={() => {
                  if (item.dropdown) {
                    setOpenDropdown((current) => (current === item.label ? null : item.label))
                    return
                  }

                  setOpenDropdown(null)
                  item.onClick?.()
                }}
                aria-expanded={item.dropdown ? openDropdown === item.label : undefined}
                aria-haspopup={item.dropdown ? 'menu' : undefined}
              >
                <span>{item.label}</span>
                {item.dropdown ? (
                  <i className="fa-solid fa-angle-down nb-caret" aria-hidden="true" />
                ) : null}
              </button>

              {item.dropdown ? (
                <div className="nb-dropdown" role="menu" aria-label={item.label}>
                  {item.dropdown.map((sub) => (
                    <button
                      key={sub.label}
                      type="button"
                      className="nb-dropdown__item"
                      onClick={() => {
                        setOpenDropdown(null)
                        sub.onClick?.()
                      }}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>

        <div className="nb-cta">
          <button
            className="nb-cta__secondary"
            type="button"
            onClick={() => navigate('/relief-request/create?step=1')}
          >
            Gửi yêu cầu hỗ trợ
          </button>

          <button
            className="nb-cta__primary"
            type="button"
            onClick={() => scrollToId('campaigns')}
          >
            Ủng hộ ngay
          </button>

          <button
            type="button"
            className="nb-notify__btn"
            aria-label={isAdmin || isVolunteer ? 'Mở Dashboard' : 'Thông báo hệ thống'}
            onClick={() => {
              setOpenDropdown(null)
              if (isAdmin) navigate('/admin')
              if (isVolunteer) navigate('/volunteer/dashboard')
            }}
          >
            <i className={isAdmin || isVolunteer ? 'fa-solid fa-table-columns' : 'fa-solid fa-bell'} aria-hidden="true" />
          </button>

          {isLoggedIn ? (
            <div className={`nb-user ${openDropdown === 'user' ? 'is-open' : ''}`}>
              <button
                type="button"
                className="nb-user__trigger"
                onClick={() => setOpenDropdown((current) => (current === 'user' ? null : 'user'))}
                aria-expanded={openDropdown === 'user'}
                aria-haspopup="menu"
              >
                <img src={avatarSrc} alt={userName} className="nb-user__avatar" />
                <i className="fa-solid fa-angle-down nb-caret" aria-hidden="true" />
              </button>

              <div className="nb-user__dropdown" role="menu" aria-label="Tài khoản người dùng">
                {userActions.map((action) => (
                  <button
                    key={action.label}
                    type="button"
                    className={`nb-dropdown__item ${action.tone === 'danger' ? 'is-danger' : ''}`}
                    onClick={() => {
                      setOpenDropdown(null)
                      action.onClick?.()
                    }}
                  >
                    {action.label}
                  </button>
                ))}
              </div>
            </div>
          ) : (
              <Link className="nb-login-link" to="/login" onClick={() => setOpenDropdown(null)}>
                Đăng nhập
              </Link>
          )}
        </div>
      </nav>
    </div>
  )
}

FloatingNavbar.propTypes = {
  brandLabel: PropTypes.string.isRequired,
  brandLogoSrc: PropTypes.string.isRequired,
}

export default FloatingNavbar

