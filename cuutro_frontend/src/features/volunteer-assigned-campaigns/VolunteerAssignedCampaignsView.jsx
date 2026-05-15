import AssignedCampaignOverview from '../../components/history/ui/volunteer-assigned-campaigns/AssignedCampaignOverview'
import AssignedCampaignToolbar from '../../components/history/ui/volunteer-assigned-campaigns/AssignedCampaignToolbar'
import AssignedCashPanel from '../../components/history/ui/volunteer-assigned-campaigns/AssignedCashPanel'
import AssignedDetailPanel from '../../components/history/ui/volunteer-assigned-campaigns/AssignedDetailPanel'
import AssignedDonationPanel from '../../components/history/ui/volunteer-assigned-campaigns/AssignedDonationPanel'
import { useVolunteerAssignedCampaignsPage } from './hooks/useVolunteerAssignedCampaignsPage'
import './styles/volunteerAssignedCampaigns.css'
import VolunteerCreateReceiptView from '../history/volunteer-receipts/VolunteerCreateReceiptView'
import ConfirmModal from '../../components/common/overlays/ConfirmModal'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'

export default function VolunteerAssignedCampaignsView() {
  const vm = useVolunteerAssignedCampaignsPage()
  const [closeModalOpen, setCloseModalOpen] = useState(false)
  const [, setSearchParams] = useSearchParams()
  const selectedAll = vm.campaignId === 'ALL'
  const assignedPoints = Array.from(
    new Set(
      vm.campaignOptions
        .filter((item) => item.id !== 'ALL')
        .map((item) => String(item.point || '').trim())
        .filter(Boolean),
    ),
  )
  const scopeLabel = selectedAll
    ? (assignedPoints.length === 1 ? assignedPoints[0] : 'Nhiều điểm tập kết')
    : (vm.campaignDetail.point || 'Điểm tập kết')
  const cashAmount = vm.campaignRows.filter((row) => row.cash).reduce((sum, row) => sum + (row.cash?.amount || 0), 0)
  const stats = [
    { cls: 'accent-money', icon: 'fa-solid fa-sack-dollar', label: 'Tiền trong phạm vi', value: vm.money(cashAmount) },
    { cls: 'accent-yellow', icon: 'fa-solid fa-hourglass-half', label: 'Chờ xử lý', value: vm.campaignRows.filter((row) => ['PLEDGED', 'NEED_MORE_INFO'].includes(row.status)).length },
    { cls: 'accent-blue', icon: 'fa-solid fa-truck-fast', label: 'Đang gửi', value: vm.campaignRows.filter((row) => row.status === 'SCHEDULED').length },
    { cls: 'accent-green', icon: 'fa-solid fa-circle-check', label: 'Đã xác nhận', value: vm.campaignRows.filter((row) => ['CONFIRMED', 'CASH_VERIFIED'].includes(row.status)).length },
    { cls: 'accent-red', icon: 'fa-solid fa-triangle-exclamation', label: 'Vấn đề', value: vm.campaignRows.filter((row) => ['NEED_MORE_INFO', 'REJECTED', 'CANCELLED'].includes(row.status)).length },
  ]
  const facts = selectedAll
    ? [
      { label: 'Số phiếu', value: vm.campaignRows.length },
      { label: 'Tiền mặt', value: vm.money(cashAmount) },
      { label: 'Đang xử lý', value: vm.campaignRows.filter((row) => ['PLEDGED', 'SCHEDULED', 'NEED_MORE_INFO'].includes(row.status)).length },
      { label: 'Đã xác nhận', value: vm.campaignRows.filter((row) => ['CONFIRMED', 'CASH_VERIFIED'].includes(row.status)).length },
    ]
    : [
      { label: 'Điểm tập kết', value: vm.campaignDetail.point || '—' },
      { label: 'Ngày bắt đầu', value: vm.campaignDetail.start || '—' },
      { label: 'Ngày kết thúc', value: vm.campaignDetail.end || '—' },
      { label: 'Đã tiếp nhận', value: vm.money(vm.campaignDetail.receivedTotal || 0) },
      { label: 'Mục tiêu tổng', value: vm.money(vm.campaignDetail.requestedTotal || 0) },
      { label: 'Tiến độ chung', value: `${vm.campaignDetail.progress || 0}%` },
    ]

  return (
    <div className="assigned-shell">
      <header className="topbar">
        <div>
          <h1>Chiến dịch được giao</h1>
        </div>
        <div className="topbar-actions">
          <button className="btn btn-primary" type="button" onClick={() => vm.setCreateMode(true)}>Tạo phiếu tiếp nhận</button>
        </div>
      </header>

      {vm.detail || vm.createMode ? null : <AssignedCampaignToolbar
        campaignId={vm.campaignId}
        campaignOptions={vm.campaignOptions}
        campaignSearch={vm.campaignSearch}
        onCampaignChange={vm.setCampaignId}
        onCampaignSearch={vm.setCampaignSearch}
      />}
      {vm.detail || vm.createMode ? null : <AssignedCampaignOverview
        campaignDetail={vm.campaignDetail}
        selectedAll={selectedAll}
        factRows={{ campaigns: vm.campaignOptions.filter((item) => item.id !== 'ALL').length, facts }}
        onOpenReport={() => {
          const id = String(vm.campaignId || '').trim()
          setSearchParams({ tab: 'reports', closeoutCampaign: id }, { replace: true })
        }}
        onCloseCampaign={() => setCloseModalOpen(true)}
      />}
      <ConfirmModal
        open={closeModalOpen}
        tone="danger"
        title="Xác nhận kết thúc chiến dịch"
        description="Chiến dịch sẽ chuyển sang trạng thái Đã kết thúc và không còn hiển thị ở “Chiến dịch được giao”."
        confirmText="Kết thúc chiến dịch"
        cancelText="Hủy"
        onCancel={() => setCloseModalOpen(false)}
        onConfirm={() => {
          setCloseModalOpen(false)
          vm.closeCampaign()
        }}
      />
      {vm.detail || vm.createMode ? null : (
        <section className="stats-grid">
          {stats.map((card) => (
            <article key={card.label} className={`stat-card ${card.cls}`}>
              <div className="stat-label"><i className={card.icon} />{card.label}</div>
              <div className="stat-value">{card.value}</div>
            </article>
          ))}
        </section>
      )}

      {vm.createMode ? (
        <VolunteerCreateReceiptView
          onBack={() => vm.setCreateMode(false)}
          defaultCampaignId={vm.campaignId && vm.campaignId !== 'ALL' ? vm.campaignId : ''}
        />
      ) : null}
      {vm.detail ? (
        <AssignedDetailPanel
          detail={vm.detail}
          campaignDetail={vm.campaignDetail}
          acceptedValues={vm.acceptedDraft}
          onBack={() => vm.setDetailId(null)}
          onApproveAll={vm.approveAll}
          onUpdateAccepted={vm.updateAccepted}
          onSaveApproved={vm.saveApproved}
          onApproveItem={vm.approveItem}
          onConfirmItem={vm.confirmItem}
          onRejectItem={vm.rejectItem}
        />
      ) : !vm.createMode ? (
        <>
          {vm.errorMessage ? <div className="empty">{vm.errorMessage}</div> : null}
          <AssignedDonationPanel
            tabs={vm.TABS}
            activeTab={vm.tab}
            tabCounts={vm.tabCounts}
            onTabChange={vm.setTab}
            typeFilter={vm.typeFilter}
            onTypeFilterChange={vm.setTypeFilter}
            keyword={vm.keyword}
            onKeywordChange={vm.setKeyword}
            rows={vm.listRows}
            onOpenDetail={vm.setDetailId}
            onQuickAction={vm.quickAction}
            fmt={vm.fmt}
            statusMeta={vm.STATUS_META}
          />
          <AssignedCashPanel cashRows={vm.cashRows} money={vm.money} fmt={vm.fmt} />
        </>
      ) : null}
    </div>
  )
}
