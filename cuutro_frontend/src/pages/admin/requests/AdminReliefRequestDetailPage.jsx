import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  fetchAdminReliefRequestDetail,
  patchAdminReliefRequestVerification,
  updateAdminReliefRequestStatus,
} from '../../../features/admin/requests/api/adminReliefRequestsApi'
import { fetchAdminVolunteers } from '../../../features/admin/requests/api/adminVolunteersApi'
import { postCampaignFromReliefRequest } from '../../../features/admin/campaigns/api/adminCampaignsApi'
import AdminReliefRequestDetailMainColumn from '../../../features/admin/requests/components/module/AdminReliefRequestDetailMainColumn'
import AdminReliefRequestDetailSideColumn from '../../../features/admin/requests/components/module/AdminReliefRequestDetailSideColumn'
import AdminReliefRequestVerificationBlock from '../../../features/admin/requests/components/module/AdminReliefRequestVerificationBlock'
import AdminRequestModuleTopbar from '../../../features/admin/requests/components/module/AdminRequestModuleTopbar'
import RequestDetailMap from '../../../features/request-history/components/RequestDetailMap'
import { queryKeys } from '../../../features/common/queryKeys'
import { resolveClientErrorMessage } from '../../../features/common/utils/apiError'
import {
  getReliefRequestStatusLabel,
  normalizeReliefRequestStatus,
  RELIEF_REQUEST_STATUS,
} from '../../../features/common/constants/reliefRequestStatus'
import '../../../features/admin/donations/styles/adminDonations.css'
import '../../../features/admin/requests/styles/adminRequestModule.css'
import '../../../features/request-history/styles/requestHistory.css'

const LOCKED_EDIT_STATUS = ['VERIFIED', 'REJECTED', 'CONVERTED_TO_CAMPAIGN', 'CLOSED']

function emptyVerification() {
  return {
    assignedUserId: '',
    authorityContact: '',
    verifyStatus: 'NOT_STARTED',
    verifyNote: '',
  }
}

