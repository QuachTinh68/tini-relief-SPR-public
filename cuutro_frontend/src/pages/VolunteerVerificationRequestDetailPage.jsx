import { Link, useParams } from 'react-router-dom'

import VerificationDetailPanel from '../components/history/ui/volunteer-verification/VerificationDetailPanel'
import VolunteerDashboardShell from '../features/volunteer-dashboard/layouts/VolunteerDashboardShell'
import { useVolunteerVerificationRequestDetail } from '../features/volunteer-verification/hooks/useVolunteerVerificationRequestDetail'
import '../features/volunteer-verification/styles/volunteerVerification.css'

const LOCKED_RELIEF_EDIT = ['VERIFIED', 'REJECTED', 'CONVERTED_TO_CAMPAIGN', 'CLOSED']

export default function VolunteerVerificationRequestDetailPage() {
  const { requestId } = useParams()
  const vm = useVolunteerVerificationRequestDetail(requestId)
  const busy = vm.draftMut.isPending || vm.submitMut.isPending || vm.uploadEvidenceMut.isPending

  let body
  if (!requestId) {
    body = (
      <div className="vvr-request-detail-page vvr-request-detail-page--shell">
        <p className="vvr-state error">Thiếu mã yêu cầu.</p>
        <div className="vvr-request-detail-topbar">
          <div className="vvr-request-detail-actions">
            <Link to="/volunteer/dashboard?tab=verify" className="vvr-request-detail-back">
              <i className="fa-solid fa-arrow-left" /> Quay lại
            </Link>
          </div>
        </div>
      </div>
    )
  } else if (vm.detailQuery.isPending && !vm.detailQuery.data) {
    body = (
      <div className="vvr-request-detail-page vvr-request-detail-page--shell">
        <div className="vvr-request-detail-topbar">
          <div className="vvr-request-detail-actions">
            <Link to="/volunteer/dashboard?tab=verify" className="vvr-request-detail-back">
              <i className="fa-solid fa-arrow-left" /> Quay lại
            </Link>
          </div>
        </div>
        <p className="vvr-state">Đang tải chi tiết yêu cầu…</p>
      </div>
    )
  } else if (vm.detailQuery.isError || !vm.detailQuery.data) {
    body = (
      <div className="vvr-request-detail-page vvr-request-detail-page--shell">
        <div className="vvr-request-detail-topbar">
          <div className="vvr-request-detail-actions">
            <Link to="/volunteer/dashboard?tab=verify" className="vvr-request-detail-back">
              <i className="fa-solid fa-arrow-left" /> Quay lại
            </Link>
          </div>
        </div>
        <p className="vvr-state error">Không tải được chi tiết yêu cầu.</p>
      </div>
    )
  } else {
    const statusUpper = String(vm.detailQuery.data?.status || '').toUpperCase()
    const reliefEditLocked = LOCKED_RELIEF_EDIT.includes(statusUpper)
    body = (
      <section className="vvr-page vvr-request-detail-page vvr-request-detail-page--shell">
        <VerificationDetailPanel
          detail={vm.detailQuery.data}
          busy={busy || vm.detailQuery.isFetching}
          onSaveDraft={(payload) => vm.draftMut.mutate({ payload })}
          onSubmit={(payload) => vm.submitMut.mutateAsync({ payload })}
          onUploadEvidence={(kind, files) => vm.uploadEvidenceMut.mutateAsync({ kind, files })}
          uploadEvidenceBusy={vm.uploadEvidenceMut.isPending}
          uploadEvidenceError={
            vm.uploadEvidenceMut.isError ? vm.uploadEvidenceMut.error?.message || 'Tải minh chứng thất bại.' : ''
          }
          sideToolbar={(
            <div className="vvr-request-detail-actions">
              <Link to="/volunteer/dashboard?tab=verify" className="vvr-request-detail-back">
                <i className="fa-solid fa-arrow-left" /> Quay lại
              </Link>
              {!reliefEditLocked ? (
                <Link
                  to={`/volunteer/verification/${requestId}/edit`}
                  className="vvr-request-detail-edit-btn"
                >
                  <i className="fa-solid fa-pen-to-square" aria-hidden />
                  Chỉnh sửa yêu cầu
                </Link>
              ) : null}
            </div>
          )}
        />
      </section>
    )
  }

  return (
    <VolunteerDashboardShell activeMenu="verify">
      {body}
    </VolunteerDashboardShell>
  )
}
