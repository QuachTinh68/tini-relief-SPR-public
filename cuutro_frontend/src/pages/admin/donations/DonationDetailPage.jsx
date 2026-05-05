import { useEffect, useRef, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'

import {
  fetchAdminDonationDetail,
  patchAdminDonationItemLineStatus,
  updateAdminDonationItemQty,
  updateAdminDonationStatus,
} from '../../../features/admin/donations/api/adminDonationsApi'
import { queryKeys } from '../../../features/common/queryKeys'
import ToastMessage from '../../../components/shared/ToastMessage'

import '../../../pages/testpage/admin-donation-detail.css'

function formatQty(v) {
  const n = Number(v || 0)
  if (!Number.isFinite(n)) return '0'
  return Number.isInteger(n) ? String(n) : n.toFixed(2)
}

function formatMoneyVnd(v) {
  const n = Number(v || 0)
  if (!Number.isFinite(n) || n <= 0) return '0 đ'
  return `${Math.round(n).toLocaleString('vi-VN')} đ`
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

function lineDonorShipConfirmed(item) {
  return Boolean(item?.donorShipConfirmedAt ?? item?.donor_ship_confirmed_at)
}

/** Trạng thái duyệt từng dòng — đồng bộ với admin_line_status trên backend */
function itemUiFromPayload(item) {
  const kind = String(item?.kindCode || item?.kind_code || '').toUpperCase()
  const basis = kind === 'CASH'
    ? Number(item?.pledgedQty || 0) // backend maps pledged_amount into pledgedQty for CASH
    : Number(item?.pledgedQty || 0)
  if (basis <= 0) return 'REJECTED'
  const raw = String(item?.adminLineStatus ?? item?.admin_line_status ?? 'PENDING').toUpperCase()
  if (raw === 'CONFIRMED') return 'CONFIRMED'
  if (raw === 'APPROVED') return 'APPROVED'
  if (raw === 'REJECTED') return 'REJECTED'
  return 'PENDING'
}

function itemHeaderStatusLabel(item, donationStatusCode) {
  const ui = itemUiFromPayload(item)
  if (ui === 'REJECTED') return 'Từ chối'
  if (ui === 'CONFIRMED') return 'Đã nhận'
  if (ui === 'APPROVED') {
    if (isShippingStatus(donationStatusCode) || lineDonorShipConfirmed(item)) return 'Đang gửi'
    return 'Đã duyệt'
  }
  return 'Chờ duyệt'
}

export default function DonationDetailPage() {
  const navigate = useNavigate()
  const { donationId } = useParams()
  const queryClient = useQueryClient()

  const [toast, setToast] = useState({ open: false, title: '', message: '', variant: 'info' })
  const [confirmDialog, setConfirmDialog] = useState(null)

  function showToast(title, message, variant = 'info') {
    setToast({ open: true, title, message, variant })
  }

  function closeToast() {
    setToast((current) => ({ ...current, open: false }))
  }

  function openConfirm(config) {
    setConfirmDialog(config)
  }

  function closeConfirm() {
    setConfirmDialog(null)
  }

  function confirmAction() {
    if (typeof confirmDialog?.onConfirm === 'function') {
      confirmDialog.onConfirm()
    }
    closeConfirm()
  }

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
      await queryClient.refetchQueries({ queryKey: queryKeys.admin.donationDetail(donationId) })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'process'] })
    },
  })

  const updateStatusMutation = useMutation({
    mutationFn: (statusCode) => updateAdminDonationStatus(donationId, statusCode),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: queryKeys.admin.donationDetail(donationId) })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'process'] })
      await queryClient.invalidateQueries({ queryKey: queryKeys.myDonations() })
    },
  })

  const updateItemLineMutation = useMutation({
    mutationFn: ({ itemId, statusCode }) =>
      patchAdminDonationItemLineStatus(donationId, itemId, statusCode),
    onSuccess: async () => {
      await queryClient.refetchQueries({ queryKey: queryKeys.admin.donationDetail(donationId) })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'process'] })
      await queryClient.invalidateQueries({ queryKey: queryKeys.myDonations() })
    },
  })

  function saveQty(itemId, pledgedQty, successMessage) {
    updateQtyMutation.mutate(
      { itemId, pledgedQty },
      {
        onSuccess: () => {
          if (successMessage) showToast('Thành công', successMessage, 'success')
        },
        onError: (err) => {
          showToast('Không thể cập nhật', String(err?.message || 'Vui lòng thử lại.'), 'error')
        },
      },
    )
  }

  const [qtyDrafts, setQtyDrafts] = useState({})
  const [qtyErrors, setQtyErrors] = useState({})
  const donorQtyBaselineRef = useRef({})
  const lastDetailDonationIdRef = useRef(null)

  function getDonorRegisteredCeiling(item) {
    const id = item?.itemId
    const pledged = Number(item?.pledgedQty || 0)
    const baseline = id ? donorQtyBaselineRef.current[id] : undefined
    const cap = Math.max(Number.isFinite(baseline) ? baseline : 0, pledged)
    return cap > 0 ? cap : pledged
  }

  /** Giá trị đang gõ trong ô (số thực) để so với mức đăng ký — không kẹp trần. */
  function getParsedDraftQty(item) {
    const raw = qtyDrafts[item.itemId]
    if (raw === '' || raw == null) return Number(item?.pledgedQty || 0)
    const n = Number(String(raw).trim())
    return Number.isFinite(n) ? n : NaN
  }

  useEffect(() => {
    const did = detail?.donationId
    const items = Array.isArray(detail?.items) ? detail.items : []
    if (!did) return

    if (lastDetailDonationIdRef.current !== did) {
      donorQtyBaselineRef.current = {}
      lastDetailDonationIdRef.current = did
    }

    const nextDrafts = {}
    const nextErrors = {}
    items.forEach((item) => {
      const id = item.itemId
      const pledged = Number(item?.pledgedQty || 0)
      donorQtyBaselineRef.current[id] = Math.max(donorQtyBaselineRef.current[id] ?? 0, pledged)
      const ceiling = donorQtyBaselineRef.current[id]
      nextDrafts[id] = String(Number.isFinite(pledged) ? pledged : 0)
      if (!Number.isFinite(pledged) || pledged <= 0) {
        nextErrors[id] = 'Số đăng ký hiện tại bằng 0, không thể chỉnh.'
      } else {
        const draftErr = validateQtyDraft(nextDrafts[id], ceiling)
        if (draftErr) nextErrors[id] = draftErr
      }
    })
    setQtyDrafts(nextDrafts)
    setQtyErrors(nextErrors)
  }, [
    detail?.donationId,
    detail?.items
      ?.map((i) =>
        [
          i.itemId,
          i.pledgedQty,
          i.registeredQty,
          i.receivedQty,
          i.missingQty,
          i.progressPercent,
          i.adminLineStatus,
        ].join(':'),
      )
      .join('|'),
  ])

  function validateQtyDraft(rawValue, ceilingQty) {
    const safeCeiling = Number(ceilingQty || 0)
    if (!Number.isFinite(safeCeiling) || safeCeiling <= 0) {
      return 'Số đăng ký hiện tại bằng 0, không thể chỉnh.'
    }
    const normalizedRaw = String(rawValue ?? '').trim()
    if (!normalizedRaw) return 'Vui lòng nhập số lượng.'
    if (!/^\d+(\.\d+)?$/.test(normalizedRaw)) return 'Chỉ được nhập số hợp lệ.'
    const qty = Number(normalizedRaw)
    if (!Number.isFinite(qty)) return 'Giá trị không hợp lệ.'
    if (qty <= 0) return 'Số lượng phải lớn hơn 0.'
    if (qty > safeCeiling) return 'Tối đa bằng số lượng đăng ký'
    return null
  }

  function updateQtyDraft(item, rawValue) {
    const itemId = item.itemId
    const ceiling = getDonorRegisteredCeiling(item)
    setQtyDrafts((current) => ({ ...current, [itemId]: rawValue }))
    const nextError = validateQtyDraft(rawValue, ceiling)
    setQtyErrors((current) => ({ ...current, [itemId]: nextError }))
  }

  function getSafeDraftQty(item, fallbackToCurrent = true) {
    const ceiling = getDonorRegisteredCeiling(item)
    const currentApproved = Number(item?.pledgedQty || 0)
    const draftedRaw = qtyDrafts[item.itemId]
    if (draftedRaw === '' || draftedRaw == null) {
      return fallbackToCurrent ? currentApproved : 0
    }
    const drafted = Number(draftedRaw)
    if (!Number.isFinite(drafted)) return fallbackToCurrent ? currentApproved : 0
    return Math.max(0, Math.min(drafted, ceiling))
  }

  function confirmAndSaveQty(item) {
    const currentQty = Number(item?.pledgedQty || 0)
    const ceiling = getDonorRegisteredCeiling(item)
    const validationError = validateQtyDraft(qtyDrafts[item.itemId], ceiling)
    if (validationError) {
      setQtyErrors((current) => ({ ...current, [item.itemId]: validationError }))
      showToast('Dữ liệu chưa hợp lệ', validationError, 'warning')
      return
    }
    const nextQty = getSafeDraftQty(item, true)
    if (nextQty === currentQty) {
      showToast('Không có thay đổi', 'Số lượng chưa thay đổi.', 'info')
      return
    }
    openConfirm({
      title: 'Xác nhận thay đổi số lượng',
      message: `Đổi số lượng đăng ký từ ${formatQty(currentQty)} xuống ${formatQty(nextQty)}?`,
      confirmText: 'Xác nhận cập nhật',
      onConfirm: () => saveQty(item.itemId, nextQty, 'Đã cập nhật số lượng hạng mục.'),
    })
  }

  function updateStatus(statusCode) {
    updateStatusMutation.mutate(statusCode)
  }

  function handleItemPrimaryAction(item) {
    const current = itemUiFromPayload(item)
    if (current === 'CONFIRMED' || current === 'REJECTED') return

    if (current === 'PENDING') {
      openConfirm({
        title: 'Duyệt hạng mục',
        message: `Xác nhận duyệt hạng mục "${item.itemName}"?`,
        confirmText: 'Duyệt hạng mục',
        onConfirm: () => {
          updateItemLineMutation.mutate(
            { itemId: item.itemId, statusCode: 'APPROVED' },
            {
              onSuccess: () => {
                showToast('Đã duyệt', 'Hạng mục đã được duyệt.', 'success')
              },
              onError: (err) => {
                showToast('Không thể duyệt', String(err?.message || 'Vui lòng thử lại.'), 'error')
              },
            },
          )
        },
      })
      return
    }

    if (current === 'APPROVED') {
      const slipShipping = isShippingStatus(detail?.statusCode)
      const donorSentLine = lineDonorShipConfirmed(item)
      if (!slipShipping && !donorSentLine) {
        showToast('Chưa thể xác nhận', 'Vui lòng chờ người ủng hộ xác nhận gửi trước khi xác nhận hạng mục.', 'warning')
        return
      }
      openConfirm({
        title: 'Xác nhận đã nhận',
        message: `Xác nhận hạng mục "${item.itemName}" đã tiếp nhận xong?`,
        confirmText: 'Xác nhận đã nhận',
        onConfirm: () => {
          updateItemLineMutation.mutate(
            { itemId: item.itemId, statusCode: 'CONFIRMED' },
            {
              onSuccess: () => {
                showToast(
                  'Đã xác nhận tiếp nhận',
                  'Hạng mục đã đánh dấu đã nhận. Phiếu chỉ chuyển «Đã nhận» khi mọi hạng mục xong.',
                  'success',
                )
              },
              onError: (err) => {
                showToast('Không thể xác nhận', String(err?.message || 'Vui lòng thử lại.'), 'error')
              },
            },
          )
        },
      })
    }
  }

  function rejectSingleItem(item) {
    const currentQty = Number(item?.pledgedQty || 0)
    if (currentQty <= 0 || updateQtyMutation.isPending) return
    openConfirm({
      title: 'Xác nhận từ chối hạng mục',
      message: `Bạn có chắc muốn từ chối "${item.itemName}"?`,
      confirmText: 'Từ chối hạng mục',
      tone: 'danger',
      onConfirm: () => {
        saveQty(item.itemId, 0, 'Đã từ chối hạng mục.')
      },
    })
  }

  if (loading) return <div className="ad-empty-state">Đang tải chi tiết phiếu...</div>
  if (isError) return <div className="ad-note-warning">{String(error?.message || 'Không tải được chi tiết phiếu.')}</div>
  if (!detail) return <div className="ad-note-warning">Không tìm thấy phiếu đóng góp.</div>

  const canApprove = isPendingApprovalStatus(detail.statusCode)
  const detailItems = Array.isArray(detail.items) ? detail.items : []
  const hasNonCashItems = detailItems.some((it) => String(it?.kindCode || '').toUpperCase() !== 'CASH')
  const isCashOnlyTicket = detailItems.length > 0 && !hasNonCashItems
  const anyApprovedLineDonorConfirmed = detailItems.some(
    (it) => itemUiFromPayload(it) === 'APPROVED' && lineDonorShipConfirmed(it),
  )
  const isShipping =
    isShippingStatus(detail.statusCode)
    || (isAwaitingUserConfirmSentStatus(detail.statusCode) && anyApprovedLineDonorConfirmed)
  const isAwaitingUserConfirmSent =
    isAwaitingUserConfirmSentStatus(detail.statusCode) && !anyApprovedLineDonorConfirmed
  const isCompleted = isCompletedStatus(detail.statusCode)
  const hasPrimaryAction = canApprove || isAwaitingUserConfirmSent || isShipping
  const primaryActionLabel = canApprove ? '✔ Duyệt' : '✔ Đã nhận'
  const primaryActionStatus = canApprove ? 'SCHEDULED' : 'CONFIRMED'
  const isPrimaryActionDisabled =
    !hasPrimaryAction || isCompleted || updateStatusMutation.isPending || updateItemLineMutation.isPending

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <h1 className="title">Chi tiết phiếu xử lý</h1>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn back" onClick={() => navigate('/admin/donations')}>← Quay lại danh sách</button>
        </div>
      </header>

      <section className="layout">
        <article className="card">
          <h2>Thông tin phiếu</h2>
          <div className="ticket-topline">
            <div className="ticket-code">Mã phiếu: <strong>{detail.donationCode}</strong></div>
            <span className="status pending">{isCashOnlyTicket ? 'Đã ghi nhận' : statusText(detail.statusCode)}</span>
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
          {isCashOnlyTicket ? (
            <div className="ticket-progress">
              <div className="ticket-progress-step done">
                <div className="ticket-progress-label">Ghi nhận</div>
                <div className="ticket-progress-rail"><span className="ticket-progress-dot" aria-hidden>✓</span></div>
                <div className="ticket-progress-content">
                  <strong>Đã ghi nhận tiền mặt và cộng thẳng vào chiến dịch</strong>
                  <small>{detail.createdAt}</small>
                </div>
              </div>
            </div>
          ) : (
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
          )}
        </article>

        <article className="card" style={{ gridColumn: '1 / -1' }}>
          <div className="card-head">
            <h2>Hạng mục trong phiếu và tiến độ từng hạng mục</h2>
            {hasNonCashItems ? (
              <button type="button" className="btn primary" onClick={() => updateStatus('SCHEDULED')} disabled={!canApprove}>
                Duyệt tất cả hạng mục đạt yêu cầu
              </button>
            ) : null}
          </div>
          <div className="items">
            {detail.items?.map((item) => {
              const isCash = String(item?.kindCode || '').toUpperCase() === 'CASH'
              const requiredQty = Number(item.requiredQty || 0)
              const receivedQty = Number(item.receivedQty || 0)
              const fallbackPercent = requiredQty > 0
                ? Math.min(100, Math.round((receivedQty / requiredQty) * 100))
                : 0
              const progressPercent = Math.min(
                100,
                Math.max(0, Number.isFinite(Number(item.progressPercent)) ? Math.round(Number(item.progressPercent)) : fallbackPercent),
              )
              const currentQty = Number(item.pledgedQty || 0)
              const donorRegisteredQty = getDonorRegisteredCeiling(item)
              const parsedDraftQty = getParsedDraftQty(item)
              const showOverRegisterHint =
                donorRegisteredQty > 0
                && Number.isFinite(parsedDraftQty)
                && parsedDraftQty > donorRegisteredQty
              const itemHasQtyError = Boolean(qtyErrors[item.itemId])
              const isQtyInputDisabled = currentQty <= 0 || updateQtyMutation.isPending
              const itemUiState = itemUiFromPayload(item)
              const isItemApproved = ['APPROVED', 'CONFIRMED'].includes(itemUiState)
              const canItemConfirm =
                itemUiState === 'APPROVED'
                && (isShippingStatus(detail.statusCode) || lineDonorShipConfirmed(item))
              const isItemShipping = canItemConfirm && !isCompleted
              const isItemConfirmed = itemUiState === 'CONFIRMED'
              const isItemRejected = itemUiState === 'REJECTED'
              const itemPrimaryLabel = itemUiState === 'PENDING' ? '✔ Duyệt' : '✔ Đã nhận'
              return (
                <div className="item" key={item.itemId}>
                <div className="item-top">
                  <div>
                    <div className="item-title">{item.itemName}</div>
                    <div className="item-meta">{isCash ? `${item.kindCode}` : `${item.kindCode} · Theo dõi kho`}</div>
                  </div>
                  <span className="status pending">{isCash ? 'Đã ghi nhận' : itemHeaderStatusLabel(item, detail.statusCode)}</span>
                </div>
                <div className="quantity-group">
                  <div className="metrics metrics--kv">
                    <div className="m-k">Đã tiếp nhận</div>
                    <div className="m-k">Còn thiếu</div>
                    <div className="m-k">{isCash ? 'Số tiền' : 'Số lượng'}</div>
                    <div className="m-v">
                      <div className="v">
                        {isCash ? formatMoneyVnd(item.receivedQty) : `${formatQty(item.receivedQty)}${item.unit ? ` ${item.unit}` : ''}`}
                      </div>
                    </div>
                    <div className="m-v">
                      <div className="v warn">
                        {isCash ? formatMoneyVnd(item.missingQty) : `${formatQty(item.missingQty)}${item.unit ? ` ${item.unit}` : ''}`}
                      </div>
                    </div>
                    <div className="m-v m-v--edit">
                      {isCash ? (
                        <div className="metric-edit-dual">
                          <div className="metric-edit-field metric-edit-field--readonly">
                            <span className="metric-edit-sublabel">Người ủng hộ đăng ký</span>
                            <div className="qty-inline-readonly" title="Chỉ hiển thị">
                              <strong className="qty-inline-readonly__num">{formatMoneyVnd(item.registeredQty)}</strong>
                            </div>
                          </div>
                          <div className="metric-edit-field metric-edit-field--approved">
                            <span className="metric-edit-sublabel">Đã duyệt</span>
                            <div className="qty-approved-row">
                              <div className="qty-inline-readonly" title="Tiền mặt không duyệt theo dòng">
                                <strong className="qty-inline-readonly__num">{formatMoneyVnd(item.pledgedQty)}</strong>
                              </div>
                            </div>
                          </div>
                        </div>
                      ) : (
                      <div className="metric-edit-dual">
                        <div className="metric-edit-field metric-edit-field--readonly">
                          <span className="metric-edit-sublabel">Người ủng hộ đăng ký</span>
                          <div className="qty-inline-readonly" title="Chỉ hiển thị">
                            <strong className="qty-inline-readonly__num">{formatQty(donorRegisteredQty)}</strong>
                            {item.unit ? <span className="qty-inline-readonly__unit"> {item.unit}</span> : null}
                          </div>
                        </div>
                        <div className="metric-edit-field metric-edit-field--approved">
                          <span className="metric-edit-sublabel">Đã duyệt</span>
                          <div className="qty-approved-row">
                            <div className="qty-approved-input-group">
                              <input
                                type="number"
                                className={`qty-input qty-input--compact ${itemHasQtyError ? 'is-error' : ''}`}
                                min="1"
                                max={Math.max(1, donorRegisteredQty)}
                                value={qtyDrafts[item.itemId] ?? String(Number(item.pledgedQty || 0))}
                                onChange={(e) => updateQtyDraft(item, e.target.value)}
                                disabled={isQtyInputDisabled}
                              />
                              {showOverRegisterHint ? (
                                <abbr
                                  className="qty-over-cap-star"
                                  title="Tối đa bằng số lượng đăng ký"
                                >
                                  *
                                </abbr>
                              ) : null}
                              {item.unit ? <span className="unit">{item.unit}</span> : null}
                            </div>
                            <button
                              type="button"
                              className="qty-save-btn"
                              onClick={() => confirmAndSaveQty(item)}
                              disabled={
                                updateQtyMutation.isPending
                                || isQtyInputDisabled
                                || itemHasQtyError
                                || getSafeDraftQty(item, true) === Number(item.pledgedQty || 0)
                              }
                            >
                              Lưu
                            </button>
                          </div>
                        </div>
                      </div>
                      )}
                    </div>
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
                {isCash ? null : (
                <div className="flow-row">
                  <div className="item-stepper">
                    <div className="item-stepper-title">Tiến trình hạng mục</div>
                    <div className="item-stepper-track">
                      <div className="item-stepper-node done"><div className="item-stepper-dot" /><span>Đăng ký</span></div>
                      <div className={`item-stepper-node ${isItemApproved ? 'done' : ''}`}><div className="item-stepper-dot" /><span>Duyệt</span></div>
                      <div className={`item-stepper-node ${isItemShipping ? 'active' : isItemConfirmed ? 'done' : ''}`}><div className="item-stepper-dot" /><span>Đang gửi</span></div>
                      <div className={`item-stepper-node ${isItemConfirmed ? 'done' : ''}`}><div className="item-stepper-dot" /><span>Đã nhận</span></div>
                    </div>
                  </div>
                  <div className="actions">
                    <button
                      className="action-btn no"
                      type="button"
                      onClick={() => rejectSingleItem(item)}
                      disabled={isCompleted || updateQtyMutation.isPending || Number(item.pledgedQty || 0) <= 0 || isItemRejected || isItemConfirmed}
                    >
                      ✖ Từ chối
                    </button>
                    <button
                      className="action-btn ok"
                      type="button"
                      onClick={() => handleItemPrimaryAction(item)}
                      disabled={
                        updateQtyMutation.isPending
                        || updateItemLineMutation.isPending
                        || isItemRejected
                        || isItemConfirmed
                        || (itemUiState === 'APPROVED' && !isShipping)
                      }
                    >
                      {itemPrimaryLabel}
                    </button>
                  </div>
                </div>
                )}
                </div>
              )
            })}
          </div>
        </article>
      </section>
      <ToastMessage
        open={toast.open}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        durationMs={3000}
        onClose={closeToast}
        showCountdown={false}
      />
      {confirmDialog ? (
        <div className="ad-confirm-backdrop" role="presentation">
          <div className="ad-confirm-modal" role="dialog" aria-modal="true" aria-label={confirmDialog.title || 'Xác nhận thao tác'}>
            <h3>{confirmDialog.title || 'Xác nhận thao tác'}</h3>
            <p>{confirmDialog.message || 'Bạn có chắc chắn muốn tiếp tục?'}</p>
            <div className="ad-confirm-actions">
              <button type="button" className="btn back" onClick={closeConfirm}>Hủy</button>
              <button
                type="button"
                className={`btn ${confirmDialog.tone === 'danger' ? 'danger' : 'primary'}`}
                onClick={confirmAction}
              >
                {confirmDialog.confirmText || 'Xác nhận'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}
