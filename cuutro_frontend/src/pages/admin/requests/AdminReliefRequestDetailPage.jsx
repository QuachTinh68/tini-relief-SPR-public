import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  assignAdminReliefRequestVolunteer,
  fetchAdminVerificationCandidateVolunteers,
  fetchAdminReliefRequestDetail,
  patchAdminReliefRequestVerification,
  updateAdminReliefRequestStatus,
} from '../../../features/admin/requests/api/adminReliefRequestsApi'
import {
  fetchAdminVolunteerUsersFallback,
  fetchAdminVolunteers,
} from '../../../features/admin/requests/api/adminVolunteersApi'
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
import { skillCodeText } from '../../../features/history/admin-users/utils/adminUsersUi'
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
    dueAt: '',
    priority: 'MEDIUM',
    assignmentNote: '',
    safetyNote: '',
    requiredEvidenceText: '',
    recommendation: '',
    volunteerReportSubmittedAt: '',
    checklistDone: null,
    checklistTotal: null,
    volunteerChecklist: [],
    volunteerFieldStatus: '',
    volunteerPreliminaryConclusion: '',
    volunteerDeclarationMatch: '',
  }
}

function verificationStateFromDetail(detail) {
  if (!detail?.id) return emptyVerification()
  const v = detail.verification
  if (!v) return emptyVerification()
  return {
    ...emptyVerification(),
    assignedUserId: v.assignedUserId || '',
    authorityContact: v.authorityContact || '',
    verifyStatus: v.verifyStatus || 'NOT_STARTED',
    verifyNote: v.verifyNote || '',
    dueAt: v.dueAt || '',
    priority: v.priority || 'MEDIUM',
    assignmentNote: v.assignmentNote || '',
    safetyNote: v.safetyNote || '',
    requiredEvidenceText: Array.isArray(v.requiredEvidence) ? v.requiredEvidence.join('\n') : '',
    recommendation: v.recommendation || '',
    volunteerReportSubmittedAt: v.volunteerReportSubmittedAt || '',
    checklistDone: v.checklistDone != null ? Number(v.checklistDone) : null,
    checklistTotal: v.checklistTotal != null ? Number(v.checklistTotal) : null,
    volunteerChecklist: Array.isArray(v.volunteerChecklist) ? v.volunteerChecklist : [],
    volunteerFieldStatus: v.volunteerFieldStatus || '',
    volunteerPreliminaryConclusion: v.volunteerPreliminaryConclusion || '',
    volunteerDeclarationMatch: v.volunteerDeclarationMatch || '',
  }
}

