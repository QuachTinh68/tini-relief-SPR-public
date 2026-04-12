import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  fetchAdminReliefRequestDetail,
  patchAdminReliefRequestVerification,
  updateAdminReliefRequestStatus,
} from '../../../features/admin/requests/api/adminReliefRequestsApi'
import AdminReliefRequestDetailMainColumn from '../../../features/admin/requests/components/module/AdminReliefRequestDetailMainColumn'
import AdminReliefRequestDetailSideColumn from '../../../features/admin/requests/components/module/AdminReliefRequestDetailSideColumn'
import AdminRequestModuleTopbar from '../../../features/admin/requests/components/module/AdminRequestModuleTopbar'
import { queryKeys } from '../../../features/common/queryKeys'
import { RELIEF_REQUEST_STATUS } from '../../../features/common/constants/reliefRequestStatus'
import '../../../features/admin/donations/styles/adminDonations.css'
import '../../../features/admin/requests/styles/adminRequestModule.css'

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

  const busy = statusMut.isPending || verMut.isPending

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

  function handleConvertCampaign() {
    window.alert(
      'Chuyển thành chiến dịch cần luồng tạo chiến dịch từ yêu cầu (backend). Tính năng sẽ được nối ở bước tiếp theo.',
    )
  }

  async function handleAssignClick() {
    const v = window.prompt('Nhập UUID người dùng được phân công (volunteer):', verification.assignedUserId || '')
    if (v === null) return
    const next = {
      ...verification,
      assignedUserId: v.trim(),
      verifyStatus: 'IN_FIELD',
    }
    setVerification(next)
    await verMut.mutateAsync({
      assignedUserId: next.assignedUserId || null,
      authorityContact: next.authorityContact,
      verifyStatus: next.verifyStatus,
      verifyNote: next.verifyNote,
    })
    await statusMut.mutateAsync({ statusCode: RELIEF_REQUEST_STATUS.FIELD_VERIFYING, reason: '' })
  }

  function handleRequestMoreClick() {
    const note = window.prompt('Nội dung cần bổ sung:', decision.reason || 'Bổ sung minh chứng và đầu mối địa phương.')
    if (note === null) return
    setDecision((d) => ({ ...d, reason: note }))
    statusMut.mutate({ statusCode: RELIEF_REQUEST_STATUS.NEED_MORE_INFO, reason: note })
  }

  function handleCloseClick() {
    const reason = window.prompt('Lý do đóng hồ sơ:', 'Yêu cầu đã xử lý xong hoặc không còn hiệu lực.')
    if (reason === null) return
    statusMut.mutate({ statusCode: RELIEF_REQUEST_STATUS.CLOSED, reason })
  }

  function handleRejectClick() {
    const reason = window.prompt('Lý do từ chối:', 'Thiếu căn cứ xác minh hoặc trùng hồ sơ.')
    if (reason === null) return
    statusMut.mutate({ statusCode: RELIEF_REQUEST_STATUS.REJECTED, reason })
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
      </AdminRequestModuleTopbar>

      <section className="arm-grid-2">
        <AdminReliefRequestDetailMainColumn
          detail={detail}
          verification={verification}
          onVerificationChange={mergeVerification}
          onSaveVerification={() => handleSaveVerification()}
          onMarkVerifying={() => handleMarkVerifying()}
          onMarkVerified={() => handleMarkVerified()}
        />
        <AdminReliefRequestDetailSideColumn
          detail={detail}
          decision={decision}
          onDecisionChange={(p) => setDecision((d) => ({ ...d, ...p }))}
          onApplyDecision={() => handleApplyDecision()}
          onConvertCampaign={handleConvertCampaign}
          onAssignClick={handleAssignClick}
          onRequestMoreClick={handleRequestMoreClick}
          onCloseClick={handleCloseClick}
          onRejectClick={handleRejectClick}
        />
      </section>

      {busy ? <p className="arm-small-note">Đang cập nhật…</p> : null}
    </div>
  )
}
