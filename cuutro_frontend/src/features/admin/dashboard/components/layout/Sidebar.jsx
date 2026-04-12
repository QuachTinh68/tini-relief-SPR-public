import { useCallback } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

import { clearAuthSession } from '../../../../auth/api/authStorage'

const NAV = [
  { to: '/admin', tab: '', label: 'Tổng quan', icon: 'fa-solid fa-gauge-high fa-fw', mode: 'path' },
  { to: '/admin/requests', tab: 'requests', label: 'Yêu cầu cứu trợ', icon: 'fa-solid fa-hand-holding-heart fa-fw', mode: 'path' },
  { to: '/admin/campaigns', tab: 'campaigns', label: 'Chiến dịch', icon: 'fa-solid fa-rocket fa-fw', mode: 'path' },
  { to: '/admin?tab=coordination', tab: 'coordination', label: 'Điều phối & kho', icon: 'fa-solid fa-warehouse fa-fw', mode: 'tab' },
  { to: '/admin/donations', tab: 'donations', label: 'Đóng góp', icon: 'fa-solid fa-circle-dollar-to-slot fa-fw', mode: 'path' },
  { to: '/admin/users', tab: 'users', label: 'Người dùng', icon: 'fa-solid fa-user-group fa-fw', mode: 'path' },
  { to: '/admin?tab=reports', tab: 'reports', label: 'Báo cáo', icon: 'fa-solid fa-chart-line fa-fw', mode: 'tab' },
  { to: '/admin?tab=settings', tab: 'settings', label: 'Cài đặt', icon: 'fa-solid fa-gear fa-fw', mode: 'tab' },
]

export default function Sidebar({ collapsed, onToggle }) {
  const location = useLocation()
  const navigate = useNavigate()
  const currentTab = new URLSearchParams(location.search).get('tab') || ''
  const path = location.pathname || ''

  const handleLogout = useCallback(() => {
    clearAuthSession()
    navigate('/', { replace: true })
  }, [navigate])

  function isActive(item) {
    if (item.mode === 'path') {
      if (item.to === '/admin') return path === '/admin'
      return path === item.to || path.startsWith(`${item.to}/`)
    }
    return currentTab === item.tab && path === '/admin'
  }

  return (
    <aside className="ad-sidebar" id="ad-dashboard-sidebar">
      <div className="ad-menu-tools">
        <button
          type="button"
          className="ad-hamburger"
          onClick={onToggle}
          aria-label="Thu gọn/mở rộng menu"
          aria-expanded={!collapsed}
          aria-controls="ad-dashboard-sidebar"
        >
          <i className="fa-solid fa-bars" aria-hidden />
          {!collapsed ? <span className="ad-menu-text">Menu</span> : null}
        </button>
      </div>
      <ul className="ad-menu" aria-label="Menu quản trị">
        {NAV.map((item) => (
          <li key={item.label}>
            <Link
              to={item.to}
              className={isActive(item) ? 'active' : undefined}
            >
              <i className={item.icon} aria-hidden />
              {!collapsed ? <span className="ad-menu-text">{item.label}</span> : null}
            </Link>
          </li>
        ))}
        <li className="ad-logout-item">
          <button type="button" className="ad-logout-btn" onClick={handleLogout} aria-label="Đăng xuất và về trang chủ">
            <i className="fa-solid fa-right-from-bracket fa-fw" aria-hidden />
            {!collapsed ? <span className="ad-menu-text">Đăng xuất</span> : null}
          </button>
        </li>
      </ul>
    </aside>
  )
}

