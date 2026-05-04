import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import logo from '../assets/images/logos/logo.png'
import AdminReminderList from '../components/history/ui/volunteer-dashboard/AdminReminderList'
import MobileBottomNav from '../components/history/ui/volunteer-dashboard/MobileBottomNav'
import OperationStatusCard from '../components/history/ui/volunteer-dashboard/OperationStatusCard'
import RecentVerificationTable from '../components/history/ui/volunteer-dashboard/RecentVerificationTable'
import TodayTaskList from '../components/history/ui/volunteer-dashboard/TodayTaskList'
import VolunteerPageHeader from '../components/history/ui/volunteer-dashboard/VolunteerPageHeader'
import VolunteerHeader from '../components/history/ui/volunteer-dashboard/VolunteerHeader'
import VolunteerKpiGrid from '../components/history/ui/volunteer-dashboard/VolunteerKpiGrid'
import VolunteerSidebar from '../components/history/ui/volunteer-dashboard/VolunteerSidebar'
import VolunteerTaskMap from '../components/history/ui/volunteer-dashboard/VolunteerTaskMap'
import VolunteerTaskProgressChart from '../components/history/ui/volunteer-dashboard/VolunteerTaskProgressChart'
import VolunteerTaskTypeDonut from '../components/history/ui/volunteer-dashboard/VolunteerTaskTypeDonut'
import VolunteerAssignedCampaignsView from '../features/volunteer-assigned-campaigns/VolunteerAssignedCampaignsView'
import VolunteerVerificationRequestsView from '../features/volunteer-verification/VolunteerVerificationRequestsView'
import VolunteerCampaignCloseoutReportsView from '../features/volunteer-closeout-reports/VolunteerCampaignCloseoutReportsView'
import VolunteerMissionMapView from '../features/volunteer-dashboard/components/VolunteerMissionMapView'
import VolunteerScheduleView from '../features/volunteer-schedule/VolunteerScheduleView'
import { clearAuthSession, getAuthSession } from '../features/auth/api/authStorage'
import { getDefaultAvatarForUser } from '../features/common/utils/defaultAvatarForUser'
import { resolveApiMediaUrl } from '../features/common/utils/resolveApiMediaUrl'
import { useVolunteerDashboardPage } from '../features/volunteer-dashboard/hooks/useVolunteerDashboardPage'
import '../features/volunteer-dashboard/styles/volunteerDashboard.css'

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

export default function VolunteerDashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeMenu, setActiveMenu] = useState(searchParams.get('tab') || 'overview')
  const navigate = useNavigate()
  const authSession = getAuthSession()
  const vm = useVolunteerDashboardPage()
  const { setTaskFilter } = vm
  const data = vm.dashboardQuery.data
  const loading = vm.dashboardQuery.isLoading
  const error = vm.dashboardQuery.error?.message
  const brandLabel = import.meta.env.VITE_APP_NAME || 'TiNi Relief'
  const avatarSrc = resolveApiMediaUrl(authSession?.user?.avatarUrl) || getDefaultAvatarForUser(authSession?.user)

  useEffect(() => {
    const tab = searchParams.get('tab') || 'overview'
    if (tab === 'tasks') {
      setSearchParams({}, { replace: true })
      setActiveMenu('overview')
      return
    }
    setActiveMenu(tab)
  }, [searchParams, setSearchParams])

  useEffect(() => {
    const tab = searchParams.get('tab') || 'overview'
    const k = searchParams.get('kpiTask')
    if (tab !== 'overview' || !k) return
    const allowed = new Set(['OVERDUE', 'WAIT_ADMIN', 'DONE'])
    if (allowed.has(k)) setTaskFilter(k)
  }, [searchParams, setTaskFilter])

  const handleSidebarSelect = (menuKey) => {
    if (menuKey === 'home') {
      navigate('/')
      return
    }
    setActiveMenu(menuKey)
    if (menuKey === 'overview') {
      setSearchParams({}, { replace: true })
      return
    }
    if (menuKey === 'reports') {
      setSearchParams({ tab: 'reports' }, { replace: true })
      return
    }
    setSearchParams({ tab: menuKey }, { replace: true })
  }

  return (
    <div className="vdb-page">
      <VolunteerPageHeader
        brandLabel={brandLabel}
        brandLogoSrc={logo}
        avatarSrc={avatarSrc}
        fullName={data?.profile?.fullName}
        roleLabel={toVolunteerRoleLabelVi(data?.profile)}
        onOpenAssignedCampaigns={() => setActiveMenu('assigned-campaigns')}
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
          {activeMenu === 'assigned-campaigns' ? (
            <VolunteerAssignedCampaignsView />
          ) : activeMenu === 'verify' ? (
            <VolunteerVerificationRequestsView />
          ) : activeMenu === 'reports' ? (
            <VolunteerCampaignCloseoutReportsView
              selectedCampaignId={searchParams.get('closeoutCampaign') || ''}
              onSelectCampaign={(id) => setSearchParams({ tab: 'reports', closeoutCampaign: id }, { replace: true })}
              onBack={() => setSearchParams({ tab: 'reports' }, { replace: true })}
            />
          ) : activeMenu === 'map' ? (
            <VolunteerMissionMapView />
          ) : activeMenu === 'schedule' ? (
            <VolunteerScheduleView />
          ) : (
            <>
              <VolunteerHeader filter={vm.taskFilter} onFilterChange={vm.setTaskFilter} />
              {loading ? <div className="vdb-loading">Đang tải dữ liệu dashboard...</div> : null}
              {error ? <div className="vdb-error">{error}</div> : null}
              {!loading && !error ? (
                <>
                  <VolunteerKpiGrid kpis={data?.kpis} />
                  <section className="vdb-grid vdb-two">
                    <VolunteerTaskProgressChart charts={data?.charts} />
                    <VolunteerTaskTypeDonut charts={data?.charts} />
                  </section>
                  <section className="vdb-grid">
                    <VolunteerTaskMap pins={data?.mapPins || []} />
                  </section>
                  <section className="vdb-grid vdb-two">
                    <TodayTaskList tasks={vm.tasks} onTaskAction={vm.onTaskAction} loading={vm.actionLoading} />
                    <RecentVerificationTable rows={data?.recentVerifications || []} />
                  </section>
                  <section className="vdb-grid vdb-two">
                    <AdminReminderList reminders={data?.reminders || []} />
                    <OperationStatusCard operationStatus={data?.operationStatus} />
                  </section>
                </>
              ) : null}
            </>
          )}
        </main>
      </div>
      <MobileBottomNav />
    </div>
  )
}

