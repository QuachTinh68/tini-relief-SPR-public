import PropTypes from 'prop-types'

const STEP = ['Đăng ký', 'Duyệt', 'Đang gửi', 'Đã nhận']

function normalizeNeedKey(value) {
  return String(value || '').trim().toLowerCase()
}

function validateQtyDraft(rawValue, ceilingQty) {
  const safeCeiling = Number(ceilingQty || 0)
  if (!Number.isFinite(safeCeiling) || safeCeiling <= 0) {
    return 'Số lượng đăng ký hiện tại bằng 0, không thể chỉnh.'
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

function isShippingStatus(code) {
  const st = String(code || '').toUpperCase()
  return st === 'RECEIVED_PENDING_CONFIRM'
}

function itemUiFromPayload(item) {
  const qty = Number(item?.pledged ?? item?.pledgedQty ?? 0)
  if (qty <= 0) return 'REJECTED'
  const raw = String(item?.adminLineStatus ?? item?.admin_line_status ?? 'PENDING').toUpperCase()
  if (raw === 'CONFIRMED') return 'CONFIRMED'
  if (raw === 'APPROVED') return 'APPROVED'
  if (raw === 'REJECTED') return 'REJECTED'
  return 'PENDING'
}

function itemStepIndex(item, donationStatus) {
  const ui = itemUiFromPayload(item)
  if (ui === 'REJECTED') return 1
  if (ui === 'PENDING') return 1
  if (ui === 'APPROVED') {
    const donorSent = Boolean(item?.donorShipConfirmedAt ?? item?.donor_ship_confirmed_at)
    if (donorSent || isShippingStatus(donationStatus)) return 3
    return 2
  }
  if (ui === 'CONFIRMED') return 4
  return 1
}

function itemModeMeta(item, donationStatus) {
  const ui = itemUiFromPayload(item)
  const donorSent = Boolean(item?.donorShipConfirmedAt ?? item?.donor_ship_confirmed_at)
  if (ui === 'REJECTED') return { label: 'Từ chối', cls: 'status-red' }
  if (ui === 'CONFIRMED') return { label: 'Đã nhận', cls: 'status-green' }
  if (ui === 'APPROVED' && (donorSent || isShippingStatus(donationStatus))) return { label: 'Đang gửi', cls: 'status-amber' }
  if (ui === 'APPROVED') return { label: 'Đã duyệt', cls: 'status-purple' }
  return { label: 'Chờ duyệt', cls: 'status-blue' }
}

export default function AssignedDetailPanel({
  detail,
  campaignDetail,
  acceptedValues,
  onBack,
  onApproveAll,
  onUpdateAccepted,
  onSaveApproved,
  onApproveItem,
  onConfirmItem,
  onRejectItem,
}) {
  if (!detail) return null
  const needs = Array.isArray(campaignDetail?.needs) ? campaignDetail.needs : []
  const needsByName = new Map(needs.map((n) => [normalizeNeedKey(n?.name), n]))
  return (
    <section className="panel">
      <div className="section-head">
        <div><h2>Chi tiết {detail.id}</h2><p>{detail.donor} · {detail.campaignName}</p></div>
        <button type="button" className="btn btn-light" onClick={onBack}>Quay lại danh sách</button>
      </div>
      <div className="ticket-grid">
        <div className="ticket-field"><span>Người đóng góp</span><strong>{detail.donor} {detail.phone ? `· ${detail.phone}` : ''}</strong></div>
        <div className="ticket-field"><span>Ngày tạo</span><strong>{new Date(detail.createdAt).toLocaleString('vi-VN')}</strong></div>
        <div className="ticket-field"><span>Chiến dịch</span><strong>{detail.campaignName}</strong></div>
        <div className="ticket-field"><span>Điểm tập kết</span><strong>{detail.point || '—'}</strong></div>
      </div>
      <div className="notice blue"><strong>Phân quyền:</strong> Volunteer được ghi số lượng thực nhận, tình trạng hàng, minh chứng và có thể xác nhận hoàn tất phiếu tương tự luồng Admin.</div>
      <div className="section-head" style={{ marginTop: 12 }}><h2>Hạng mục đóng góp</h2><button type="button" className="btn btn-light btn-sm" onClick={onApproveAll}>Duyệt tất cả</button></div>
      <div className="items">
      {detail.items.map((item) => (
        <article key={item.id} className="item">
          <div className="item-top">
            <div><div className="item-title">{item.name}</div><div className="item-meta">{item.note || ''}</div></div>
          </div>
          <div className="quantity-group">
            <div className="metrics">
              <div className="metric"><div className="k">Đã tiếp nhận</div><div className="v">{item.received} {item.unit}</div></div>
              <div className="metric"><div className="k">Còn thiếu</div><div className="v warn">{Math.max(0, item.pledged - item.received)} {item.unit}</div></div>
              <div className="metric">
                <div className="metric-stack">
                  <div><div className="metric-title">Số lượng</div><div className="metric-sub">Người ủng hộ đăng ký</div><div className="v">{item.pledged} {item.unit}</div></div>
                  <div>
                    <div className="metric-title">Đã duyệt</div>
                    <div className="metric-inline">
                      {(() => {
                        const ceiling = Number(item.pledged || 0)
                        const raw = acceptedValues[item.id] ?? item.accepted
                        const qtyLocked = itemUiFromPayload(item) !== 'PENDING'
                        const err = qtyLocked ? null : validateQtyDraft(raw, ceiling)
                        const hasError = Boolean(err)
                        return (
                          <>
                            <input
                              className={`qty-input ${hasError ? 'is-error' : ''}`}
                              value={raw}
                              onChange={(event) => {
                                if (qtyLocked) return
                                onUpdateAccepted(item.id, event.target.value)
                              }}
                              type="number"
                              min="1"
                              max={Math.max(1, ceiling)}
                              aria-invalid={hasError ? 'true' : 'false'}
                              title={err || ''}
                              disabled={qtyLocked}
                            />
                            <span className="unit">{item.unit}</span>
                            {!qtyLocked ? (
                              <button
                                type="button"
                                className="mini-btn solid"
                                onClick={() => onSaveApproved(item.id)}
                                disabled={hasError}
                                title={hasError ? err : 'Lưu'}
                              >
                                Lưu
                              </button>
                            ) : null}
                          </>
                        )
                      })()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="progress-wrap">
              {(() => {
                const received = Number(item.received ?? item.receivedQty ?? 0)
                const target = Number(item.required ?? item.requiredQty ?? item.pledged ?? item.pledgedQty ?? 0)
                const matchedNeed = needsByName.get(normalizeNeedKey(item.name))
                const needReceived = matchedNeed ? Number(matchedNeed.received ?? 0) : null
                const needTarget = matchedNeed ? Number(matchedNeed.target ?? 0) : null
                const pctByNeed =
                  matchedNeed && Number.isFinite(needReceived) && Number.isFinite(needTarget) && needTarget > 0
                    ? Math.round((needReceived / needTarget) * 100)
                    : null
                const pctRaw = Number(
                  pctByNeed ?? item.progressPercent ?? item.progress ?? (target > 0 ? Math.round((received / target) * 100) : 0),
                )
                const pct = Math.min(100, Math.max(0, Number.isFinite(pctRaw) ? pctRaw : 0))
                const mode = itemModeMeta(item, detail.status)
                return (
                  <>
                    <div className="progress-label">
                      <span>Tiến độ hạng mục</span>
                      <strong>{pct}%</strong>
                    </div>
                    <div className="progress">
                      <span style={{ width: `${pct}%` }} />
                    </div>
                  </>
                )
              })()}
            </div>
          </div>
          <div className="flow-row">
            <div className="item-stepper">
              <div className="item-stepper-title">Tiến trình hạng mục</div>
              {(() => {
                const step = itemStepIndex(item, detail.status)
                return (
                  <div className="item-stepper-track">
                    {STEP.map((label, idx) => (
                      <div
                        key={label}
                        className={`item-stepper-node ${idx + 1 < step ? 'done' : ''} ${idx + 1 === step ? 'active' : ''}`}
                      >
                        <div className="item-stepper-dot" />
                        <span>{label}</span>
                      </div>
                    ))}
                  </div>
                )
              })()}
            </div>
            <div className="actions">
              <button
                type="button"
                className="action-btn no"
                onClick={() => onRejectItem(item.id)}
                disabled={itemUiFromPayload(item) !== 'PENDING'}
              >
                ✖ Từ chối
              </button>
              {(() => {
                const ui = itemUiFromPayload(item)
                const donorSent = Boolean(item?.donorShipConfirmedAt ?? item?.donor_ship_confirmed_at)
                const canConfirm = ui === 'APPROVED' && (isShippingStatus(detail.status) || donorSent)

                if (ui === 'PENDING') {
                  return (
                    <button
                      type="button"
                      className="action-btn ok"
                      onClick={() => onApproveItem(item.id)}
                    >
                      ✔ Duyệt
                    </button>
                  )
                }

                if (canConfirm) {
                  return (
                    <button
                      type="button"
                      className="action-btn ok"
                      onClick={() => onConfirmItem(item.id)}
                    >
                      ✔ Đã nhận
                    </button>
                  )
                }

                return null
              })()}
            </div>
          </div>
        </article>
      ))}
      </div>
      <div className="drawer-foot" style={{ padding: '14px 0 0', borderTop: '1px solid rgba(15,23,42,.08)', marginTop: 14 }}><button type="button" className="btn btn-light" onClick={onBack}>Đóng</button></div>
    </section>
  )
}

AssignedDetailPanel.propTypes = {
  detail: PropTypes.object,
  campaignDetail: PropTypes.shape({
    needs: PropTypes.arrayOf(PropTypes.shape({
      name: PropTypes.string,
      target: PropTypes.number,
      received: PropTypes.number,
    })),
  }),
  acceptedValues: PropTypes.object,
  onBack: PropTypes.func.isRequired,
  onApproveAll: PropTypes.func.isRequired,
  onUpdateAccepted: PropTypes.func.isRequired,
  onSaveApproved: PropTypes.func.isRequired,
  onApproveItem: PropTypes.func.isRequired,
  onConfirmItem: PropTypes.func.isRequired,
  onRejectItem: PropTypes.func.isRequired,
}

AssignedDetailPanel.defaultProps = {
  detail: null,
  campaignDetail: null,
  acceptedValues: {},
}
