import { useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import CreateReceiptForm from '../../../components/history/ui/volunteer-receipts/CreateReceiptForm'
import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { fetchVolunteerReceiptMeta, createVolunteerOnsiteDonation, fetchVolunteerCampaignNeeds } from './api/volunteerReceiptsApi'
import { buildOnsiteDonationPayload, validateOnsiteDonationForm } from './utils/onsiteDonationForm'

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

function normalizeIsoFromLocalInput(value) {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

export default function VolunteerCreateReceiptView({ onBack, defaultCampaignId }) {
  const queryClient = useQueryClient()

  const metaQuery = useQuery({
    queryKey: ['volunteer', 'receipts', 'meta'],
    queryFn: fetchVolunteerReceiptMeta,
  })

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

  const campaignOptions = useMemo(
    () => (Array.isArray(metaQuery.data?.campaigns) ? metaQuery.data.campaigns : []),
    [metaQuery.data?.campaigns],
  )
  const pointOptions = useMemo(
    () => (Array.isArray(metaQuery.data?.points) ? metaQuery.data.points : []),
    [metaQuery.data?.points],
  )

  const needsQuery = useQuery({
    queryKey: ['volunteer', 'receipts', 'campaign-needs', form.campaignId],
    enabled: Boolean(form.campaignId),
    queryFn: () => fetchVolunteerCampaignNeeds(form.campaignId),
  })

  const needOptions = useMemo(
    () => (Array.isArray(needsQuery.data) ? needsQuery.data : []),
    [needsQuery.data],
  )

  const allowedKinds = useMemo(() => {
    const set = new Set()
    needOptions.forEach((n) => {
      const k = n?.kind ? String(n.kind).toUpperCase() : ''
      if (k) set.add(k)
    })
    return Array.from(set)
  }, [needOptions])

  const createMutation = useMutation({
    mutationFn: createVolunteerOnsiteDonation,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['volunteer-donations-process'] })
      await queryClient.invalidateQueries({ queryKey: ['volunteer-donations-cash'] })
      if (form.campaignId) {
        await queryClient.invalidateQueries({ queryKey: ['campaign-detail', form.campaignId] })
      }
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
      onSuccess: () => onBack(),
    })
  }

  if (metaQuery.isLoading) {
    return <div className="empty">Đang tải form...</div>
  }
  if (metaQuery.isError) {
    return <div className="empty">{resolveClientErrorMessage(metaQuery.error, 'Không tải được dữ liệu tạo phiếu.')}</div>
  }

  return (
    <>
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
    </>
  )
}

