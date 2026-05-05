import { useMemo, useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'

import ReportDecisionModal from '../../../../components/history/ui/admin-reports/ReportDecisionModal'
import ReportUploadModal from '../../../../components/history/ui/admin-reports/ReportUploadModal'
import { resolveApiMediaUrl } from '../../../common/utils/resolveApiMediaUrl'
import { useAdminCampaignReportDetail } from '../hooks/useAdminCampaignReportDetail'
import {
  approveAdminCampaignReport,
  needMoreInfoAdminCampaignReport,
  publishAdminCampaignReport,
  rejectAdminCampaignReport,
  unpublishAdminCampaignReport,
  uploadAdminCampaignReportVersion,
} from '../api/adminCampaignReportsApi'
import { REPORT_STATUS_META, REPORT_TYPE_LABEL, fmtDateTimeVi, formatBytesMb } from '../utils/reportUi'

import '../styles/adminCampaignReports.css'

function StatusBadge({ status }) {
  const m = REPORT_STATUS_META[status] ?? { label: status ?? '—', badge: 'bgr' }
  return <span className={`acr-badge ${m.badge}`.trim()}>{m.label}</span>
}

function Info({ label, value, full = false }) {
  return (
    <div className={`acr-info ${full ? 'acr-full' : ''}`.trim()}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export default function AdminCampaignReportDetailPage() {
  const { reportId } = useParams()
  const navigate = useNavigate()
  const qc = useQueryClient()

  const [decisionMode, setDecisionMode] = useState(null)
  const [uploadOpen, setUploadOpen] = useState(false)

  const { data, isLoading, error } = useAdminCampaignReportDetail(reportId)

  const pdfUrl = useMemo(() => {
    const raw = data?.pdf?.fileUrl
    return raw ? resolveApiMediaUrl(raw) : ''
  }, [data?.pdf?.fileUrl])

  const canPublishChecklist = useMemo(() => {
    const campaignOk = ['CLOSED', 'ARCHIVED', 'COMPLETED'].includes(data?.campaignStatus)
    const pdfOk = (data?.pdf?.mimeType ?? '') === 'application/pdf'
    const approvedOk = ['APPROVED', 'PUBLISHED'].includes(data?.status)
    return { campaignOk, pdfOk, approvedOk, ok: campaignOk && pdfOk && approvedOk }
  }, [data?.campaignStatus, data?.pdf?.mimeType, data?.status])

  const approveMut = useMutation({
    mutationFn: ({ note }) => approveAdminCampaignReport(reportId, { note }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'campaign-reports'] })
    },
  })
  const moreMut = useMutation({
    mutationFn: ({ note }) => needMoreInfoAdminCampaignReport(reportId, { note }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'campaign-reports'] })
    },
  })
  const rejectMut = useMutation({
    mutationFn: ({ note }) => rejectAdminCampaignReport(reportId, { note }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'campaign-reports'] })
    },
  })
  const publishMut = useMutation({
    mutationFn: ({ note, publicTitle, publicSummary, featured }) =>
      publishAdminCampaignReport(reportId, { note, publicTitle, publicSummary, featured }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'campaign-reports'] })
    },
  })
  const unpublishMut = useMutation({
    mutationFn: ({ note, reason }) => unpublishAdminCampaignReport(reportId, { note, reason }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'campaign-reports'] })
    },
  })
  const uploadMut = useMutation({
    mutationFn: ({ file, note }) => uploadAdminCampaignReportVersion(reportId, { file, note }),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'campaign-reports'] })
      setUploadOpen(false)
    },
  })

  const busy =
    approveMut.isPending
    || moreMut.isPending
    || rejectMut.isPending
    || publishMut.isPending
    || unpublishMut.isPending
    || uploadMut.isPending

  const info = data
    ? [
        { label: 'Chiến dịch', value: `${data.campaignName || data.campaignId} · ${data.campaignStatus}` },
        { label: 'Nguồn', value: `${data.sourceRole} · ${data.createdBy || '—'}` },
        { label: 'Loại báo cáo', value: REPORT_TYPE_LABEL[data.reportType] ?? data.reportType },
        { label: 'Phiên bản', value: `v${data.versionNo}` },
        { label: 'File PDF', value: data.pdf?.originalName ? `${data.pdf.originalName} · ${formatBytesMb(data.pdf.fileSize)}` : 'Chưa có PDF' },
        { label: 'Công khai', value: data.visibility === 'PUBLIC' ? 'Công khai' : (data.visibility === 'INTERNAL' ? 'Nội bộ' : (data.visibility || '—')) },
        { label: 'Ngày tạo', value: fmtDateTimeVi(data.createdAt) },
        { label: 'Ngày public', value: fmtDateTimeVi(data.publishedAt) },
        { label: 'Ghi chú duyệt', value: data.reviewNote || '—', full: true },
      ]
    : []

  return (
    <div className="acr-root">
      <div className="acr-head">
        <div>
          <h1>{data?.title ?? 'Chi tiết báo cáo'}</h1>
          <p className="acr-muted">
            {data ? `${data.campaignId} · ${data.campaignName} · ${(REPORT_TYPE_LABEL[data.reportType] ?? data.reportType) || '—'}` : ''}
          </p>
          {isLoading ? <p className="acr-muted">Đang tải dữ liệu…</p> : null}
          {error ? <p className="acr-muted">{error.message}</p> : null}
        </div>
        <div className="acr-actions">
          <button type="button" className="acr-btn light" onClick={() => navigate('/admin/campaign-reports')}>
            <i className="fa-solid fa-arrow-left" />
            Quay lại
          </button>
        </div>
      </div>

      <section className="acr-layout">
        <div className="acr-panel">
          <div className="acr-section">
            <div>
              <h2>Preview PDF</h2>
              <p className="acr-muted">Hiển thị theo `attachment.file_url`.</p>
            </div>
            <span className="acr-badge bb">{data?.pdf?.mimeType ? `${data.pdf.mimeType} · ${formatBytesMb(data.pdf.fileSize)}` : '—'}</span>
          </div>

          <div className="acr-pdfbox">
            <div className="acr-pdftool">
              <div className="acr-actions">
                <button type="button" className="acr-btn light small" disabled={!pdfUrl} onClick={() => window.open(pdfUrl, '_blank', 'noopener,noreferrer')}>
                  <i className="fa-solid fa-arrow-up-right-from-square" />
                  Mở PDF
                </button>
              </div>
              <div className="acr-actions">
                <button type="button" className="acr-btn light small" onClick={() => setUploadOpen(true)}>
                  <i className="fa-solid fa-code-branch" />
                  Upload phiên bản mới
                </button>
              </div>
            </div>
            {pdfUrl ? <iframe className="acr-iframe" title="PDF" src={pdfUrl} /> : <div className="acr-empty">Chưa có PDF.</div>}
          </div>
        </div>

        <aside className="acr-panel">
          <div className="acr-section">
            <div>
              <h2>Thông tin & duyệt</h2>
              <p className="acr-muted">Kiểm tra trước khi public.</p>
            </div>
            <span>
              <StatusBadge status={data?.status} />
            </span>
          </div>

          <div className="acr-info-grid">
            {info.map((x) => (
              <Info key={x.label} label={x.label} value={x.value} full={x.full} />
            ))}
          </div>

          <div style={{ height: 14 }} />
          <div className="acr-notice">
            <b>Quy tắc:</b> chỉ public khi chiến dịch đã kết thúc, báo cáo đã duyệt và PDF không chứa dữ liệu nhạy cảm.
          </div>

          <div style={{ height: 14 }} />
          <div className="acr-actions acr-actions-vert">
            {data?.status === 'SUBMITTED' || data?.status === 'DRAFT' ? (
              <>
                <button type="button" className="acr-btn primary" disabled={busy} onClick={() => setDecisionMode('APPROVE')}>
                  <i className="fa-solid fa-circle-check" />
                  Duyệt báo cáo
                </button>
                <button type="button" className="acr-btn amber" disabled={busy} onClick={() => setDecisionMode('MORE')}>
                  <i className="fa-solid fa-circle-question" />
                  Yêu cầu bổ sung
                </button>
                <button type="button" className="acr-btn red" disabled={busy} onClick={() => setDecisionMode('REJECT')}>
                  <i className="fa-solid fa-ban" />
                  Từ chối
                </button>
              </>
            ) : null}

            {data?.status === 'APPROVED' ? (
              <button type="button" className="acr-btn blue" disabled={busy || !canPublishChecklist.ok} onClick={() => setDecisionMode('PUBLISH')}>
                <i className="fa-solid fa-globe" />
                Public cho User
              </button>
            ) : null}

            {data?.status === 'PUBLISHED' ? (
              <button type="button" className="acr-btn amber" disabled={busy} onClick={() => setDecisionMode('UNPUBLISH')}>
                <i className="fa-solid fa-eye-slash" />
                Gỡ public
              </button>
            ) : null}
          </div>
        </aside>
      </section>

      <ReportDecisionModal
        open={Boolean(decisionMode)}
        mode={decisionMode}
        initial={data}
        busy={busy}
        onClose={() => setDecisionMode(null)}
        onSubmit={async (payload) => {
          if (decisionMode === 'APPROVE') await approveMut.mutateAsync(payload)
          if (decisionMode === 'MORE') await moreMut.mutateAsync(payload)
          if (decisionMode === 'REJECT') await rejectMut.mutateAsync(payload)
          if (decisionMode === 'PUBLISH') await publishMut.mutateAsync(payload)
          if (decisionMode === 'UNPUBLISH') await unpublishMut.mutateAsync({ note: payload.note, reason: payload.publicTitle })
          setDecisionMode(null)
        }}
      />

      <ReportUploadModal
        open={uploadOpen}
        busy={busy}
        onClose={() => setUploadOpen(false)}
        onSubmit={(payload) => uploadMut.mutate(payload)}
      />
    </div>
  )
}

