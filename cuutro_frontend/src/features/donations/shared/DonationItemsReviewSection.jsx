import { useEffect, useRef, useState } from 'react'
import PropTypes from 'prop-types'

import './donation-items-review.css'
import {
  formatMoneyVnd,
  formatQty,
  isCompletedStatus,
  isPendingApprovalStatus,
  isShippingStatus,
  itemHeaderStatusLabel,
  itemUiFromPayload,
  lineDonorShipConfirmed,
  normalizeReviewItem,
  validateQtyDraft,
} from './donationItemReviewUtils'

function defaultRequestConfirm({ title, message, confirmText, onConfirm }) {
  if (typeof onConfirm === 'function' && window.confirm(`${title}\n\n${message}`)) {
    onConfirm()
  }
}

export default function DonationItemsReviewSection({
  detail,
  onApproveAll,
  onSaveQty,
  onApproveItem,
  onConfirmItem,
  onRejectItem,
  isSavingQty,
  isUpdatingLine,
  requestConfirm,
  showApproveAll,
}) {
  const confirm = requestConfirm || defaultRequestConfirm
  const statusCode = detail?.statusCode || ''
  const items = (Array.isArray(detail?.items) ? detail.items : []).map(normalizeReviewItem)
  const hasNonCashItems = items.some((it) => String(it?.kindCode || '').toUpperCase() !== 'CASH')
  const canApproveAll = isPendingApprovalStatus(statusCode)
  const isCompleted = isCompletedStatus(statusCode)

  const [qtyDrafts, setQtyDrafts] = useState({})
  const [qtyErrors, setQtyErrors] = useState({})
  const donorQtyBaselineRef = useRef({})
  const lastDetailDonationIdRef = useRef(null)

  const donationId = detail?.donationId || detail?.id || ''

  function getDonorRegisteredCeiling(item) {
    const id = item?.itemId
    const pledged = Number(item?.pledgedQty || 0)
    const baseline = id ? donorQtyBaselineRef.current[id] : undefined
    const cap = Math.max(Number.isFinite(baseline) ? baseline : 0, pledged)
    return cap > 0 ? cap : pledged
  }

  function getParsedDraftQty(item) {
    const raw = qtyDrafts[item.itemId]
    if (raw === '' || raw == null) return Number(item?.pledgedQty || 0)
    const n = Number(String(raw).trim())
    return Number.isFinite(n) ? n : NaN
  }

  useEffect(() => {
    if (!donationId) return

    if (lastDetailDonationIdRef.current !== donationId) {
      donorQtyBaselineRef.current = {}
      lastDetailDonationIdRef.current = donationId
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
    donationId,
    items.map((i) =>
      [
        i.itemId,
        i.pledgedQty,
        i.registeredQty,
        i.receivedQty,
        i.missingQty,
        i.progressPercent,
        i.adminLineStatus,
      ].join(':'),
    ).join('|'),
  ])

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
      return
    }
    const nextQty = getSafeDraftQty(item, true)
    if (nextQty === currentQty) return
    confirm({
      title: 'Xác nhận thay đổi số lượng',
      message: `Đổi số lượng đăng ký từ ${formatQty(currentQty)} xuống ${formatQty(nextQty)}?`,
      confirmText: 'Xác nhận cập nhật',
      onConfirm: () => onSaveQty(item.itemId, nextQty),
    })
  }

  function handleItemPrimaryAction(item) {
    const current = itemUiFromPayload(item)
    if (current === 'CONFIRMED' || current === 'REJECTED') return

    if (current === 'PENDING') {
      confirm({
        title: 'Duyệt hạng mục',
        message: `Xác nhận duyệt hạng mục "${item.itemName}"?`,
        confirmText: 'Duyệt hạng mục',
        onConfirm: () => onApproveItem(item.itemId),
      })
      return
    }

    if (current === 'APPROVED') {
      const slipShipping = isShippingStatus(statusCode)
      const donorSentLine = lineDonorShipConfirmed(item)
      if (!slipShipping && !donorSentLine) return
      confirm({
        title: 'Xác nhận đã nhận',
        message: `Xác nhận hạng mục "${item.itemName}" đã tiếp nhận xong?`,
        confirmText: 'Xác nhận đã nhận',
        onConfirm: () => onConfirmItem(item.itemId),
      })
    }
  }

  function rejectSingleItem(item) {
    const currentQty = Number(item?.pledgedQty || 0)
    if (currentQty <= 0 || isSavingQty) return
    confirm({
      title: 'Xác nhận từ chối hạng mục',
      message: `Bạn có chắc muốn từ chối "${item.itemName}"?`,
      confirmText: 'Từ chối hạng mục',
      tone: 'danger',
      onConfirm: () => onRejectItem(item.itemId),
    })
  }

  if (!items.length) {
    return (
      <div className="donation-items-review">
        <div className="empty">Chưa có hạng mục trong phiếu.</div>
      </div>
    )
  }

  return (
    <div className="donation-items-review">
    <article className="card">
      <div className="card-head">
        <h2>Hạng mục trong phiếu và tiến độ từng hạng mục</h2>
        {showApproveAll && hasNonCashItems ? (
          <button
            type="button"
            className="btn primary"
            onClick={onApproveAll}
            disabled={!canApproveAll || isUpdatingLine}
          >
            Duyệt tất cả hạng mục đạt yêu cầu
          </button>
        ) : null}
      </div>
      <div className="items">
        {items.map((item) => {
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
          const isQtyInputDisabled = currentQty <= 0 || isSavingQty
          const itemUiState = itemUiFromPayload(item)
          const isItemApproved = ['APPROVED', 'CONFIRMED'].includes(itemUiState)
          const canItemConfirm =
            itemUiState === 'APPROVED'
            && (isShippingStatus(statusCode) || lineDonorShipConfirmed(item))
          const isItemShipping = canItemConfirm && !isCompleted
          const isItemConfirmed = itemUiState === 'CONFIRMED'
          const isItemRejected = itemUiState === 'REJECTED'
          const itemPrimaryLabel = itemUiState === 'PENDING' ? '✔ Duyệt' : '✔ Đã nhận'

          return (
            <div className="item" key={item.itemId}>
              <div className="item-top">
                <div>
                  <div className="item-title">{item.itemName}</div>
                </div>
                <span className="status pending">
                  {isCash ? 'Đã ghi nhận' : itemHeaderStatusLabel(item, statusCode)}
                </span>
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
                                <abbr className="qty-over-cap-star" title="Tối đa bằng số lượng đăng ký">*</abbr>
                              ) : null}
                              {item.unit ? <span className="unit">{item.unit}</span> : null}
                            </div>
                            <button
                              type="button"
                              className="qty-save-btn"
                              onClick={() => confirmAndSaveQty(item)}
                              disabled={
                                isSavingQty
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
                      <div className={`item-stepper-node ${isItemShipping ? 'active' : isItemConfirmed ? 'done' : ''}`}>
                        <div className="item-stepper-dot" /><span>Đang gửi</span>
                      </div>
                      <div className={`item-stepper-node ${isItemConfirmed ? 'done' : ''}`}><div className="item-stepper-dot" /><span>Đã nhận</span></div>
                    </div>
                  </div>
                  <div className="actions">
                    <button
                      className="action-btn no"
                      type="button"
                      onClick={() => rejectSingleItem(item)}
                      disabled={isCompleted || isSavingQty || Number(item.pledgedQty || 0) <= 0 || isItemRejected || isItemConfirmed}
                    >
                      ✖ Từ chối
                    </button>
                    <button
                      className="action-btn ok"
                      type="button"
                      onClick={() => handleItemPrimaryAction(item)}
                      disabled={
                        isSavingQty
                        || isUpdatingLine
                        || isItemRejected
                        || isItemConfirmed
                        || (itemUiState === 'APPROVED' && !isItemShipping)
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
    </div>
  )
}

DonationItemsReviewSection.propTypes = {
  detail: PropTypes.shape({
    donationId: PropTypes.string,
    id: PropTypes.string,
    statusCode: PropTypes.string,
    items: PropTypes.array,
  }).isRequired,
  onApproveAll: PropTypes.func,
  onSaveQty: PropTypes.func.isRequired,
  onApproveItem: PropTypes.func.isRequired,
  onConfirmItem: PropTypes.func.isRequired,
  onRejectItem: PropTypes.func.isRequired,
  isSavingQty: PropTypes.bool,
  isUpdatingLine: PropTypes.bool,
  requestConfirm: PropTypes.func,
  showApproveAll: PropTypes.bool,
}

DonationItemsReviewSection.defaultProps = {
  onApproveAll: undefined,
  isSavingQty: false,
  isUpdatingLine: false,
  requestConfirm: undefined,
  showApproveAll: true,
}
