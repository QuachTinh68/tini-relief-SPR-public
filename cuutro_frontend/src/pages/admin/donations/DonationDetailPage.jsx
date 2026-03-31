import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'

import {
  fetchAdminDonationDetail,
  updateAdminDonationItemQty,
  updateAdminDonationStatus,
} from '../../../features/admin/donations/api/adminDonationsApi'
import { queryKeys } from '../../../features/common/queryKeys'

import '../../../pages/testpage/admin-donation-detail.css'

function formatQty(v) {
  const n = Number(v || 0)
  if (!Number.isFinite(n)) return '0'
  return Number.isInteger(n) ? String(n) : n.toFixed(2)
}

function statusText(code) {
  switch (code) {
    case 'CONFIRMED': return 'Đã nhận'
    case 'SCHEDULED':
    case 'RECEIVED_PENDING_CONFIRM': return 'Đang gửi'
    case 'REJECTED':
    case 'CANCELLED': return 'Từ chối'
    default: return 'Chờ duyệt'
  }
}

function isPendingApprovalStatus(code) {
  return ['PLEDGED', 'NEED_MORE_INFO', 'PAID_PENDING_CONFIRM'].includes(String(code || '').toUpperCase())
}

function isShippingStatus(code) {
  return String(code || '').toUpperCase() === 'RECEIVED_PENDING_CONFIRM'
}

function isAwaitingUserConfirmSentStatus(code) {
  return String(code || '').toUpperCase() === 'SCHEDULED'
}

function isCompletedStatus(code) {
  return String(code || '').toUpperCase() === 'CONFIRMED'
}

