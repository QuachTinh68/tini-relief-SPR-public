import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import '../../../components/common/common.css'
import '../../../features/admin/campaigns/styles/adminCampaignShell.css'

import ClosedCampaignHero from '../../../components/history/ui/campaign-closed/ClosedCampaignHero'
import EvidenceTabContainer from './EvidenceTabContainer'
import ReportTabContainer from './ReportTabContainer'
import { queryKeys } from '../../common/queryKeys'
import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { fetchAdminCampaignCloseoutSummary, reopenAdminCampaign } from './api/closeoutApi'
import { fetchAdminCampaignCloseoutEvidence } from './api/evidenceApi'
import { fetchVolunteerCampaignCloseoutEvidence, fetchVolunteerCampaignCloseoutSummary } from './api/volunteerCloseoutApi'

function mediaTypeFromMime(mime) {
  const s = String(mime || '').toLowerCase()
  if (s.startsWith('video/')) return 'video'
  return 'image'
}

export default function CampaignClosedContainer({ campaignId, variant = 'admin' }) {
  const queryClient = useQueryClient()
  const [tab, setTab] = useState('evidence')
  const isVolunteer = variant === 'volunteer'
  const summaryKey = isVolunteer
    ? queryKeys.volunteer.campaignCloseoutSummary(campaignId)
    : queryKeys.admin.campaignCloseoutSummary(campaignId)
  const evidenceKey = isVolunteer
    ? queryKeys.volunteer.campaignCloseoutEvidence(campaignId)
    : queryKeys.admin.campaignCloseoutEvidence(campaignId)

  const q = useQuery({
    queryKey: summaryKey,
    queryFn: () =>
      isVolunteer ? fetchVolunteerCampaignCloseoutSummary(campaignId) : fetchAdminCampaignCloseoutSummary(campaignId),
    enabled: Boolean(campaignId),
  })
  const evidenceQuery = useQuery({
    queryKey: evidenceKey,
    queryFn: () =>
      isVolunteer ? fetchVolunteerCampaignCloseoutEvidence(campaignId) : fetchAdminCampaignCloseoutEvidence(campaignId),
    enabled: Boolean(campaignId),
  })
  const reopenMut = useMutation({
    mutationFn: () => reopenAdminCampaign(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignCloseoutSummary(campaignId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignManageDetail(campaignId) })
      queryClient.invalidateQueries({ queryKey: ['admin', 'campaigns', 'list'] })
      queryClient.invalidateQueries({ queryKey: queryKeys.campaignDetail(campaignId, 0) })
    },
  })

  if (q.isPending) {
    const loading = (
      <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>Đang tải dữ liệu chiến dịch đã kết thúc…</p>
    )
    return isVolunteer ? (
      <div className="admin-campaign-shell volunteer-closeout-detail-shell">
        <div className="page">{loading}</div>
      </div>
    ) : (
      loading
    )
  }
  if (q.isError) {
    const err = <div className="banner-error">Không tải được dữ liệu. Vui lòng thử lại.</div>
    return isVolunteer ? (
      <div className="admin-campaign-shell volunteer-closeout-detail-shell">
        <div className="page">{err}</div>
      </div>
    ) : (
      err
    )
  }

  const header = q.data?.header
  const kpis = q.data?.kpis
  const financeByDay = q.data?.financeByDay || []
  const needsByKind = q.data?.needsByKind || []
  const evidenceItems = evidenceQuery.data?.items || []
  const evidenceCounts = {
    total: evidenceItems.length,
    images: evidenceItems.filter((i) => mediaTypeFromMime(i.mimeType) === 'image').length,
    videos: evidenceItems.filter((i) => mediaTypeFromMime(i.mimeType) === 'video').length,
    reportCount: evidenceItems.filter((i) => i.inReportPdf).length,
  }

  const statusCode = String(header?.status || '').toUpperCase()
  const canReopen = !isVolunteer && (statusCode === 'CLOSED' || statusCode === 'ARCHIVED')
  const reopenError = reopenMut.isError
    ? resolveClientErrorMessage(reopenMut.error, 'Không thể mở lại chiến dịch.')
    : ''

  const body = (
    <>
      <ClosedCampaignHero
        header={header}
        kpis={kpis}
        financeByDay={financeByDay}
        needsByKind={needsByKind}
        canReopen={canReopen}
        reopening={reopenMut.isPending}
        reopenError={reopenError}
        onReopen={() => reopenMut.mutateAsync()}
        backHref={isVolunteer ? '/volunteer/dashboard?tab=reports' : '/admin/campaigns'}
      />

      <div className="panel tabbar-wrap" style={{ marginTop: 16 }}>
        <div className="tabs tab-nav" style={{ padding: 16 }}>
          <button className={`tab ${tab === 'evidence' ? 'active' : ''}`} type="button" onClick={() => setTab('evidence')}>
            Ảnh / video bằng chứng
          </button>
          <button className={`tab ${tab === 'report' ? 'active' : ''}`} type="button" onClick={() => setTab('report')}>
            Xuất báo cáo & preview PDF
          </button>
        </div>
      </div>
      {tab === 'evidence' ? (
        <section className="panel tab-panel active">
          <div className="evidence-summary-wrap">
            <div className="upload-actions">
              <div className="asset-box"><span>Tổng tệp</span><strong>{evidenceCounts.total}</strong></div>
              <div className="asset-box"><span>Ảnh</span><strong>{evidenceCounts.images}</strong></div>
              <div className="asset-box"><span>Video</span><strong>{evidenceCounts.videos}</strong></div>
              <div className="asset-box"><span>Dùng trong báo cáo</span><strong>{evidenceCounts.reportCount}</strong></div>
            </div>
          </div>
          <EvidenceTabContainer campaignId={campaignId} variant={variant} />
        </section>
      ) : null}
      {tab === 'report' ? (
        <section className="panel tab-panel active">
          <ReportTabContainer
            campaignId={campaignId}
            variant={variant}
            closeoutKpis={kpis}
            financeByDay={financeByDay}
            needsByKind={needsByKind}
          />
        </section>
      ) : null}
    </>
  )

  if (isVolunteer) {
    return (
      <div className="admin-campaign-shell volunteer-closeout-detail-shell">
        <div className="page">{body}</div>
      </div>
    )
  }

  return body
}

