import { useCallback, useEffect, useMemo, useState } from 'react'

import { VEHICLE_ATTACHMENT_LIMITS } from '../data/campaignDetailData'
import { buildQRUrl, createItems, sanitizeTransferText, sanitizeVndAmountInput } from '../utils/campaignDetailUtils'
import { createCashDonation, createGoodsDonation, createVehicleDonation } from '../../donations/api/donationApi'
import { getAuthSession } from '../../auth/api/authStorage'

function matchPreset(preset) {
  const request = (preset || '').toLowerCase()

  return (item) => {
    const key = (item.preset || '').toLowerCase()
    return key.includes(request) || request.includes(key)
  }
}

function buildItemStableKey(item) {
  return String(item?.needId || item?.preset || item?.label || '')
}

function mergeResourceDrafts(currentItems, nextResources) {
  const prevByKey = new Map((currentItems || []).map((item) => [buildItemStableKey(item), item]))
  return createItems(nextResources || []).map((next) => {
    const prev = prevByKey.get(buildItemStableKey(next))
    if (!prev) return next
    return {
      ...next,
      checked: Boolean(prev.checked),
      qty: Number(prev.qty || 0) > 0 ? Number(prev.qty) : next.qty,
    }
  })
}

export default function useCampaignDonation({ goodsResources = [], vehicleResources = [] } = {}) {
  const [campaignId, setCampaignId] = useState(null)
  const [activeMode, setActiveMode] = useState('cash')
  const [amountInput, setAmountInputState] = useState('500000')
  const [donorNameInput, setDonorNameInput] = useState('')

  const setAmountInput = useCallback((value) => {
    if (typeof value === 'number' && Number.isFinite(value)) {
      setAmountInputState(String(Math.max(0, Math.trunc(value))))
      return
    }
    setAmountInputState(sanitizeVndAmountInput(value))
  }, [])
  const [messageInput, setMessageInput] = useState('Ung ho dot 1')
  const [cashPurpose, setCashPurpose] = useState('Ho tro tien mat khan cap')
  const [goodsCustom, setGoodsCustom] = useState('')
  const [vehicleAttachments, setVehicleAttachments] = useState([])
  const [vehicleAttachmentResetKey, setVehicleAttachmentResetKey] = useState(0)
  const [vehicleContact, setVehicleContact] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [goodsItems, setGoodsItems] = useState(() => createItems(goodsResources))
  const [vehicleItems, setVehicleItems] = useState(() => createItems(vehicleResources))
  const [qrState, setQrState] = useState({
    amount: 500000,
    message: 'Ho tro tien mat khan cap Ung ho dot 1',
  })

  const updateGroup = useCallback((setter, index, key, value) => {
    setter((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [key]: value } : item,
      ),
    )
  }, [])

  const updateGoodsItem = useCallback((index, key, value) => {
    updateGroup(setGoodsItems, index, key, value)
  }, [updateGroup])

  const updateVehicleItem = useCallback((index, key, value) => {
    updateGroup(setVehicleItems, index, key, value)
  }, [updateGroup])

  useEffect(() => {
    setGoodsItems((current) => mergeResourceDrafts(current, goodsResources))
  }, [goodsResources])

  useEffect(() => {
    setVehicleItems((current) => mergeResourceDrafts(current, vehicleResources))
  }, [vehicleResources])

  const selectedGoods = useMemo(
    () => goodsItems.filter((item) => item.checked && Number(item.qty) > 0),
    [goodsItems],
  )
  const selectedVehicle = useMemo(
    () => vehicleItems.filter((item) => item.checked && Number(item.qty) > 0),
    [vehicleItems],
  )

  const qrPayload = useMemo(() => {
    const amount = activeMode === 'cash' ? Number(amountInput || 0) : Number(qrState.amount || 0)
    const message = activeMode === 'cash' ? `${cashPurpose} ${messageInput}`.trim() : qrState.message
    const safeMessage = sanitizeTransferText(message) || 'UNGHO CUUTRO'

    return {
      amount,
      message: safeMessage,
      src: buildQRUrl(amount, safeMessage),
    }
  }, [activeMode, amountInput, cashPurpose, messageInput, qrState])

  const goodsSummary = useMemo(() => {
    if (!selectedGoods.length && !goodsCustom.trim()) {
      return [{ label: 'Chưa chọn hạng mục', value: 'Chưa có' }]
    }

    const lines = selectedGoods.map((item) => {
      return {
        label: `${item.label} - ${item.qty} ${item.unit}`,
        value: 'Đăng ký hiện vật',
      }
    })

    if (goodsCustom.trim()) {
      lines.push({ label: goodsCustom.trim(), value: 'Hiện vật khác' })
    }

    return lines
  }, [goodsCustom, selectedGoods])

  const vehicleSummary = useMemo(() => {
    if (!selectedVehicle.length) {
      return [{ label: 'Chưa chọn hạng mục', value: 'Chưa có' }]
    }

    return selectedVehicle.map((item) => ({
      label: `${item.label} - ${item.qty} ${item.unit}`,
      value: 'Đăng ký',
    }))
  }, [selectedVehicle])

  const openNeedDonate = useCallback((mode, preset) => {
    setActiveMode(mode)
    document.getElementById('help')?.scrollIntoView({ behavior: 'smooth', block: 'start' })

    if (mode === 'cash') {
      setCashPurpose(preset || 'Ung ho')
      return
    }

    if (!preset) {
      if (mode === 'goods') {
        setGoodsItems((current) => current.map((item) => ({ ...item, checked: false })))
      }
      if (mode === 'vehicle') {
        setVehicleItems((current) => current.map((item) => ({ ...item, checked: false })))
      }
      return
    }

    const matches = matchPreset(preset)

    if (mode === 'goods') {
      setGoodsItems((current) => current.map((item) => ({ ...item, checked: matches(item) })))
    }

    if (mode === 'vehicle') {
      setVehicleItems((current) => current.map((item) => ({ ...item, checked: matches(item) })))
    }
  }, [])

  const prepareCashQR = useCallback(() => {
    setActiveMode('cash')
    setQrState({
      amount: Number(amountInput || 0),
      message: `${cashPurpose} ${messageInput}`.trim(),
    })
  }, [amountInput, cashPurpose, messageInput])

  const registerCashContribution = useCallback(async (needId, extraMessage, donorDisplayName = null) => {
    if (!campaignId || !needId) {
      window.alert('Thiếu thông tin chiến dịch hoặc hạng mục tiền mặt.')
      return
    }
    const session = getAuthSession()
    const withAuth = Boolean(session?.refreshToken)
    try {
      const res = await createCashDonation(
        {
          campaignId,
          needId,
          anonymous,
          donorDisplayName: anonymous ? null : donorDisplayName,
          message: extraMessage || `${cashPurpose} ${messageInput}`.trim(),
          amount: Number(amountInput || 0),
        },
        { skipAuth: !withAuth },
      )
      return res?.donationId
    } catch (err) {
      window.alert(err?.message || 'Không thể gửi ủng hộ tiền mặt.')
    }
  }, [amountInput, anonymous, campaignId, cashPurpose, messageInput])

  const resetCashContributionForm = useCallback(() => {
    setAmountInputState('500000')
    setMessageInput('Ung ho dot 1')
    setCashPurpose('Ho tro tien mat khan cap')
  }, [])

  const registerGoodsContribution = useCallback(async () => {
    if (!selectedGoods.length && !goodsCustom.trim()) {
      window.alert('Bạn chưa chọn phần hiện vật thật cần đăng ký.')
      return false
    }
    if (!campaignId) {
      window.alert('Thiếu thông tin chiến dịch hoặc hạng mục cần đóng góp.')
      return false
    }
    const session = getAuthSession()
    if (!session?.refreshToken) {
      window.alert('Bạn cần đăng nhập để đăng ký hiện vật (để xác minh và theo dõi tiến độ).')
      return false
    }

    try {
      const items = selectedGoods.map((item) => ({
        needId: item.needId,
        qty: Number(item.qty || 0),
        unit: item.unit,
        note: item.label,
      }))
      if (goodsCustom.trim()) {
        const firstNeedId = items[0]?.needId
        if (!firstNeedId) {
          window.alert('Vui lòng chọn ít nhất 1 hạng mục hiện vật để gắn hiện vật khác vào.')
          return false
        }
        items.push({
          needId: firstNeedId,
          qty: 1,
          unit: 'gói',
          note: goodsCustom.trim(),
        })
      }
      await createGoodsDonation({
        campaignId,
        anonymous,
        message: messageInput,
        items,
      })
      return true
    } catch (err) {
      window.alert(err?.message || 'Không thể gửi đăng ký hiện vật.')
      return false
    }
  }, [anonymous, campaignId, goodsCustom, messageInput, selectedGoods])

  const registerVehicleContribution = useCallback(async () => {
    if (!selectedVehicle.length) {
      window.alert('Bạn chưa chọn phương tiện / nhiên liệu để đăng ký trực tiếp.')
      return false
    }
    if (!campaignId) {
      window.alert('Thiếu thông tin chiến dịch hoặc hạng mục cần đóng góp.')
      return false
    }
    const session = getAuthSession()
    if (!session?.refreshToken) {
      window.alert('Bạn cần đăng nhập để đăng ký phương tiện/tài sản/dịch vụ.')
      return false
    }

    try {
      const items = selectedVehicle.map((item) => ({
        needId: item.needId,
        qty: Number(item.qty || 0),
        unit: item.unit,
        note: item.label,
      }))
      const metaNotes = []
      if (vehicleContact.trim()) metaNotes.push(`Liên hệ: ${vehicleContact.trim()}`)
      if (vehicleAttachments.length) {
        metaNotes.push(
          `Tệp đính kèm (${vehicleAttachments.length}): ${vehicleAttachments.map((f) => f.name).join(', ')}`,
        )
      }
      await createVehicleDonation({
        campaignId,
        anonymous,
        message: [messageInput, ...metaNotes].filter(Boolean).join(' | '),
        items,
      })
      return true
    } catch (err) {
      window.alert(err?.message || 'Không thể gửi đăng ký phương tiện.')
      return false
    }
  }, [anonymous, campaignId, messageInput, selectedVehicle, vehicleAttachments, vehicleContact])

  const resetVehicleContributionForm = useCallback(() => {
    setVehicleItems(createItems(vehicleResources))
    setVehicleContact('')
    setVehicleAttachments([])
    setVehicleAttachmentResetKey((v) => v + 1)
  }, [vehicleResources])

  const appendVehicleAttachments = useCallback((fileList) => {
    const batch = Array.from(fileList ?? []).filter((f) => f instanceof File)
    if (!batch.length) return

    const { maxFiles, maxBytesPerFile } = VEHICLE_ATTACHMENT_LIMITS
    const maxMb = maxBytesPerFile / (1024 * 1024)

    setVehicleAttachments((prev) => {
      const next = [...prev]
      for (const file of batch) {
        if (next.length >= maxFiles) {
          window.alert(`Chỉ được đính kèm tối đa ${maxFiles} tệp.`)
          break
        }
        if (file.size > maxBytesPerFile) {
          window.alert(`Tệp "${file.name}" vượt quá ${maxMb} MB (giới hạn mỗi tệp).`)
          continue
        }
        next.push(file)
      }
      return next.length === prev.length ? prev : next
    })
  }, [])

  const removeVehicleAttachmentAt = useCallback((index) => {
    setVehicleAttachments((prev) => prev.filter((_, i) => i !== index))
  }, [])

  const clearVehicleAttachments = useCallback(() => {
    setVehicleAttachments([])
    setVehicleAttachmentResetKey((v) => v + 1)
  }, [])

  return {
    campaignId,
    activeMode,
    amountInput,
    donorNameInput,
    anonymous,
    cashPurpose,
    goodsCustom,
    goodsItems,
    goodsSummary,
    messageInput,
    prepareCashQR,
    qrPayload,
    registerCashContribution,
    resetCashContributionForm,
    registerGoodsContribution,
    registerVehicleContribution,
    resetVehicleContributionForm,
    appendVehicleAttachments,
    removeVehicleAttachmentAt,
    clearVehicleAttachments,
    setAnonymous,
    setCampaignId,
    setActiveMode,
    setAmountInput,
    setDonorNameInput,
    setCashPurpose,
    setGoodsCustom,
    setMessageInput,
    setVehicleContact,
    updateGoodsItem,
    updateVehicleItem,
    vehicleAttachments,
    vehicleAttachmentResetKey,
    vehicleContact,
    vehicleItems,
    vehicleSummary,
    openNeedDonate,
  }
}