export default function DonationDetailPage() {
  const navigate = useNavigate()
  const { donationId } = useParams()
  const queryClient = useQueryClient()

  const {
    data: detail,
    isPending: loading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.admin.donationDetail(donationId),
    queryFn: () => fetchAdminDonationDetail(donationId),
    enabled: Boolean(donationId),
    refetchInterval: 10000,
  })

  const updateQtyMutation = useMutation({
    mutationFn: ({ itemId, pledgedQty }) => updateAdminDonationItemQty(donationId, itemId, pledgedQty),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.donationDetail(donationId) })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'process'] })
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: (statusCode) => updateAdminDonationStatus(donationId, statusCode),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.donationDetail(donationId) })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'process'] })
    },
  })

  function saveQty(itemId, pledgedQty) {
    updateQtyMutation.mutate({ itemId, pledgedQty })
  }

  function updateStatus(statusCode) {
    updateStatusMutation.mutate(statusCode)
  }

  if (loading) return <div className="ad-empty-state">Đang tải chi tiết phiếu...</div>
  if (isError) return <div className="ad-note-warning">{String(error?.message || 'Không tải được chi tiết phiếu.')}</div>
  if (!detail) return <div className="ad-note-warning">Không tìm thấy phiếu đóng góp.</div>

  const canApprove = isPendingApprovalStatus(detail.statusCode)
  const isAwaitingUserConfirmSent = isAwaitingUserConfirmSentStatus(detail.statusCode)
  const isShipping = isShippingStatus(detail.statusCode)
  const isCompleted = isCompletedStatus(detail.statusCode)
  const hasPrimaryAction = canApprove || isAwaitingUserConfirmSent || isShipping
  const primaryActionLabel = canApprove ? '✔ Duyệt' : (isAwaitingUserConfirmSent || isShipping) ? '✔ Xác nhận' : '✔ Đã nhận'
  const primaryActionStatus = canApprove ? 'SCHEDULED' : 'CONFIRMED'
  const isPrimaryActionDisabled = !hasPrimaryAction || isCompleted || updateStatusMutation.isPending

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1 className="title">Chi tiết phiếu xử lý</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn back" onClick={() => navigate('/admin/donations')}>Quay lại danh sách</button>
        </div>
      </header>

      <section className="layout">
        <article className="card">
          <h2>Thông tin phiếu</h2>
          <div className="ticket-topline">
            <div className="ticket-code">Mã phiếu: <strong>{detail.donationCode}</strong></div>
            <span className="status pending">{statusText(detail.statusCode)}</span>
            <span className="priority-badge urgent">🚨 Cấp bách</span>
          </div>
          <div className="ticket-grid">
            <div className="ticket-field ticket-field--full">
              <span>Người đóng góp</span>
              <div className="donor-inline">
                <strong>{detail.donorName}</strong>
                <span className="donor-dot">·</span>
                <a className="donor-phone" href={detail.donorPhone ? `tel:${detail.donorPhone}` : '#'}>📞 {detail.donorPhone || '-'}</a>
              </div>
            </div>
            <div className="ticket-field">
              <span>Chiến dịch</span>
              <strong>{detail.campaignName}</strong>
            </div>
            <div className="ticket-field">
              <span>Số hạng mục</span>
              <strong>{detail.items?.length || 0} hạng mục</strong>
            </div>
          </div>
        </article>

        <article className="card">
          <h2>Tiến trình xử lý phiếu</h2>
          <div className="ticket-progress">
            <div className="ticket-progress-step done">
              <div className="ticket-progress-label">Đăng ký</div>
              <div className="ticket-progress-rail"><span className="ticket-progress-dot" aria-hidden>✓</span></div>
              <div className="ticket-progress-content"><strong>Phiếu đã được tạo</strong><small>{detail.createdAt}</small></div>
            </div>
            <div className={`ticket-progress-step ${canApprove ? 'active' : 'done'}`}>
              <div className="ticket-progress-label">Duyệt</div>
              <div className="ticket-progress-rail"><span className="ticket-progress-dot" aria-hidden>{canApprove ? '' : '✓'}</span></div>
              <div className="ticket-progress-content"><strong>Đang duyệt từng hạng mục</strong><small>{canApprove ? 'Đang thực hiện' : 'Đã duyệt'}</small></div>
            </div>
            <div className={`ticket-progress-step ${isShipping ? 'active' : isCompleted ? 'done' : 'pending'}`}>
              <div className="ticket-progress-label">Đang gửi</div>
              <div className="ticket-progress-rail"><span className="ticket-progress-dot" aria-hidden>{isCompleted ? '✓' : ''}</span></div>
              <div className="ticket-progress-content"><strong>Đang vận chuyển đến điểm tiếp nhận</strong><small>{isShipping ? 'Đã có xác nhận gửi từ người ủng hộ' : isCompleted ? 'Hoàn tất' : isAwaitingUserConfirmSent ? 'Chờ người ủng hộ xác nhận gửi' : 'Chưa chuyển gửi'}</small></div>
            </div>
          </div>
        </article>

        <article className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-head">
            <h2>Hạng mục trong phiếu và tiến độ từng hạng mục</h2>
            <button type="button" className="btn primary" onClick={() => updateStatus('SCHEDULED')} disabled={!canApprove}>Duyệt tất cả hạng mục đạt yêu cầu</button>
          </div>
          <div className="items">
            {detail.items?.map((item) => {
              const requiredQty = Number(item.requiredQty || 0)
              const receivedQty = Number(item.receivedQty || 0)
              const fallbackPercent = requiredQty > 0
                ? Math.min(100, Math.round((receivedQty / requiredQty) * 100))
                : 0
              const progressPercent = Math.min(
                100,
                Math.max(0, Number.isFinite(Number(item.progressPercent)) ? Math.round(Number(item.progressPercent)) : fallbackPercent),
              )
              return (
                <div className="item" key={item.itemId}>
                <div className="item-top">
                  <div>
                    <div className="item-title">{item.itemName}</div>
                    <div className="item-meta">{item.kindCode} · Theo dõi kho</div>
                  </div>
                  <span className="status pending">{statusText(detail.statusCode)}</span>
                </div>
                <div className="quantity-group">
                  <div className="metrics">
                    <div className="metric metric-editable">
                      <div className="k metric-edit-label">Đăng ký</div>
                      <div className="input-wrapper">
                        <input
                          type="number"
                          className="qty-input"
                          min="0"
                          defaultValue={formatQty(item.pledgedQty)}
                          onBlur={(e) => saveQty(item.itemId, Number(e.target.value || 0))}
                        />
                        <span className="unit">{item.unit || ''}</span>
                      </div>
                      <div className="metric-edit-hint">*Có thể cân đối lại</div>
                    </div>
                    <div className="metric"><div className="k">Đã tiếp nhận</div><div className="v">{formatQty(item.receivedQty)}{item.unit ? ` ${item.unit}` : ''}</div></div>
                    <div className="metric"><div className="k">Còn thiếu</div><div className="v warn">{formatQty(item.missingQty)}{item.unit ? ` ${item.unit}` : ''}</div></div>
                  </div>
                  <div className="progress-wrap">
                    <div className="progress-label">
                      <span>Tiến độ hạng mục</span>
                      <strong>{progressPercent}%</strong>
                    </div>
                    <div className="progress">
                      <span style={{ width: `${progressPercent}%` }} />
                    </div>
                  </div>
                </div>
                <div className="flow-row">
                  <div className="item-stepper">
                    <div className="item-stepper-title">Tiến trình hạng mục</div>
                    <div className="item-stepper-track">
                      <div className="item-stepper-node done"><div className="item-stepper-dot" /><span>Đăng ký</span></div>
                      <div className={`item-stepper-node ${canApprove ? '' : 'done'}`}><div className="item-stepper-dot" /><span>Duyệt</span></div>
                      <div className={`item-stepper-node ${isShipping ? 'active' : isCompleted ? 'done' : ''}`}><div className="item-stepper-dot" /><span>Đang gửi</span></div>
                      <div className={`item-stepper-node ${isCompleted ? 'done' : ''}`}><div className="item-stepper-dot" /><span>Đã nhận</span></div>
                    </div>
                  </div>
                  <div className="actions">
                    <button className="action-btn no" type="button" onClick={() => updateStatus('REJECTED')} disabled={isCompleted || updateStatusMutation.isPending}>✖ Từ chối</button>
                    <button
                      className="action-btn ok"
                      type="button"
                      onClick={() => updateStatus(primaryActionStatus)}
                      disabled={isPrimaryActionDisabled || isAwaitingUserConfirmSent}
                    >
                      {primaryActionLabel}
                    </button>
                  </div>
                </div>
                </div>
              )
            })}
          </div>
        </article>
      </section>
    </div>
  )
}
