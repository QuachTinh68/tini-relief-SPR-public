import { useEffect, useMemo, useRef, useState } from 'react'
import PropTypes from 'prop-types'

import NotificationPanel from './NotificationPanel'

function formatToday() {
  return new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function formatUnreadBadge(unread) {
  if (unread <= 0) return null
  return unread > 99 ? '99+' : String(unread)
}

export default function VolunteerPageHeader({
  brandLabel,
  brandLogoSrc,
  avatarSrc,
  fullName,
  roleLabel,
  onOpenAssignedCampaigns,
  notifications,
  onNotificationRead,
  onOpenProfile,
  onLogout,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [avatarFailed, setAvatarFailed] = useState(false)
  const menuRef = useRef(null)

  const notificationList = notifications || []
  const unreadCount = useMemo(
    () => notificationList.filter((n) => Boolean(n?.unread)).length,
    [notificationList],
  )
  const badgeText = formatUnreadBadge(unreadCount > 0 ? unreadCount : notificationList.length)

  useEffect(() => {
    const onMouseDown = (event) => {
      if (!menuRef.current?.contains(event.target)) {
        setMenuOpen(false)
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', onMouseDown)
    return () => document.removeEventListener('mousedown', onMouseDown)
  }, [])

  return (
    <header className="vdb-app-header">
      <div className="vdb-brand">
        <img className="vdb-brand-logo" src={brandLogoSrc} alt={`${brandLabel} logo`} />
        <div className="vdb-brand-name">{brandLabel}</div>
      </div>
      <div className="vdb-header-center">
        <div className="vdb-header-meta">{formatToday()}</div>
        <div className="vdb-header-greeting">Chào mừng quay trở lại, hôm nay hãy ưu tiên các nhiệm vụ khẩn và cập nhật báo cáo đúng hạn</div>
      </div>
      <div className="vdb-header-right" ref={menuRef}>
        <button type="button" className="vdb-icon-btn" onClick={onOpenAssignedCampaigns} title="Chiến dịch được giao">
          <i className="fa-solid fa-sack-dollar" />
        </button>
        <div className="vdb-notif-trigger-wrap">
          <button
            type="button"
            className="vdb-icon-btn"
            title="Thông báo"
            aria-label={unreadCount > 0 ? `Thông báo, ${unreadCount} chưa đọc` : 'Thông báo'}
            aria-expanded={notifOpen}
            aria-haspopup="true"
            onClick={() => {
              setNotifOpen((v) => !v)
              setMenuOpen(false)
            }}
          >
            <i className="fa-regular fa-bell" aria-hidden />
            {badgeText ? <span className="vdb-notif-badge">{badgeText}</span> : null}
          </button>
          {notifOpen ? (
            <div className="vdb-notif-dropdown" role="dialog" aria-label="Danh sách thông báo">
              {notificationList.length === 0 ? (
                <p className="vdb-notif-dropdown-empty">Chưa có thông báo.</p>
              ) : (
                <NotificationPanel items={notificationList} onRead={onNotificationRead} variant="dropdown" />
              )}
            </div>
          ) : null}
        </div>
        <button type="button" className="vdb-avatar-mini" onClick={() => { setMenuOpen((v) => !v); setNotifOpen(false) }}>
          {avatarSrc && !avatarFailed ? (
            <img className="vdb-avatar-img" src={avatarSrc} alt={fullName || 'Volunteer'} onError={() => setAvatarFailed(true)} />
          ) : (
            <span className="vdb-avatar-pic">{String(fullName || 'A').charAt(0).toUpperCase()}</span>
          )}
          <span className="vdb-avatar-who">
            <span className="vdb-avatar-name">{fullName || 'Volunteer'}</span>
            <span className="vdb-avatar-role">{roleLabel}</span>
          </span>
          <span className="vdb-avatar-caret">⌄</span>
        </button>
        {menuOpen ? (
          <div className="vdb-account-menu">
            <button type="button" onClick={() => { setMenuOpen(false); onOpenProfile() }}>
              <i className="fa-solid fa-id-card" />
              Xem hồ sơ
            </button>
            <button type="button" className="is-danger" onClick={() => { setMenuOpen(false); onLogout() }}>
              <i className="fa-solid fa-right-from-bracket" />
              Đăng xuất
            </button>
          </div>
        ) : null}
      </div>
    </header>
  )
}

VolunteerPageHeader.propTypes = {
  brandLabel: PropTypes.string,
  brandLogoSrc: PropTypes.string,
  avatarSrc: PropTypes.string,
  fullName: PropTypes.string,
  roleLabel: PropTypes.string,
  onOpenAssignedCampaigns: PropTypes.func,
  notifications: PropTypes.arrayOf(PropTypes.object),
  onNotificationRead: PropTypes.func,
  onOpenProfile: PropTypes.func,
  onLogout: PropTypes.func,
}

VolunteerPageHeader.defaultProps = {
  brandLabel: 'TiNi Relief',
  brandLogoSrc: '',
  avatarSrc: '',
  fullName: 'Nguyễn Minh An',
  roleLabel: 'VOLUNTEER · VERIFIED',
  onOpenAssignedCampaigns: () => {},
  notifications: [],
  onNotificationRead: () => {},
  onOpenProfile: () => {},
  onLogout: () => {},
}
