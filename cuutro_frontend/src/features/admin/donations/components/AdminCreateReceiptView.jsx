import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import CreateReceiptForm from '../../../../components/history/ui/volunteer-receipts/CreateReceiptForm'
import { resolveClientErrorMessage } from '../../../common/utils/apiError'
import { buildOnsiteDonationPayload, validateOnsiteDonationForm } from '../../../history/volunteer-receipts/utils/onsiteDonationForm'
import { authFetchJson } from '../../../auth/api/authHttp'
import { fetchCampaignsPage } from '../../../admin/campaigns/api/adminCampaignsApi'
import { fetchAdminStagingPoints } from '../../../history/staging-points/api/stagingPointsApi'

function newItem() {
  return {
    clientId: `${Date.now()}-${Math.random()}`,
    kind: 'ITEM',
    needId: '',
    vatPhamId: '',
    name: '',
    unit: '',
    mode: 'DONATE',
    expectedReturnAt: '',
    receivedQty: '1',
    conditionNote: '',
  }
}

function createAdminOnsiteDonation(payload) {
  // Reuse volunteer endpoint (backend allows admin now).
  return authFetchJson('/api/volunteer/onsite-donations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

function mapNeedOptionsFromAdminNeeds(rows) {
  const list = Array.isArray(rows) ? rows : []
  return list
    .map((n) => ({
      needId: n?.id ? String(n.id) : '',
      kind: String(n?.kind || '').toUpperCase(),
      vatPhamId: '',
      name: String(n?.name || '').trim(),
      unit: String(n?.unit || '').trim(),
      suggestedCashAmount: n?.requiredAmount != null ? Number(n.requiredAmount || 0) : null,
    }))
    .filter((n) => n.needId && n.kind && n.name)
}

function fetchAdminCampaignNeedsForReceipt(campaignId) {
  return authFetchJson(`/api/admin/campaigns/${campaignId}/needs`, { method: 'GET' })
}

export default function AdminCreateReceiptView({ onBack, defaultCampaignId }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const [submitError, setSubmitError] = useState('')

  const [form, setForm] = useState(() => ({
    campaignId: defaultCampaignId || '',
    pointId: '',
    donorName: '',
    donorPhone: '',
    receivedAt: '',
    note: '',
    items: [newItem()],
  }))

  const campaignsQuery = useQuery({
    queryKey: ['admin', 'donations', 'create', 'campaign-options'],
    queryFn: async () => {
      const data = await fetchCampaignsPage({ status: undefined, category: undefined, search: undefined, page: 0, size: 200 })
      const content = Array.isArray(data?.content) ? data.content : []
      return content
        .map((c) => ({ campaignId: String(c?.id || ''), name: c?.title || '—' }))
        .filter((c) => c.campaignId)
    },
  })

  const pointsQuery = useQuery({
    queryKey: ['admin', 'donations', 'create', 'point-options', form.campaignId],
    enabled: Boolean(form.campaignId),
    queryFn: async () => {
      const data = await fetchAdminStagingPoints({ campaignId: form.campaignId, q: '', page: 0, size: 200 })
      const items = Array.isArray(data?.items) ? data.items : []
      return items
        .map((p) => ({ pointId: String(p?.id || ''), name: p?.name || '—' }))
        .filter((p) => p.pointId)
    },
  })

  const needsQuery = useQuery({
    // Admin needs must come from /admin/campaigns/:id/needs (nhu_cau.id), not request-needs.
    queryKey: ['admin', 'donations', 'create', 'receipt-campaign-needs', form.campaignId],
    enabled: Boolean(form.campaignId),
    queryFn: () => fetchAdminCampaignNeedsForReceipt(form.campaignId),
  })

  const campaignOptions = useMemo(() => campaignsQuery.data || [], [campaignsQuery.data])
  const pointOptions = useMemo(() => pointsQuery.data || [], [pointsQuery.data])
  const needOptions = useMemo(() => mapNeedOptionsFromAdminNeeds(needsQuery.data), [needsQuery.data])

  const allowedKinds = useMemo(() => {
    const set = new Set()
    needOptions.forEach((n) => {
      const k = n?.kind ? String(n.kind).toUpperCase() : ''
      if (k) set.add(k)
    })
    return Array.from(set)
  }, [needOptions])

  const createMutation = useMutation({
    mutationFn: createAdminOnsiteDonation,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations'] })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'process'] })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'donations', 'cash'] })
    },
  })

  const submitting = createMutation.isPending

  const onChange = (patch) => {
    setSubmitError('')
    setForm((prev) => ({ ...prev, ...patch }))
  }
  const onAddItem = () => setForm((prev) => ({ ...prev, items: [...prev.items, newItem()] }))
  const onRemoveItem = (idx) => setForm((prev) => ({ ...prev, items: prev.items.filter((_, i) => i !== idx) }))
  const onChangeItem = (idx, patch) => {
    setSubmitError('')
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((it, i) => (i === idx ? { ...it, ...patch } : it)),
    }))
  }

  useEffect(() => {
    // Khi đổi chiến dịch, reset các dòng để đồng bộ danh sách hạng mục theo chiến dịch.
    setForm((prev) => ({
      ...prev,
      pointId: '',
      items: prev.items.map((it) => ({ ...it, needId: '', vatPhamId: '', name: '', unit: '' })),
    }))
  }, [form.campaignId])

  useEffect(() => {
    if (!form.campaignId) return
    if (allowedKinds.length === 0) return
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((it) => {
        const k = it?.kind ? String(it.kind).toUpperCase() : ''
        if (allowedKinds.includes(k)) return it
        const fallbackKind = allowedKinds[0]
        if (fallbackKind === 'CASH') {
          return {
            ...it,
            kind: 'CASH',
            needId: '',
            vatPhamId: '',
            name: 'Tiền mặt',
            unit: 'VNĐ',
            mode: 'DONATE',
            expectedReturnAt: '',
          }
        }
        return { ...it, kind: fallbackKind, needId: '', vatPhamId: '', name: '', unit: '' }
      }),
    }))
  }, [allowedKinds, form.campaignId])

  const onReset = () =>
    setForm({
      campaignId: defaultCampaignId || '',
      pointId: '',
      donorName: '',
      donorPhone: '',
      receivedAt: '',
      note: '',
      items: [newItem()],
    })

  const onSubmit = () => {
    const validationError = validateOnsiteDonationForm(form, needOptions)
    if (validationError) {
      setSubmitError(validationError)
      return
    }
    setSubmitError('')
    const payload = buildOnsiteDonationPayload(form, needOptions)
    createMutation.mutate(payload, {
      onSuccess: (res) => {
        const donationId = res?.donationId ? String(res.donationId) : ''
        if (donationId) {
          navigate(`/admin/donations/${donationId}`)
          return
        }
        onBack()
      },
    })
  }

  const busyLoading = campaignsQuery.isPending || (form.campaignId ? pointsQuery.isPending : false)
  const loadError = campaignsQuery.isError || pointsQuery.isError
  const loadErrMsg =
    resolveClientErrorMessage(campaignsQuery.error, '') ||
    resolveClientErrorMessage(pointsQuery.error, '') ||
    'Không tải được dữ liệu tạo phiếu.'

  if (busyLoading) return <div className="empty">Đang tải form...</div>
  if (loadError) return <div className="empty">{loadErrMsg}</div>

  return (
    <div className="ad-create-receipt">
      {submitError ? <div className="empty">{submitError}</div> : null}
      {createMutation.isError ? (
        <div className="empty">{resolveClientErrorMessage(createMutation.error, 'Không thể ghi nhận ủng hộ trực tiếp.')}</div>
      ) : null}
      <CreateReceiptForm
        form={form}
        campaignOptions={campaignOptions}
        pointOptions={pointOptions}
        needOptions={needOptions}
        onChange={onChange}
        onAddItem={onAddItem}
        onRemoveItem={onRemoveItem}
        onChangeItem={onChangeItem}
        onCancel={onBack}
        onReset={onReset}
        onSubmit={onSubmit}
        submitting={submitting}
      />
    </div>
  )
}

