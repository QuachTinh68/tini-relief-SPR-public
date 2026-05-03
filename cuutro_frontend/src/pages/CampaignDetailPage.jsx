import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import { createRoot } from 'react-dom/client'

import logo from '../assets/images/logos/logo.png'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import Footer from '../components/landing/Footer'
import PdfAccountabilityPage from '../components/history/ui/campaign-closed/PdfAccountabilityPage'
import PdfEvidenceAppendixPage from '../components/history/ui/campaign-closed/PdfEvidenceAppendixPage'
import PdfLedgerPage from '../components/history/ui/campaign-closed/PdfLedgerPage'
import PdfLetterPage from '../components/history/ui/campaign-closed/PdfLetterPage'
import CampaignActivityTabs from '../features/campaign-detail/components/CampaignActivityTabs'
import CampaignHero from '../features/campaign-detail/components/CampaignHero'
import CampaignNeedsSection from '../features/campaign-detail/components/CampaignNeedsSection'
import CampaignOverviewSection from '../features/campaign-detail/components/CampaignOverviewSection'
import DonationSidebar from '../features/campaign-detail/components/DonationSidebar'
import useCampaignDetail from '../features/campaign-detail/hooks/useCampaignDetail'
import useCampaignDonation from '../features/campaign-detail/hooks/useCampaignDonation'
import { authFetchJson } from '../features/auth/api/authHttp'
import { getAuthSession, onAuthSessionChange } from '../features/auth/api/authStorage'

import '../features/campaign-detail/styles/base.css'
import '../features/campaign-detail/styles/content.css'
import '../features/campaign-detail/styles/donation.css'
import '../features/campaign-detail/styles/responsive.css'
import '../components/history/ui/campaign-closed/report.css'

export default function CampaignDetailPage() {
  const { campaignId } = useParams()
  const [authSession, setAuthSession] = useState(() => getAuthSession())
  const [downloadingReport, setDownloadingReport] = useState(false)
  const [detailRefreshKey, setDetailRefreshKey] = useState(0)
  const detail = useCampaignDetail(campaignId, detailRefreshKey)
  const [donorLedgerRefreshKey, setDonorLedgerRefreshKey] = useState(0)
  const donation = useCampaignDonation({
    goodsResources: detail.goodsResources,
    vehicleResources: detail.vehicleResources,
  })

  // gắn campaignId vào donation flow để submit backend
  if (donation.campaignId !== campaignId) {
    donation.setCampaignId(campaignId)
  }

  useEffect(() => onAuthSessionChange(setAuthSession), [])

  const isAdmin = useMemo(() => {
    const role = String(
      authSession?.user?.role
      || authSession?.role
      || authSession?.data?.user?.role
      || authSession?.data?.role
      || ''
    ).toUpperCase()
    return role === 'ADMIN' || role === 'ROLE_ADMIN'
  }, [authSession])

  async function handleViewReport() {
    if (!campaignId || downloadingReport) return
    setDownloadingReport(true)
    try {
      const data = await authFetchJson(`/api/campaigns/${campaignId}/closeout/report-data`, { method: 'GET' }, { skipAuth: false })
      if (!data?.reportAvailable) {
        window.alert('Chiến dịch hiện chưa có báo cáo')
        return
      }
      const [{ jsPDF }, html2canvas] = await Promise.all([import('jspdf'), import('html2canvas')])

      const todayLabel = new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(new Date())
      const reportPlace = 'Tp Hồ Chí Minh'
      const viewConfig = {
        signerName: 'TiNi Relief',
        signerRole: 'Ban điều phối',
        recipient: 'Ban điều phối địa phương và nhà tài trợ',
        reportPlace,
        intro: 'Báo cáo này được lập để tổng hợp số liệu và hồ sơ minh bạch của chiến dịch.',
        reportDate: `${reportPlace}, ${todayLabel}`,
      }

      const mountNode = document.createElement('div')
      mountNode.style.position = 'fixed'
      mountNode.style.left = '-20000px'
      mountNode.style.top = '0'
      mountNode.style.width = '210mm'
      mountNode.style.zIndex = '-1'
      document.body.appendChild(mountNode)

      const root = createRoot(mountNode)
      root.render(
        <div className="admin-campaign-shell">
          <section className="report-preview-shell">
            <div className="preview-stack">
              <PdfLetterPage header={data?.header} stats={data?.stats} config={viewConfig} signatureDataUrl="" />
              <PdfAccountabilityPage header={data?.header} ops={data?.ops} stats={data?.stats} config={viewConfig} />
              <PdfEvidenceAppendixPage header={data?.header} evidenceInPdf={Array.isArray(data?.evidenceInPdf) ? data.evidenceInPdf : []} />
              <PdfLedgerPage
                header={data?.header}
                stats={data?.stats}
                kindDist={data?.kindDist}
                statusDist={data?.statusDist}
                ops={data?.ops}
                cashLedger={data?.cashLedger}
                itemLedger={data?.itemLedger}
              />
            </div>
          </section>
        </div>
      )

      await new Promise((resolve) => setTimeout(resolve, 150))
      const pages = Array.from(mountNode.querySelectorAll('article.pdf-page'))
      if (!pages.length) throw new Error('No report pages')

      const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
      for (let i = 0; i < pages.length; i += 1) {
        const canvas = await html2canvas.default(pages[i], {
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

      root.unmount()
      document.body.removeChild(mountNode)

      const safeCode = String(data?.header?.code || campaignId || 'campaign').replace(/[^a-zA-Z0-9-_]+/g, '-')
      pdf.save(`bao-cao-${safeCode}.pdf`)
    } catch {
      window.alert('Chiến dịch hiện chưa có báo cáo')
    } finally {
      setDownloadingReport(false)
    }
  }

  return (
    <div className="cd-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />

      <main className="cd-main">
        <CampaignHero
          campaignId={campaignId}
          campaign={detail.campaign}
          campaignStatusCode={detail.statusCode}
          fundraisingEndAt={detail.fundraisingEndAt}
          isAdmin={isAdmin}
          downloadingReport={downloadingReport}
          onViewReport={handleViewReport}
        />

        <div className="cd-container cd-layout">
          <div className="cd-content">
            {detail.loading ? <div className="cd-card">Đang tải dữ liệu chiến dịch...</div> : null}
            {!detail.loading && detail.error ? <div className="cd-card" style={{ color: '#b91c1c' }}>{detail.error}</div> : null}
            <CampaignOverviewSection campaign={detail.campaign} />
            <CampaignNeedsSection needs={detail.needs} onNeedDonate={donation.openNeedDonate} />
            <CampaignActivityTabs
              storyParagraphs={detail.storyParagraphs}
              updates={detail.updates}
              donors={detail.donors}
              campaignId={campaignId}
              needs={detail.needs}
              refreshKey={donorLedgerRefreshKey}
            />
          </div>

          <DonationSidebar
            donation={donation}
            needs={detail.needs}
            onCashVerified={() => {
              setDonorLedgerRefreshKey((k) => k + 1)
              setDetailRefreshKey((k) => k + 1)
            }}
            onContributionSubmitted={() => {
              setDonorLedgerRefreshKey((k) => k + 1)
              setDetailRefreshKey((k) => k + 1)
            }}
          />
        </div>
      </main>

      <div className="cd-sticky-mobile">
        <a className="cd-btn cd-btn--secondary" href="#campaigns">
          Nhu cầu
        </a>
        <a className="cd-btn cd-btn--primary" href="#help">
          Ủng hộ
        </a>
      </div>

      <div id="faq" className="cd-anchor" />
      <Footer />
    </div>
  )
}