export default function AdminReliefRequestDetailPage() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [verification, setVerification] = useState(emptyVerification)
  const [decision, setDecision] = useState({ statusCode: '', reason: '', deadline: '' })

  const detailQuery = useQuery({
    queryKey: queryKeys.admin.requestDetail(requestId),
    queryFn: () => fetchAdminReliefRequestDetail(requestId),
    enabled: Boolean(requestId),
  })

  const volunteersQuery = useQuery({
    queryKey: queryKeys.admin.volunteers(),
    queryFn: fetchAdminVolunteers,
    staleTime: 60_000,
  })

  const volunteerOptions = useMemo(() => {
    const raw = volunteersQuery.data
    if (!Array.isArray(raw)) return []
    return raw
      .map((v) => ({
        id: String(v?.id ?? ''),
        fullName: v?.fullName || '—',
        phone: v?.phone || '',
        email: v?.email || '',
      }))
      .filter((v) => v.id)
  }, [volunteersQuery.data])

  const volunteersLoadState = volunteersQuery.isPending
    ? 'pending'
    : volunteersQuery.isError
      ? 'error'
      : 'success'

  const detail = detailQuery.data

  useEffect(() => {
    if (!detail?.id) return
    setVerification({
      assignedUserId: detail.verification?.assignedUserId || '',
      authorityContact: detail.verification?.authorityContact || '',
      verifyStatus: detail.verification?.verifyStatus || 'NOT_STARTED',
      verifyNote: detail.verification?.verifyNote || '',
    })
  }, [detail?.id, detail?.verification])

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.admin.requestDetail(requestId) })
    await queryClient.invalidateQueries({ queryKey: ['admin', 'requests'] })
  }

  const statusMut = useMutation({
    mutationFn: ({ statusCode, reason }) => updateAdminReliefRequestStatus(requestId, statusCode, reason),
    onSuccess: invalidate,
  })

  const verMut = useMutation({
    mutationFn: (payload) => patchAdminReliefRequestVerification(requestId, payload),
    onSuccess: invalidate,
  })

  const convertMut = useMutation({
    mutationFn: () => postCampaignFromReliefRequest(requestId),
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.requestDetail(requestId) })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'requests'] })
      await queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignsKpi() })
      await queryClient.invalidateQueries({ queryKey: ['admin', 'campaigns', 'list'] })
      const cid = data?.campaignId
      if (cid) navigate(`/admin/campaigns/${cid}`)
    },
    onError: (e) =>
      window.alert(resolveClientErrorMessage(e, 'Không thể tạo chiến dịch từ yêu cầu. Vui lòng thử lại.')),
  })

  const busy = statusMut.isPending || verMut.isPending || convertMut.isPending

  const normalizedRequestStatus = normalizeReliefRequestStatus(detail?.status)
  const hasLinkedCampaign = Boolean(detail?.linkedCampaign?.id)
  const convertCampaignBlocked =
    hasLinkedCampaign || normalizedRequestStatus !== RELIEF_REQUEST_STATUS.VERIFIED

  const convertCampaignHint =
    !convertMut.isPending && convertCampaignBlocked
      ? hasLinkedCampaign
        ? 'Đã có chiến dịch gắn với yêu cầu này.'
        : `Chỉ chuyển khi hồ sơ đã xác minh (VERIFIED). Trạng thái hiện tại: ${getReliefRequestStatusLabel(detail?.status)} — hãy bấm «Áp dụng kết luận» với «Chấp nhận hợp lệ» hoặc hoàn tất xác minh ở cột trái.`
      : ''

  const patchVerificationPayload = useMemo(
    () => ({
      assignedUserId: verification.assignedUserId || null,
      authorityContact: verification.authorityContact,
      verifyStatus: verification.verifyStatus,
      verifyNote: verification.verifyNote,
    }),
    [verification],
  )

  function mergeVerification(partial) {
    setVerification((prev) => ({ ...prev, ...partial }))
  }

  async function handleSaveVerification() {
    await verMut.mutateAsync(patchVerificationPayload)
    window.alert('Đã lưu xác minh.')
  }

  async function handleMarkVerifying() {
    await verMut.mutateAsync({
      ...patchVerificationPayload,
      verifyStatus: 'IN_FIELD',
    })
    await statusMut.mutateAsync({
      statusCode: RELIEF_REQUEST_STATUS.FIELD_VERIFYING,
      reason: '',
    })
  }

  async function handleMarkVerified() {
    await verMut.mutateAsync({
      ...patchVerificationPayload,
      verifyStatus: 'VERIFIED',
    })
    await statusMut.mutateAsync({ statusCode: RELIEF_REQUEST_STATUS.VERIFIED, reason: '' })
  }

  async function handleApplyDecision() {
    const code = decision.statusCode
    if (!code) {
      window.alert('Vui lòng chọn quyết định.')
      return
    }
    if (
      (code === RELIEF_REQUEST_STATUS.NEED_MORE_INFO ||
        code === RELIEF_REQUEST_STATUS.REJECTED ||
        code === RELIEF_REQUEST_STATUS.CLOSED) &&
      !decision.reason.trim()
    ) {
      window.alert('Vui lòng nhập ghi chú hoặc lý do.')
      return
    }
    await statusMut.mutateAsync({ statusCode: code, reason: decision.reason.trim() })
    window.alert('Đã áp dụng kết luận.')
  }

  async function handleConvertCampaign() {
    if (detail?.linkedCampaign?.id) {
      window.alert('Yêu cầu này đã gắn với một chiến dịch.')
      return
    }
    if (normalizeReliefRequestStatus(detail?.status) !== RELIEF_REQUEST_STATUS.VERIFIED) {
      window.alert('Chỉ yêu cầu đã xác minh (VERIFIED) mới có thể chuyển thành chiến dịch.')
      return
    }
    await convertMut.mutateAsync()
  }

  if (detailQuery.isPending) {
    return (
      <div className="arm-root arm-page-shell">
        <p>Đang tải chi tiết yêu cầu…</p>
      </div>
    )
  }

  if (detailQuery.isError || !detail) {
    return (
      <div className="arm-root arm-page-shell">
        <p>Không tải được chi tiết. </p>
        <Link to="/admin/requests">Quay lại danh sách</Link>
      </div>
    )
  }

  return (
    <div className="arm-root arm-page-shell">
      <AdminRequestModuleTopbar title="Chi tiết xử lý yêu cầu cứu trợ" eyebrow="">
        <button type="button" className="btn btn-light" onClick={() => navigate('/admin/requests')}>
          Quay lại danh sách
        </button>
        <button
          type="button"
          className="btn btn-primary"
          disabled={LOCKED_EDIT_STATUS.includes(String(detail?.status || '').toUpperCase())}
          onClick={() => navigate(`/admin/requests/${requestId}/edit`)}
        >
          Chỉnh sửa yêu cầu
        </button>
      </AdminRequestModuleTopbar>

      <section className="arm-grid-2">
        <AdminReliefRequestDetailMainColumn detail={detail} />
        <AdminReliefRequestDetailSideColumn
          detail={detail}
          decision={decision}
          onDecisionChange={(p) => setDecision((d) => ({ ...d, ...p }))}
          onApplyDecision={() => handleApplyDecision()}
          convertCampaignDisabled={convertMut.isPending || convertCampaignBlocked}
          convertCampaignPending={convertMut.isPending}
          convertCampaignHint={convertCampaignHint}
          onConvertCampaign={handleConvertCampaign}
        />
        <div className="arm-detail-full-row">
          <AdminReliefRequestVerificationBlock
            verification={verification}
            volunteerOptions={volunteerOptions}
            volunteersLoadState={volunteersLoadState}
            onVerificationChange={mergeVerification}
            onSaveVerification={() => handleSaveVerification()}
            onMarkVerifying={() => handleMarkVerifying()}
            onMarkVerified={() => handleMarkVerified()}
          />
        </div>
      </section>

      <div style={{ marginTop: 16 }}>
        <RequestDetailMap
          lat={detail.lat}
          lng={detail.lng}
          addressText={detail.addressText}
          affectedPeople={detail.affectedPeople}
          incidentType={detail.incidentType}
        />
      </div>

      {busy ? <p className="arm-small-note">Đang cập nhật…</p> : null}
    </div>
  )
}
