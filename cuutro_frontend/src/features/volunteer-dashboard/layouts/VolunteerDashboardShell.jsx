import PropTypes from 'prop-types'
import { useRef, useState } from 'react'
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

export default function VolunteerDashboardShell({ children, activeMenu }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const contentRef = useRef(null)
  const navigate = useNavigate()
  const authSession = getAuthSession()
  const vm = useVolunteerDashboardPage()
  const data = vm.dashboardQuery.data
  const brandLabel = import.meta.env.VITE_APP_NAME || 'TiNi Relief'
  const avatarSrc = resolveApiMediaUrl(authSession?.user?.avatarUrl) || getDefaultAvatarForUser(authSession?.user)

  const openNotifications = () => {
    navigate('/volunteer/dashboard')
    setTimeout(() => {
      contentRef.current?.querySelector('.vdb-notif')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 0)
  }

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
        roleLabel={`${data?.profile?.role || 'VOLUNTEER'} · ${data?.profile?.verifiedStatus || 'VERIFIED'}`}
        onOpenAssignedCampaigns={() => navigate('/volunteer/dashboard?tab=assigned-campaigns')}
        onOpenNotifications={openNotifications}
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
        <main className="vdb-content" ref={contentRef}>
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
