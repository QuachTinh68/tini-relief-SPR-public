import PropTypes from 'prop-types'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import logo from '../../../assets/images/logos/logo.png'
import VolunteerPageHeader from '../../../components/history/ui/volunteer-dashboard/VolunteerPageHeader'
import VolunteerSidebar from '../../../components/history/ui/volunteer-dashboard/VolunteerSidebar'
import MobileBottomNav from '../../../components/history/ui/volunteer-dashboard/MobileBottomNav'
import { clearAuthSession, getAuthSession } from '../../auth/api/authStorage'
import { getDefaultAvatarForUser } from '../../common/utils/defaultAvatarForUser'
import { resolveApiMediaUrl } from '../../common/utils/resolveApiMediaUrl'
import { useVolunteerDashboardPage } from '../hooks/useVolunteerDashboardPage'
import '../styles/volunteerDashboard.css'

function toVolunteerRoleLabelVi(profile) {
  const role = String(profile?.role || 'VOLUNTEER').toUpperCase()
  const verified = String(profile?.verifiedStatus || 'VERIFIED').toUpperCase()

  const roleMap = {
    VOLUNTEER: 'Tình nguyện viên',
    ADMIN: 'Quản trị viên',
    USER: 'Người dùng',
  }
  const verifiedMap = {
    VERIFIED: 'Đã xác minh',
    PENDING: 'Đang chờ',
    NEED_MORE_INFO: 'Cần bổ sung',
    REJECTED: 'Không đạt',
    UNVERIFIED: 'Chưa xác minh',
  }

  return `${roleMap[role] || role} · ${verifiedMap[verified] || verified}`
}

export default function VolunteerDashboardShell({ children, activeMenu }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const navigate = useNavigate()
  const authSession = getAuthSession()
  const vm = useVolunteerDashboardPage()
  const data = vm.dashboardQuery.data
  const brandLabel = import.meta.env.VITE_APP_NAME || 'TiNi Relief'
  const avatarSrc = resolveApiMediaUrl(authSession?.user?.avatarUrl) || getDefaultAvatarForUser(authSession?.user)

  const handleSidebarSelect = (menuKey) => {
    if (menuKey === 'home') {
      navigate('/')
      return
    }
    const url = menuKey === 'overview' ? '/volunteer/dashboard' : `/volunteer/dashboard?tab=${encodeURIComponent(menuKey)}`
    navigate(url)
  }

  return (
    <div className="vdb-page">
      <VolunteerPageHeader
        brandLabel={brandLabel}
        brandLogoSrc={logo}
        avatarSrc={avatarSrc}
        fullName={data?.profile?.fullName}
        roleLabel={toVolunteerRoleLabelVi(data?.profile)}
        onOpenAssignedCampaigns={() => navigate('/volunteer/dashboard?tab=assigned-campaigns')}
        notifications={vm.notificationsQuery.data || []}
        onNotificationRead={vm.onReadNotification}
        onOpenProfile={() => navigate('/volunteer/profile')}
        onLogout={() => { clearAuthSession(); navigate('/login') }}
      />
      <div className={`vdb-shell ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <VolunteerSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((v) => !v)}
          activeKey={activeMenu}
          onSelect={handleSidebarSelect}
        />
        <main className="vdb-content">
          {children}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  )
}

VolunteerDashboardShell.propTypes = {
  children: PropTypes.node,
  activeMenu: PropTypes.string,
}

VolunteerDashboardShell.defaultProps = {
  children: null,
  activeMenu: 'overview',
}
