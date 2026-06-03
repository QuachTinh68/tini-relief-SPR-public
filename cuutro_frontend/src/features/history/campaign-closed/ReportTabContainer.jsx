import { useEffect, useMemo, useRef, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'

import ReportConfigForm from '../../../components/history/ui/campaign-closed/ReportConfigForm'
import PdfLetterPage from '../../../components/history/ui/campaign-closed/PdfLetterPage'
import PdfAccountabilityPage from '../../../components/history/ui/campaign-closed/PdfAccountabilityPage'
import PdfEvidenceAppendixPage from '../../../components/history/ui/campaign-closed/PdfEvidenceAppendixPage'
import PdfLedgerPage from '../../../components/history/ui/campaign-closed/PdfLedgerPage'
import ToastMessage from '../../../components/shared/ToastMessage'
import CampaignSignatureModalFull from '../../../features/admin/campaigns/components/campaign-mail/CampaignSignatureModalFull'
import { createAdminCampaignReportFromSnapshot, uploadAdminCampaignReportVersion } from '../admin-reports/api/adminCampaignReportsApi'
import { getAuthSession } from '../../auth/api/authStorage'
import { queryKeys } from '../../common/queryKeys'
import { fetchAdminCampaignCloseoutReportData } from './api/reportApi'
import { fetchAdminCampaignCloseoutEvidence } from './api/evidenceApi'
import { fetchVolunteerCampaignCloseoutEvidence, fetchVolunteerCampaignCloseoutReportData, submitVolunteerCampaignCloseoutReport } from './api/volunteerCloseoutApi'

function sessionSignerName() {
  const u = getAuthSession()?.user
  return String(u?.fullName ?? u?.name ?? '').trim()
}

function defaultConfig(variant = 'admin') {
  const common = {
    recipient: 'Ban điều phối địa phương và nhà tài trợ',
    reportPlace: 'Tp Hồ Chí Minh',
  }
  if (variant === 'volunteer') {
    return {
      ...common,
      signerName: sessionSignerName(),
      signerRole: 'Tình nguyện viên',
      intro:
        'Báo cáo này được lập bởi tình nguyện viên nhằm tổng hợp số liệu và hồ sơ minh bạch của chiến dịch.',
    }
  }
  return {
    ...common,
    signerName: '',
    signerRole: 'Quản trị hệ thống',
    intro: 'Báo cáo này được lập để tổng hợp số liệu và hồ sơ minh bạch của chiến dịch.',
  }
}

export default function ReportTabContainer({
  campaignId,
  variant = 'admin',
  closeoutKpis = null,
  financeByDay = [],
  needsByKind = [],
}) {
  const navigate = useNavigate()
  const isVolunteer = variant === 'volunteer'
  const reportKey = isVolunteer
    ? queryKeys.volunteer.campaignCloseoutReportData(campaignId)
    : queryKeys.admin.campaignCloseoutReportData(campaignId)
  const evidenceKey = isVolunteer
    ? queryKeys.volunteer.campaignCloseoutEvidence(campaignId)
    : queryKeys.admin.campaignCloseoutEvidence(campaignId)

  const reportQ = useQuery({
    queryKey: reportKey,
    queryFn: () =>
      isVolunteer ? fetchVolunteerCampaignCloseoutReportData(campaignId) : fetchAdminCampaignCloseoutReportData(campaignId),
    enabled: Boolean(campaignId),
  })

  const evQ = useQuery({
    queryKey: evidenceKey,
    queryFn: () =>
      isVolunteer ? fetchVolunteerCampaignCloseoutEvidence(campaignId) : fetchAdminCampaignCloseoutEvidence(campaignId),
    enabled: Boolean(campaignId),
  })

  const [config, setConfig] = useState(() => defaultConfig(variant))
  const [toggles, setToggles] = useState({ letter: true, accountability: true, evidence: true, ledger: true })
  const [sigModalOpen, setSigModalOpen] = useState(false)
  const [signatureDataUrl, setSignatureDataUrl] = useState('')
  const [exportingAll, setExportingAll] = useState(false)
  const [toast, setToast] = useState({ open: false, title: '', message: '', variant: 'info' })
  const previewRef = useRef(null)

  function showToast(title, message, variant = 'info') {
    setToast({ open: true, title, message, variant })
  }

  function closeToast() {
    setToast((current) => ({ ...current, open: false }))
  }

  useEffect(() => {
    const h = reportQ.data?.header
    if (!h?.name) return
    const sessionName = sessionSignerName()
    setConfig((s) => ({
      ...s,
      signerName: isVolunteer
        ? (String(s.signerName || '').trim() || sessionName)
        : (s.signerName || '—'),
      intro: h.intro ?? s.intro,
    }))
  }, [reportQ.data?.header, isVolunteer])

  const evidenceInPdf = useMemo(() => {
    const list = evQ.data?.items || []
    return list.filter((x) => x.inReportPdf)
  }, [evQ.data])

  const todayLabel = useMemo(
    () => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date()),
    []
  )
  const viewConfig = useMemo(() => {
    const place = String(config?.reportPlace || '').trim() || '—'
    return { ...config, reportDate: `${place}, ${todayLabel}` }
  }, [config, todayLabel])

  const printMode = (mode) => {
    document.body.classList.remove('print-ledger', 'print-summary-only', 'print-evidence-only')
    if (mode === 'ledger') document.body.classList.add('print-ledger')
    if (mode === 'evidence') document.body.classList.add('print-evidence-only')
    setTimeout(() => {
      window.print()
      setTimeout(() => document.body.classList.remove('print-ledger', 'print-summary-only', 'print-evidence-only'), 200)
    }, 120)
  }

  const exportAllPdf = async () => {
    if (exportingAll) return
    setExportingAll(true)
    try {
      const stack = previewRef.current
      const pages = Array.from(stack?.querySelectorAll?.('article.pdf-page') || [])
      if (!pages.length) return

      const [{ jsPDF }, html2canvas] = await Promise.all([import('jspdf'), import('html2canvas')])
      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })

      for (let i = 0; i < pages.length; i += 1) {
        const el = pages[i]
        const canvas = await html2canvas.default(el, {
          scale: 2,
          useCORS: true,
          backgroundColor: '#ffffff',
          logging: false,
        })
        const imgData = canvas.toDataURL('image/jpeg', 0.92)
        const pageW = pdf.internal.pageSize.getWidth()
        const pageH = pdf.internal.pageSize.getHeight()

        if (i > 0) pdf.addPage()
        pdf.addImage(imgData, 'JPEG', 0, 0, pageW, pageH, undefined, 'FAST')
      }

      if (isVolunteer) {
        const header = reportQ.data?.header
        const reportTitle = `Báo cáo hậu chiến dịch: ${header?.name || header?.code || 'Chiến dịch'}`
        const safeCode = String(header?.code || 'campaign').replace(/[^a-zA-Z0-9-_]+/g, '-')
        const blob = pdf.output('blob')
        const file = new File([blob], `bao-cao-${safeCode}.pdf`, { type: 'application/pdf' })
        const created = await submitVolunteerCampaignCloseoutReport(campaignId, {
          file,
          title: reportTitle,
          summary: '',
          reportType: 'FINAL_REPORT',
          note: 'Volunteer xuất từ preview PDF',
        })
        const reportId = created?.reportId
        if (!reportId) return
        showToast('Xuất báo cáo thành công', 'Báo cáo đã được gửi để Admin duyệt và public.', 'success')
        return
      }

      const header = reportQ.data?.header
      const reportTitle = `Báo cáo hậu chiến dịch: ${header?.name || header?.code || 'Chiến dịch'}`
      const created = await createAdminCampaignReportFromSnapshot(campaignId, {
        title: reportTitle,
        summary: '',
        reportType: 'FINAL_REPORT',
        includeSignedPdf: true,
      })
      const reportId = created?.reportId
      if (!reportId) return

      const safeCode = String(header?.code || 'campaign').replace(/[^a-zA-Z0-9-_]+/g, '-')
      const blob = pdf.output('blob')
      const file = new File([blob], `bao-cao-${safeCode}.pdf`, { type: 'application/pdf' })
      await uploadAdminCampaignReportVersion(reportId, { file, note: 'Tạo từ preview PDF' })

      showToast('Xuất báo cáo thành công', 'Đang mở trang báo cáo để duyệt/public.', 'success')
      setTimeout(() => navigate(`/admin/campaign-reports/${reportId}`), 450)
    } finally {
      setExportingAll(false)
    }
  }

  if (reportQ.isPending) return <p>Đang tải dữ liệu báo cáo…</p>
  if (reportQ.isError) return <p>Không tải được dữ liệu báo cáo.</p>

  const data = reportQ.data

  return (
    <>
      <div className="section-head">
        <div><h2>Xuất báo cáo & preview PDF</h2></div>
        <div className="toolbar-inline hidden-print">
          <button className="btn btn-primary btn-sm" type="button" onClick={exportAllPdf} disabled={exportingAll}>
            {exportingAll ? 'Đang xuất…' : 'Xuất toàn bộ'}
          </button>
        </div>
      </div>

      <div className="report-layout">
        <ReportConfigForm
          config={viewConfig}
          onChange={(patch) => setConfig((s) => ({ ...s, ...patch }))}
          toggles={toggles}
          onToggle={(patch) => setToggles((s) => ({ ...s, ...patch }))}
          signatureDataUrl={signatureDataUrl}
          onOpenSignature={() => setSigModalOpen(true)}
          onClearSignature={() => setSignatureDataUrl('')}
        />

        <section className="report-preview-shell">
          <div className="preview-actions hidden-print">
            <div><strong>Preview PDF</strong></div>
          </div>
          <div className="preview-stack" ref={previewRef}>
            {toggles.letter ? <PdfLetterPage header={data.header} stats={data.stats} config={viewConfig} signatureDataUrl={signatureDataUrl} /> : null}
            {toggles.accountability ? <PdfAccountabilityPage header={data.header} ops={data.ops} stats={data.stats} config={viewConfig} /> : null}
            {toggles.evidence ? <PdfEvidenceAppendixPage header={data.header} evidenceInPdf={evidenceInPdf} /> : null}
            {toggles.ledger ? (
              <PdfLedgerPage
                header={data.header}
                stats={data.stats}
                closeoutKpis={closeoutKpis}
                financeByDay={financeByDay}
                needsByKind={needsByKind}
                cashLedger={data.cashLedger}
                itemLedger={data.itemLedger}
              />
            ) : null}
          </div>
        </section>
      </div>

      <CampaignSignatureModalFull
        open={sigModalOpen}
        onClose={() => setSigModalOpen(false)}
        onApply={(payload) => {
          if (payload?.dataUrl) setSignatureDataUrl(payload.dataUrl)
          if (payload?.mode === 'auto') {
            setConfig((s) => ({ ...s, signerName: payload.signerName || s.signerName, signerRole: payload.signerRole || s.signerRole }))
          }
        }}
        defaultSavedHint="Chưa có chữ ký mặc định được lưu (trình duyệt)."
      />

      <ToastMessage
        open={toast.open}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={closeToast}
      />
    </>
  )
}

