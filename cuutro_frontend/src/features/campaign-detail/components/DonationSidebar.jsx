import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'

import { CONFIG } from '../data/campaignDetailData'
import { buildQRUrl, formatMoney, sanitizeTransferText } from '../utils/campaignDetailUtils'
import DonationSummary from './DonationSummary'
import ResourceList from './ResourceList'
import { getAuthSession, onAuthSessionChange } from '../../auth/api/authStorage'
import { fetchCashPaymentStatus } from '../../donations/api/donationApi'
import { queryKeys } from '../../common/queryKeys'
import ToastMessage from '../../../components/shared/ToastMessage'

function DonationSidebar({ donation, needs = [], onCashVerified, onContributionSubmitted }) {
  const queryClient = useQueryClient()
  const { tabs, cashNeeds } = useMemo(() => {
    const safeNeeds = Array.isArray(needs) ? needs : []
    if (!safeNeeds.length) return { tabs: [], cashNeeds: [] }

    const hasCash = safeNeeds.some((need) => need?.actions?.some((a) => a?.mode === 'cash'))
    const hasGoods = safeNeeds.some((need) => need?.actions?.some((a) => a?.mode === 'goods'))
    const hasVehicle = safeNeeds.some((need) => need?.actions?.some((a) => a?.mode === 'vehicle'))

    const nextTabs = []
    if (hasCash) nextTabs.push({ key: 'cash', label: 'Tiền mặt', mode: 'cash' })
    if (hasGoods) nextTabs.push({ key: 'goods', label: 'Hiện vật', mode: 'goods' })
    if (hasVehicle) nextTabs.push({ key: 'vehicle', label: 'Phương tiện', mode: 'vehicle' })

    // Không phụ thuộc vào need.kind vì backend/frontend có thể map khác,
    // chỉ cần need có action mode=cash là coi như hạng mục tiền mặt hợp lệ.
    const nextCashNeeds = safeNeeds
      .filter((n) => n?.actions?.some((a) => a?.mode === 'cash') && n?.id)
      .map((n) => ({ id: n.id, label: n.name || 'Tiền mặt' }))

    return { tabs: nextTabs, cashNeeds: nextCashNeeds }
  }, [needs])

  const [activeTab, setActiveTab] = useState(() => tabs[0]?.key ?? '')
  const [cashNeedId, setCashNeedId] = useState(() => cashNeeds[0]?.id ?? '')
  const [authSession, setAuthSession] = useState(() => getAuthSession())
  const isLoggedIn = Boolean(authSession?.refreshToken)
  const user = authSession?.user

  const [guestName, setGuestName] = useState('')
  const [guestPhone, setGuestPhone] = useState('')
  const [guestEmail, setGuestEmail] = useState('')

  const [cashModal, setCashModal] = useState({
    open: false,
    amount: 0,
    content: '',
    qrSrc: '',
    donationId: null,
  })

  const [toast, setToast] = useState(null)
  const handledVerifiedDonationRef = useRef(null)
  const modeByTabKey = useMemo(() => new Map(tabs.map((tab) => [tab.key, tab.mode])), [tabs])
  const keyByMode = useMemo(() => new Map(tabs.map((tab) => [tab.mode, tab.key])), [tabs])
  const activeModeFromTab = modeByTabKey.get(activeTab)
  const effectiveMode = useMemo(() => {
    if (!tabs.length) return ''
    if (keyByMode.has(donation.activeMode)) return donation.activeMode
    if (activeModeFromTab && keyByMode.has(activeModeFromTab)) return activeModeFromTab
    return tabs[0].mode
  }, [activeModeFromTab, donation.activeMode, keyByMode, tabs])

  useEffect(() => {
    if (!tabs.length) {
      setActiveTab('')
      return
    }

    setActiveTab((current) => (tabs.some((tab) => tab.key === current) ? current : tabs[0].key))
  }, [tabs])

  useEffect(() => {
    if (!tabs.length) return
    if (donation.activeMode === effectiveMode) return
    donation.setActiveMode(effectiveMode)
  }, [donation.activeMode, donation.setActiveMode, effectiveMode, tabs])

  useEffect(() => {
    if (!tabs.length) return
    const matchedTab = tabs.find((tab) => tab.mode === effectiveMode)
    const nextKey = matchedTab?.key || tabs[0].key
    setActiveTab((current) => (current === nextKey ? current : nextKey))
  }, [effectiveMode, tabs])

  useEffect(() => {
    setCashNeedId((current) => (cashNeeds.some((n) => n.id === current) ? current : cashNeeds[0]?.id ?? ''))
  }, [cashNeeds])

  useEffect(() => onAuthSessionChange(setAuthSession), [])

  useEffect(() => {
    if (!isLoggedIn) return
    if (String(donation.donorNameInput || '').trim()) return
    const fallback = (user?.fullName || user?.email || '').trim()
    if (!fallback) return
    donation.setDonorNameInput(fallback)
  }, [donation, isLoggedIn, user?.email, user?.fullName])

  const { data: cashStatus } = useQuery({
    queryKey: queryKeys.cashPaymentStatus(cashModal.donationId),
    queryFn: () => fetchCashPaymentStatus(cashModal.donationId),
    enabled: Boolean(cashModal.open && cashModal.donationId),
    refetchInterval: 3000,
    retry: 0,
  })

  function closeCashModal() {
    const donationId = cashModal.donationId
    setCashModal({ open: false, amount: 0, content: '', qrSrc: '', donationId: null })
    if (donationId) {
      queryClient.removeQueries({ queryKey: queryKeys.cashPaymentStatus(donationId), exact: true })
    }
  }

  useEffect(() => {
    if (!cashModal.open || !cashModal.donationId) return
    handledVerifiedDonationRef.current = null
  }, [cashModal.open, cashModal.donationId])

  useEffect(() => {
    if (!cashModal.open || !cashModal.donationId) return
    const paymentStatus = String(cashStatus?.paymentStatus || '').toUpperCase()
    if (paymentStatus !== 'VERIFIED') return
    if (handledVerifiedDonationRef.current === cashModal.donationId) return
    handledVerifiedDonationRef.current = cashModal.donationId

    closeCashModal()
    if (typeof donation.resetCashContributionForm === 'function') {
      donation.resetCashContributionForm()
    }
    if (typeof onCashVerified === 'function') {
      onCashVerified()
    }
    setToast({
      variant: 'success',
      title: 'Chuyển khoản thành công',
      message: 'Giao dịch đã được xác nhận. Cảm ơn bạn đã đồng hành.',
      durationMs: 4000,
    })
  }, [cashModal.open, cashModal.donationId, cashStatus?.paymentStatus, closeCashModal, donation, onCashVerified])

  async function onCashDonateClick() {
    const amount = Number(donation.amountInput || 0)
    if (amount <= 0) {
      window.alert('Vui lòng nhập số tiền hợp lệ.')
      return
    }

    const effectiveNeedId = cashNeedId || cashNeeds[0]?.id
    if (!effectiveNeedId) {
      window.alert('Vui lòng chọn hạng mục tiền mặt.')
      return
    }

    const donorPart = isLoggedIn
      ? `USER:${user?.fullName || user?.email || 'logged'}`
      : `GUEST:${(guestName || '').trim()}|${(guestPhone || '').trim()}|${(guestEmail || '').trim()}`

    if (!isLoggedIn) {
      if (!guestName.trim() || !guestPhone.trim()) {
        window.alert('Vui lòng nhập Họ tên và Số điện thoại để liên hệ xác minh.')
        return
      }
    }

    const rawMessage = `${donorPart} | ${donation.cashPurpose || ''} ${donation.messageInput || ''}`.trim()
    const donorDisplayName = donation.anonymous
      ? null
      : (isLoggedIn ? (donation.donorNameInput || '').trim() : guestName.trim()) || null

    const donationId = await donation.registerCashContribution(effectiveNeedId, rawMessage, donorDisplayName)
    if (!donationId) return

    const ref = `TN${String(donationId).replaceAll('-', '').slice(0, 12).toUpperCase()}`
    const transferContent = sanitizeTransferText(`${ref} ${donation.cashPurpose || ''}`.trim()) || ref
    const qrSrc = buildQRUrl(amount, transferContent)

    setCashModal({ open: true, amount, content: transferContent, qrSrc, donationId })
  }

  async function onVehicleRegisterClick() {
    const ok = await donation.registerVehicleContribution()
    if (!ok) return
    if (typeof donation.resetVehicleContributionForm === 'function') {
      donation.resetVehicleContributionForm()
    }
    if (typeof onContributionSubmitted === 'function') onContributionSubmitted()
    setToast({
      variant: 'success',
      title: 'Đăng ký phương tiện thành công',
      message: 'Thông tin đã được ghi nhận. Bạn có thể theo dõi trong "Ủng hộ của tôi".',
      durationMs: 4000,
    })
  }

  async function onGoodsRegisterClick() {
    const ok = await donation.registerGoodsContribution()
    if (!ok) return
    if (typeof onContributionSubmitted === 'function') onContributionSubmitted()
    setToast({
      variant: 'success',
      title: 'Đăng ký hiện vật thành công',
      message: 'Thông tin đã được ghi nhận. Bạn có thể theo dõi trong "Ủng hộ của tôi".',
      durationMs: 4000,
    })
  }

  return (
    <aside className="cd-aside" id="help">
      <section className="cd-card cd-donation-card">
        {tabs.length ? (
          <>
            <h3>Đóng góp theo hạng mục</h3>

            <div
              className={`cd-mode-tabs cd-mode-tabs--cols-${
                tabs.length === 4 ? 2 : Math.min(3, Math.max(1, tabs.length))
              }`}
              id="join"
            >
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  className={`cd-mode-btn ${activeTab === tab.key ? 'active' : ''}`}
                  onClick={() => {
                    setActiveTab(tab.key)
                    donation.openNeedDonate(tab.mode)
                  }}
                >
                  <span className="cd-mode-btn__label">{tab.label}</span>
                </button>
              ))}
            </div>
          </>
        ) : null}

        {tabs.some((tab) => tab.key === 'cash') && effectiveMode === 'cash' ? (
          <div className="cd-panel cd-panel--cash">
            <div className="cd-panel__scroll">
              {cashNeeds.length ? (
                <div className="cd-field">
                  <label htmlFor="cashNeedId">Hạng mục tiền mặt</label>
                  <select
                    id="cashNeedId"
                    value={cashNeedId || cashNeeds[0]?.id || ''}
                    onChange={(event) => setCashNeedId(event.target.value)}
                    disabled={cashNeeds.length === 1}
                  >
                    {cashNeeds.map((need) => (
                      <option key={need.id} value={need.id}>
                        {need.label}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}

              <div className="cd-field cd-field--check">
                <label className="cd-check">
                  <input
                    type="checkbox"
                    checked={Boolean(donation.anonymous)}
                    onChange={(event) => donation.setAnonymous(event.target.checked)}
                  />
                  <span>Ủng hộ ẩn danh</span>
                </label>
              </div>

              {!isLoggedIn ? (
                <div className="cd-guest-grid">
                  <div className="cd-field">
                    <label htmlFor="guestName">Họ và tên</label>
                    <input
                      id="guestName"
                      type="text"
                      placeholder="Nhập họ tên"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                    />
                  </div>
                  <div className="cd-field">
                    <label htmlFor="guestPhone">Số điện thoại</label>
                    <input
                      id="guestPhone"
                      type="tel"
                      placeholder="Nhập số điện thoại"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                    />
                  </div>
                  <div className="cd-field">
                    <label htmlFor="guestEmail">Email (tuỳ chọn)</label>
                    <input
                      id="guestEmail"
                      type="email"
                      placeholder="Nhập email"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                    />
                  </div>
                </div>
              ) : (
                <div className="cd-field">
                  <label htmlFor="donorNameInput">Người ủng hộ</label>
                  <input
                    id="donorNameInput"
                    type="text"
                    value={donation.anonymous ? 'Ẩn danh' : donation.donorNameInput}
                    disabled={Boolean(donation.anonymous)}
                    onChange={(e) => donation.setDonorNameInput(e.target.value)}
                  />
                </div>
              )}

              <div className="cd-amount-grid">
                {[200000, 500000, 1000000, 2000000].map((amount) => (
                  <button
                    key={amount}
                    type="button"
                    className={`cd-amount-btn ${Number(donation.amountInput) === amount ? 'active' : ''}`}
                    onClick={() => donation.setAmountInput(amount)}
                  >
                    {formatMoney(amount)}
                  </button>
                ))}
              </div>

              <div className="cd-field">
                <label htmlFor="amountInput">Số tiền tùy chỉnh</label>
                <input
                  id="amountInput"
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={donation.amountInput}
                  onChange={(event) => donation.setAmountInput(event.target.value)}
                />
              </div>

              <div className="cd-field">
                <label htmlFor="messageInput">Lời nhắn</label>
                <textarea
                  id="messageInput"
                  value={donation.messageInput}
                  onChange={(event) => donation.setMessageInput(event.target.value)}
                />
              </div>
            </div>

            <div className="cd-panel__cta">
              <button
                type="button"
                className="cd-btn cd-btn--primary cd-btn--block"
                onClick={onCashDonateClick}
              >
                Ủng hộ
              </button>
            </div>
          </div>
        ) : null}

        {tabs.some((tab) => tab.key === 'goods') && effectiveMode === 'goods' ? (
          <div className="cd-panel">
            <ResourceList
              items={donation.goodsItems}
              onItemChange={donation.updateGoodsItem}
            />

            <div className="cd-field">
              <label htmlFor="goodsCustom">Hiện vật khác</label>
              <textarea
                id="goodsCustom"
                placeholder="Ví dụ: bao gạo đóng sẵn, gạo nếp, gạo tẻ..."
                value={donation.goodsCustom}
                onChange={(event) => donation.setGoodsCustom(event.target.value)}
              />
            </div>

            <DonationSummary title="Tóm tắt đóng góp hiện vật" items={donation.goodsSummary} />

            <button type="button" className="cd-btn cd-btn--primary cd-btn--block" onClick={onGoodsRegisterClick}>
              Đăng ký hiện vật
            </button>
          </div>
        ) : null}

        {tabs.some((tab) => tab.key === 'vehicle') && effectiveMode === 'vehicle' ? (
          <div className="cd-panel">
            <ResourceList
              items={donation.vehicleItems}
              onItemChange={donation.updateVehicleItem}
            />

            <div className="cd-field">
              <label htmlFor="vehicleAttachment">Tệp đính kèm</label>
              <input
                key={donation.vehicleAttachmentResetKey}
                id="vehicleAttachment"
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={(event) => donation.setVehicleAttachment(event.target.files?.[0] ?? null)}
              />
            </div>

            <div className="cd-field">
              <label htmlFor="vehicleContact">Thông tin liên hệ</label>
              <input
                id="vehicleContact"
                type="text"
                placeholder="Số điện thoại / Zalo / Email"
                value={donation.vehicleContact}
                onChange={(event) => donation.setVehicleContact(event.target.value)}
              />
            </div>

            <DonationSummary title="Tóm tắt đăng ký phương tiện" items={donation.vehicleSummary} />

            <button type="button" className="cd-btn cd-btn--primary cd-btn--block" onClick={onVehicleRegisterClick}>
              Đăng ký phương tiện
            </button>
          </div>
        ) : null}

        {cashModal.open ? (
          <div
            className="cd-modal-backdrop"
            role="presentation"
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) {
                closeCashModal()
              }
            }}
          >
            <div className="cd-modal" role="dialog" aria-modal="true" aria-label="Thanh toán">
              <div className="cd-modal__header">
                <div className="cd-modal__title">Thanh toán</div>
                <button
                  type="button"
                  className="cd-modal__close"
                  aria-label="Đóng"
                  onClick={closeCashModal}
                >
                  ×
                </button>
              </div>

              <div className="cd-modal__body">
                <div className="cd-pay">
                  <div className="cd-pay__left">
                    <div className="cd-pay-row">
                      <span>Ngân hàng</span>
                      <strong>MBBank</strong>
                    </div>
                    <div className="cd-pay-row">
                      <span>Số tài khoản thiện nguyện</span>
                      <strong>{CONFIG.accountNo}</strong>
                    </div>
                    <div className="cd-pay-row">
                      <span>Chủ tài khoản</span>
                      <strong>{CONFIG.accountName}</strong>
                    </div>
                    <div className="cd-pay-row">
                      <span>Số tiền</span>
                      <strong>{new Intl.NumberFormat('vi-VN').format(cashModal.amount)} VND</strong>
                    </div>
                    <div className="cd-pay-row">
                      <span>Nội dung chuyển khoản</span>
                      <strong>{cashModal.content}</strong>
                    </div>
                    <div className="cd-pay-hint">
                      Vui lòng sao chép mã này vào nội dung chuyển khoản để chúng tôi nhận ra ủng hộ của bạn.
                    </div>
                  </div>

                  <div className="cd-pay__right">
                    <img className="cd-pay-qr" src={cashModal.qrSrc} alt="Mã VietQR" />
                    <div className="cd-pay-note">
                      Sử dụng ứng dụng ngân hàng hoặc ví hỗ trợ QR để quét mã.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <ToastMessage
          open={Boolean(toast)}
          variant={toast?.variant}
          title={toast?.title}
          message={toast?.message}
          durationMs={toast?.durationMs}
          position="top-right"
          showCountdown={false}
          onClose={() => setToast(null)}
        />

        <div className="cd-organizer" id="about">
          <div className="cd-avatar">CT</div>
          <div>
            <strong>Ban điều phối cứu trợ miền Trung</strong>
            <div className="cd-section-desc">
              Tiếp nhận tiền mặt, hiện vật, phương tiện và nguồn lực hỗ trợ.
            </div>
          </div>
        </div>
      </section>
    </aside>
  )
}

export default memo(DonationSidebar)
