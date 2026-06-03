import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { clearAuthSession, getAuthSession, onAuthSessionChange } from '../../features/auth/api/authStorage'
import { getDefaultAvatarForUser } from '../../features/common/utils/defaultAvatarForUser'
import { resolveApiMediaUrl } from '../../features/common/utils/resolveApiMediaUrl'

import { AI_FAQ_PATH } from '../../features/ai-chat/constants/aiChatPaths'

import '../../assets/styles/landing/Navbar.css'

function scrollToId(id) {
  const el = document.getElementById(id)
  if (!el) return false
  const offset = 100
  const top = el.getBoundingClientRect().top + window.scrollY - offset
  window.scrollTo({ top, behavior: 'smooth' })
  return true
}

function FloatingNavbar({ brandLabel, brandLogoSrc }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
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

  const goToLandingSection = useCallback((sectionId) => {
    setOpenDropdown(null)

    if (location.pathname === '/') {
      scrollToId(sectionId)
      return
    }

    navigate(`/#${sectionId}`)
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

  useEffect(() => {
    setMobileOpen(false)
    setOpenDropdown(null)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [mobileOpen])

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false)
    setOpenDropdown(null)
  }, [])

  const runNavAction = useCallback((action) => {
    closeMobileMenu()
    action?.()
  }, [closeMobileMenu])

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
          { label: 'Sự kiện', onClick: () => goToLandingSection('join') },
        ],
      },
      {
        label: 'Tin tức / Blog',
        onClick: () => goToLandingSection('blog'),
      },
      {
        label: 'Giới thiệu',
        dropdown: [
          { label: 'Về chúng tôi', onClick: () => navigate('/about-us') },
          { label: 'Hỏi đáp cùng AI', onClick: () => navigate(AI_FAQ_PATH) },
          { label: 'Điều khoản / Chính sách', onClick: () => goToLandingSection('policies') },
        ],
      },
    ],
    [goToHome, goToLandingSection, navigate],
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
    <div className={`nb-wrap ${scrolled ? 'scrolled' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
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
            className="nb-cta__secondary nb-cta__secondary--desktop"
            type="button"
            onClick={() => navigate('/relief-request/create?step=1')}
          >
            Gửi yêu cầu hỗ trợ
          </button>

          <button
            className="nb-cta__primary nb-cta__primary--desktop"
            type="button"
            onClick={() => navigate('/campaigns')}
          >
            Ủng hộ ngay
          </button>

          <button
            className="nb-cta__primary nb-cta__primary--mobile"
            type="button"
            onClick={() => navigate('/campaigns')}
            aria-label="Ủng hộ ngay"
          >
            Ủng hộ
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
              <Link className="nb-login-link nb-login-link--desktop" to="/login" onClick={() => setOpenDropdown(null)}>
                Đăng nhập
              </Link>
          )}

          <button
            type="button"
            className="nb-mobile-toggle"
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileOpen}
            onClick={() => {
              setOpenDropdown(null)
              setMobileOpen((current) => !current)
            }}
          >
            <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'}`} aria-hidden="true" />
          </button>
        </div>
      </nav>

      {mobileOpen ? (
        <button
          type="button"
          className="nb-mobile-backdrop"
          aria-label="Đóng menu"
          onClick={closeMobileMenu}
        />
      ) : null}

      <div className={`nb-mobile-panel ${mobileOpen ? 'is-open' : ''}`} aria-hidden={!mobileOpen}>
        <div className="nb-mobile-panel__head">
          <span>Menu</span>
          <button type="button" className="nb-mobile-panel__close" onClick={closeMobileMenu} aria-label="Đóng menu">
            <i className="fa-solid fa-xmark" aria-hidden="true" />
          </button>
        </div>

        <div className="nb-mobile-panel__body">
          {menu.map((item) => (
            <div key={item.label} className="nb-mobile-group">
              {item.dropdown ? (
                <>
                  <div className="nb-mobile-group__title">{item.label}</div>
                  {item.dropdown.map((sub) => (
                    <button
                      key={sub.label}
                      type="button"
                      className="nb-mobile-link"
                      onClick={() => runNavAction(sub.onClick)}
                    >
                      {sub.label}
                    </button>
                  ))}
                </>
              ) : (
                <button
                  type="button"
                  className="nb-mobile-link nb-mobile-link--main"
                  onClick={() => runNavAction(item.onClick)}
                >
                  {item.label}
                </button>
              )}
            </div>
          ))}
        </div>

        <div className="nb-mobile-panel__actions">
          <button
            type="button"
            className="nb-cta__secondary"
            onClick={() => runNavAction(() => navigate('/relief-request/create?step=1'))}
          >
            Gửi yêu cầu hỗ trợ
          </button>
          <button
            type="button"
            className="nb-cta__primary"
            onClick={() => runNavAction(() => navigate('/campaigns'))}
          >
            Ủng hộ ngay
          </button>

          {!isLoggedIn ? (
            <Link className="nb-login-link" to="/login" onClick={closeMobileMenu}>
              Đăng nhập
            </Link>
          ) : null}

          {isLoggedIn ? (
            <div className="nb-mobile-user">
              <div className="nb-mobile-user__profile">
                <img src={avatarSrc} alt={userName} className="nb-user__avatar" />
                <strong>{userName}</strong>
              </div>
              {userActions.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  className={`nb-mobile-link ${action.tone === 'danger' ? 'is-danger' : ''}`}
                  onClick={() => runNavAction(action.onClick)}
                >
                  {action.label}
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  )
}

FloatingNavbar.propTypes = {
  brandLabel: PropTypes.string.isRequired,
  brandLogoSrc: PropTypes.string.isRequired,
}

export default FloatingNavbar

