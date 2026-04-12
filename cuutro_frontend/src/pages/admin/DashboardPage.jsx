import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useLocation } from 'react-router-dom'

import ActivityFeedSection from '../../features/admin/dashboard/components/sections/ActivityFeedSection'
import AssetReturnSection from '../../features/admin/dashboard/components/sections/AssetReturnSection'
import CampaignStatusSection from '../../features/admin/dashboard/components/sections/CampaignStatusSection'
import ContributionStructureSection from '../../features/admin/dashboard/components/sections/ContributionStructureSection'
import InventorySection from '../../features/admin/dashboard/components/sections/InventorySection'
import KpiOverviewSection from '../../features/admin/dashboard/components/sections/KpiOverviewSection'
import QuarterCampaignSection from '../../features/admin/dashboard/components/sections/QuarterCampaignSection'
import ReliefMapSection from '../../features/admin/dashboard/components/sections/ReliefMapSection'
import SupportTimelineSection from '../../features/admin/dashboard/components/sections/SupportTimelineSection'
import TodayTasksSection from '../../features/admin/dashboard/components/sections/TodayTasksSection'
import TopDonorsSection from '../../features/admin/dashboard/components/sections/TopDonorsSection'
import TopNeedsSection from '../../features/admin/dashboard/components/sections/TopNeedsSection'
import { fetchAdminDashboardOverview } from '../../features/admin/api/adminDashboardApi'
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
      { id: 'impact', label: 'Tổng giá trị đã hỗ trợ', value: formatVndExact(k.totalSupportValue), icon: 'fa-solid fa-sack-dollar', tone: 'hot' },
      { id: 'pending-requests', label: 'Yêu cầu chờ xử lý', value: String(k.pendingRequests || 0), icon: 'fa-solid fa-triangle-exclamation', tone: 'warm' },
      { id: 'recorded-cash', label: 'Đóng góp tiền đã ghi nhận', value: String(k.recordedCashDonations || 0), icon: 'fa-solid fa-building-columns', tone: 'yellow' },
      { id: 'shipping', label: 'Hàng đang vận chuyển', value: String(k.shippingLots || 0), icon: 'fa-solid fa-truck-fast', tone: 'green' },
      { id: 'asset-return', label: 'Tài sản cần hoàn trả', value: String(k.assetsNeedReturn || 0), icon: 'fa-solid fa-rotate-left', tone: 'cool' },
      { id: 'active-campaign', label: 'Chiến dịch đang hoạt động', value: String(k.activeCampaigns || 0), icon: 'fa-solid fa-bullhorn', tone: 'cold' },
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

      <KpiOverviewSection items={kpiItems} />

      <section className="ad-row ad-row-8-4">
        <SupportTimelineSection
          timeline={overview?.timeline || []}
          granularity={timelineGranularity}
          onChangeGranularity={setTimelineGranularity}
        />
        <CampaignStatusSection items={overview?.campaignStatus || []} />
      </section>

      <section className="ad-row ad-row-7-5">
        <ReliefMapSection items={overview?.mapItems || []} loading={false} error="" />
        <QuarterCampaignSection items={overview?.quarterCampaigns || []} />
      </section>

      <section className="ad-row ad-row-6-6">
        <TopNeedsSection items={overview?.topNeeds || []} />
        <ContributionStructureSection items={overview?.contributionStructure || []} />
      </section>

      <section className="ad-row ad-row-6-6">
        <InventorySection items={overview?.inventories || []} />
        <AssetReturnSection items={overview?.assetReturns || []} />
      </section>

      <section className="ad-row ad-row-6-6">
        <TodayTasksSection items={overview?.todayTasks || []} />
        <ActivityFeedSection items={overview?.activities || []} />
      </section>

      <section className="ad-row ad-row-6-6">
        <TopDonorsSection items={overview?.topDonors || []} />
      </section>
    </div>
  )
}
