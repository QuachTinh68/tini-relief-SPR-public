import { useState } from 'react'
import Footer from '../components/landing/Footer'
import AdminReminderList from '../components/history/ui/volunteer-dashboard/AdminReminderList'
import MobileBottomNav from '../components/history/ui/volunteer-dashboard/MobileBottomNav'
import NotificationPanel from '../components/history/ui/volunteer-dashboard/NotificationPanel'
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
import { useVolunteerDashboardPage } from '../features/volunteer-dashboard/hooks/useVolunteerDashboardPage'
import '../features/volunteer-dashboard/styles/volunteerDashboard.css'

export default function VolunteerDashboardPage() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [activeMenu, setActiveMenu] = useState('overview')
  const vm = useVolunteerDashboardPage()
  const data = vm.dashboardQuery.data
  const loading = vm.dashboardQuery.isLoading
  const error = vm.dashboardQuery.error?.message

  return (
    <div className="vdb-page">
      <div className={`vdb-shell ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <VolunteerSidebar
          collapsed={sidebarCollapsed}
          onToggle={() => setSidebarCollapsed((v) => !v)}
          activeKey={activeMenu}
          onSelect={setActiveMenu}
        />
        <main className="vdb-content">
          <VolunteerPageHeader
            fullName={data?.profile?.fullName}
            roleLabel={`${data?.profile?.role || 'VOLUNTEER'} · ${data?.profile?.verifiedStatus || 'VERIFIED'}`}
          />
          {activeMenu === 'assigned-campaigns' ? (
            <VolunteerAssignedCampaignsView />
          ) : (
            <>
              <VolunteerHeader filter={vm.taskFilter} onFilterChange={vm.setTaskFilter} />
              <NotificationPanel items={vm.notificationsQuery.data || []} onRead={vm.onReadNotification} />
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
      <Footer />
    </div>
  )
}

