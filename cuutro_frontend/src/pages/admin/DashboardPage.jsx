import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router-dom'

import { getAdminKpiLink } from '../../features/admin/dashboard/constants/adminKpiLinks'

import CampaignStatusSection from '../../features/admin/dashboard/components/sections/CampaignStatusSection'
import ContributionStructureSection from '../../features/admin/dashboard/components/sections/ContributionStructureSection'
import KpiOverviewSection from '../../features/admin/dashboard/components/sections/KpiOverviewSection'
import QuarterCampaignSection from '../../features/admin/dashboard/components/sections/QuarterCampaignSection'
import ReliefMapSection from '../../features/admin/dashboard/components/sections/ReliefMapSection'
import SupportTimelineSection from '../../features/admin/dashboard/components/sections/SupportTimelineSection'
import TopDonorsSection from '../../features/admin/dashboard/components/sections/TopDonorsSection'
import { fetchAdminDashboardOverview, fetchAdminMapItems } from '../../features/admin/api/adminDashboardApi'
import { queryKeys } from '../../features/common/queryKeys'
import CampaignsListPage from './campaigns/CampaignsListPage'
import DonationsListPage from './donations/DonationsListPage'
import AdminReliefRequestsPage from './requests/AdminReliefRequestsPage'
import UsersListPage from './users/UsersListPage'
import '../../features/admin/dashboard/styles/adminDashboard.css'

function formatVndExact(value) {
  const n = Number(value || 0)
  return `${new Intl.NumberFormat('vi-VN').format(Number.isFinite(n) ? Math.round(n) : 0)} VNĐ`
}

export default function DashboardPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const currentTab = new URLSearchParams(location.search).get('tab') || ''
  const [timelineGranularity, setTimelineGranularity] = useState('month')

  const {
    data: overview,
    isPending: loading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.admin.dashboardOverview(timelineGranularity),
    queryFn: () => fetchAdminDashboardOverview(timelineGranularity),
    enabled: currentTab === '',
    refetchInterval: 10000,
  })
  const {
    data: mapItems,
    isPending: mapLoading,
    isError: mapIsError,
    error: mapError,
  } = useQuery({
    queryKey: queryKeys.admin.dashboardMapItems(),
    queryFn: fetchAdminMapItems,
    enabled: currentTab === '',
    refetchInterval: 10000,
  })

  if (currentTab === 'donations') {
    return <DonationsListPage />
  }
  if (currentTab === 'requests') {
    return <AdminReliefRequestsPage />
  }
  if (currentTab === 'campaigns') {
    return <CampaignsListPage />
  }
  if (currentTab === 'users') {
    return <UsersListPage />
  }

  const kpiItems = useMemo(() => {
    const k = overview?.kpi
    if (!k) return []
    return [
      { id: 'impact', label: 'Tổng giá trị đã hỗ trợ', value: formatVndExact(k.totalSupportValue), icon: 'fa-solid fa-sack-dollar', tone: 'hot', to: getAdminKpiLink('impact') },
      { id: 'pending-requests', label: 'Yêu cầu chờ xử lý', value: String(k.pendingRequests || 0), icon: 'fa-solid fa-triangle-exclamation', tone: 'warm', to: getAdminKpiLink('pending-requests') },
      { id: 'recorded-cash', label: 'Đóng góp tiền đã ghi nhận', value: String(k.recordedCashDonations || 0), icon: 'fa-solid fa-building-columns', tone: 'yellow', to: getAdminKpiLink('recorded-cash') },
      { id: 'active-campaign', label: 'Chiến dịch đang hoạt động', value: String(k.activeCampaigns || 0), icon: 'fa-solid fa-bullhorn', tone: 'cold', to: getAdminKpiLink('active-campaign') },
    ]
  }, [overview])

  if (loading) return <div className="ad-empty-state">Đang tải dashboard từ database...</div>
  if (isError) return <div className="ad-note-warning">{String(error?.message || 'Không thể tải dashboard admin từ database.')}</div>

  return (
    <div className="ad-dashboard">
      {overview?.warnings?.length ? (
        <div className="ad-note-warning">
          {overview.warnings.map((w) => (
            <div key={w}>- {w}</div>
          ))}
        </div>
      ) : null}

      <KpiOverviewSection items={kpiItems} onKpiNavigate={(to) => navigate(to)} />

      <section className="ad-row ad-row-12">
        <SupportTimelineSection
          timeline={overview?.timeline || []}
          granularity={timelineGranularity}
          onChangeGranularity={setTimelineGranularity}
          className="ad-col-12"
        />
      </section>

      <section className="ad-row ad-row-7-5">
        <CampaignStatusSection items={overview?.campaignStatus || []} className="ad-col-7" />
        <QuarterCampaignSection items={overview?.quarterCampaigns || []} className="ad-col-5" />
      </section>

      <section className="ad-row ad-row-12">
        <ReliefMapSection
          items={mapItems || []}
          loading={mapLoading}
          error={mapIsError ? String(mapError?.message || 'Không thể tải dữ liệu bản đồ từ database.') : ''}
          className="ad-col-12"
        />
      </section>

      <section className="ad-row ad-row-12">
        <ContributionStructureSection items={overview?.contributionStructure || []} className="ad-col-12" />
      </section>

      <section className="ad-row ad-row-6-6">
        <TopDonorsSection items={overview?.topDonors || []} />
      </section>
    </div>
  )
}