function formatDueAtVi(value) {
  if (!value) return '—'
  const dt = new Date(value)
  if (Number.isNaN(dt.getTime())) return String(value)
  return dt.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function normalizeStringList(value) {
  if (!Array.isArray(value)) return []
  return value.map((x) => String(x || '').trim()).filter(Boolean)
}

function firstNonEmptyList(...candidates) {
  for (const c of candidates) {
    if (Array.isArray(c) && c.length > 0) return c
  }
  return []
}

function resolveVolunteerAreaNote(raw) {
  const direct = String(raw?.areaNote || '').trim()
  if (direct) return direct
  const areaCodes = firstNonEmptyList(
    normalizeStringList(raw?.areaCodes),
    normalizeStringList(raw?.area_codes),
    normalizeStringList(raw?.volunteerProfile?.areaCodes),
    normalizeStringList(raw?.volunteerProfile?.area_codes),
    normalizeStringList(raw?.volunteer_profile?.areaCodes),
    normalizeStringList(raw?.volunteer_profile?.area_codes),
  )
  if (areaCodes.length) return areaCodes.join(', ')
  return ''
}

function resolveVolunteerSkillsCodes(raw) {
  return firstNonEmptyList(
    normalizeStringList(raw?.skillsCodes),
    normalizeStringList(raw?.skills_codes),
    normalizeStringList(raw?.volunteerProfile?.skillsCodes),
    normalizeStringList(raw?.volunteerProfile?.skills_codes),
    normalizeStringList(raw?.volunteer_profile?.skillsCodes),
    normalizeStringList(raw?.volunteer_profile?.skills_codes),
  ).map((code) => String(code).toUpperCase())
}

function resolveVolunteerSkillsNote(raw) {
  const direct = String(raw?.skillsNote || '').trim()
  if (direct) return direct
  const codes = resolveVolunteerSkillsCodes(raw)
  if (codes.length) return codes.map((c) => skillCodeText(c)).join(', ')
  return ''
}

export default function AdminReliefRequestDetailPage() {
  const { requestId } = useParams()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [verification, setVerification] = useState(emptyVerification)
  const [decision, setDecision] = useState({ statusCode: '', reason: '', deadline: '' })
  const [toast, setToast] = useState(null)

  const showToast = (type, message) => {
    const id = Date.now()
    setToast({ id, type, message })
    window.setTimeout(() => {
      setToast((cur) => (cur?.id === id ? null : cur))
    }, 2600)
  }

  const detailQuery = useQuery({
    queryKey: queryKeys.admin.requestDetail(requestId),
    queryFn: () => fetchAdminReliefRequestDetail(requestId),
    enabled: Boolean(requestId),
  })

  const volunteersQuery = useQuery({
    queryKey: [...queryKeys.admin.requestDetail(requestId), 'candidate-volunteers'],
    queryFn: async () => {
      try {
        return await fetchAdminVerificationCandidateVolunteers(requestId)
      } catch {
        try {
          return await fetchAdminVolunteers()
        } catch {
          return await fetchAdminVolunteerUsersFallback()
        }
      }
    },
    enabled: Boolean(requestId),
    staleTime: 60_000,
  })

  const volunteerOptions = useMemo(() => {
    const raw = volunteersQuery.data
    const rawList = Array.isArray(raw) ? raw : Array.isArray(raw?.items) ? raw.items : []
    if (!Array.isArray(rawList)) return []
    return rawList
      .map((v) => ({
        id: String(v?.id ?? v?.userId ?? ''),
        fullName: v?.fullName || v?.name || '—',
        phone: v?.phone || '',
        email: v?.email || '',
        verifiedStatus: String(v?.verifiedStatus || '').toUpperCase(),
        availableStatus: String(v?.availableStatus || v?.status || '').toUpperCase(),
        areaNote: resolveVolunteerAreaNote(v),
        skillsNote: resolveVolunteerSkillsNote(v),
        skillsCodes: resolveVolunteerSkillsCodes(v),
        distanceKm: v?.distanceKm == null ? null : Number(v.distanceKm),
        openTaskCount: Number(v?.openTaskCount || 0),
        overdueTaskCount: Number(v?.overdueTaskCount || 0),
        matchScore: Number(v?.matchScore || 0),
        recommendedReason: v?.recommendedReason || '',
        selectable:
          typeof v?.selectable === 'boolean'
            ? v.selectable
            : String(v?.verifiedStatus || '').toUpperCase() === 'VERIFIED' &&
              !['SUSPENDED', 'DELETED'].includes(String(v?.availableStatus || v?.status || '').toUpperCase()),
      }))
      .filter((v) => v.id || v.userId)
      .map((v) => ({ ...v, id: String(v.id || v.userId || '') }))
  }, [volunteersQuery.data])

  const volunteersLoadState = volunteersQuery.isPending
    ? 'pending'
    : volunteersQuery.isError
      ? 'error'
      : 'success'

  const detail = detailQuery.data

  /* Đồng bộ form xác minh khi server trả chi tiết mới (invalidate sau PATCH/giao việc). */
  useEffect(() => {
    if (!detail?.id) return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đồng bộ snapshot từ React Query → state form cục bộ
    setVerification(verificationStateFromDetail(detail))
  }, [detail])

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
  const assignMut = useMutation({
    mutationFn: (payload) => assignAdminReliefRequestVolunteer(requestId, payload),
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
    onError: (e) => showToast('error', resolveClientErrorMessage(e, 'Không thể tạo chiến dịch từ yêu cầu. Vui lòng thử lại.')),
  })

  const busy = statusMut.isPending || verMut.isPending || convertMut.isPending || assignMut.isPending

  const normalizedRequestStatus = normalizeReliefRequestStatus(detail?.status)
  const assignmentCommitted = Boolean(String(detail?.verification?.assignedUserId || '').trim())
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
      dueAt: verification.dueAt || null,
      priority: verification.priority || null,
      assignmentNote: verification.assignmentNote,
      safetyNote: verification.safetyNote,
      requiredEvidence: String(verification.requiredEvidenceText || '')
        .split('\n')
        .map((v) => v.trim())
        .filter(Boolean),
    }),
    [verification],
  )

  function mergeVerification(partial) {
    setVerification((prev) => ({ ...prev, ...partial }))
  }

  async function handleSaveAssignmentUpdate() {
    await verMut.mutateAsync(patchVerificationPayload)
    showToast('success', 'Đã cập nhật phân công.')
  }

  function revertVerificationFromServer() {
    if (!detail?.id) return
    setVerification(verificationStateFromDetail(detail))
  }

  async function handleUnassignVolunteer() {
    try {
      await verMut.mutateAsync({
        ...patchVerificationPayload,
        assignedUserId: null,
        verifyStatus: 'NOT_STARTED',
      })
      if (normalizeReliefRequestStatus(detail?.status) === RELIEF_REQUEST_STATUS.FIELD_VERIFYING) {
        await statusMut.mutateAsync({
          statusCode: RELIEF_REQUEST_STATUS.TRIAGE_PENDING,
          reason: '',
        })
      }
      showToast('success', 'Đã bỏ phân công tình nguyện viên.')
    } catch (e) {
      showToast('error', resolveClientErrorMessage(e, 'Không thể bỏ phân công. Vui lòng thử lại.'))
      throw e
    }
  }

  async function handleAssignVolunteer() {
    if (!verification.assignedUserId) {
      showToast('error', 'Vui lòng chọn tình nguyện viên.')
      return
    }
    if (!verification.dueAt) {
      showToast('error', 'Vui lòng nhập hạn xác minh.')
      return
    }
    await assignMut.mutateAsync({
      ...patchVerificationPayload,
      actionCode: 'ASSIGN',
    })
    await statusMut.mutateAsync({
      statusCode: RELIEF_REQUEST_STATUS.FIELD_VERIFYING,
      reason: '',
    })
  }

  async function handleApplyDecision() {
    const code = decision.statusCode
    if (!code) {
      showToast('error', 'Vui lòng chọn quyết định.')
      return
    }
    if (
      (code === RELIEF_REQUEST_STATUS.NEED_MORE_INFO ||
        code === RELIEF_REQUEST_STATUS.REJECTED ||
        code === RELIEF_REQUEST_STATUS.CLOSED) &&
      !decision.reason.trim()
    ) {
      showToast('error', 'Vui lòng nhập ghi chú hoặc lý do.')
      return
    }
    await statusMut.mutateAsync({ statusCode: code, reason: decision.reason.trim() })
    showToast('success', 'Đã áp dụng kết luận.')
  }

  async function handleConvertCampaign() {
    if (detail?.linkedCampaign?.id) {
      showToast('error', 'Yêu cầu này đã gắn với một chiến dịch.')
      return
    }
    if (normalizeReliefRequestStatus(detail?.status) !== RELIEF_REQUEST_STATUS.VERIFIED) {
      showToast('error', 'Chỉ yêu cầu đã xác minh (VERIFIED) mới có thể chuyển thành chiến dịch.')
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
      {toast ? (
        <div className={`arm-toast ${toast.type === 'error' ? 'error' : 'success'}`} role="status" aria-live="polite">
          <i className={`fa-solid ${toast.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`} aria-hidden />
          <span>{toast.message}</span>
        </div>
      ) : null}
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
            requestEvidence={detail?.evidence || []}
            requestCode={detail?.code || ''}
            requestAddress={detail?.addressText || ''}
            assignedVolunteerDisplay={detail?.verification?.assignedUserDisplay || ''}
            assignmentCommitted={assignmentCommitted}
            volunteerOptions={volunteerOptions}
            volunteersLoadState={volunteersLoadState}
            assignmentSavePending={verMut.isPending}
            allowUnassignVolunteer={!LOCKED_EDIT_STATUS.includes(String(detail?.status || '').toUpperCase())}
            unassignPending={verMut.isPending || statusMut.isPending}
            onVerificationChange={mergeVerification}
            onRevertAssignmentFields={revertVerificationFromServer}
            onSaveAssignmentUpdate={() => handleSaveAssignmentUpdate()}
            onAssignVolunteer={() => handleAssignVolunteer()}
            onUnassignVolunteer={() => handleUnassignVolunteer()}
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
