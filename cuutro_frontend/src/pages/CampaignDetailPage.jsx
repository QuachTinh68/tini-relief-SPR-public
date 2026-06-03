import { useEffect, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'

import logo from '../assets/images/logos/logo.png'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import Footer from '../components/landing/Footer'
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
  const [publicReportAvailable, setPublicReportAvailable] = useState(false)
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

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [campaignId])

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

  const isClosedCampaign = useMemo(() => {
    const statusCode = String(detail.statusCode || '').toUpperCase()
    const endAtMs = detail.fundraisingEndAt ? new Date(detail.fundraisingEndAt).getTime() : NaN
    const isClosedByDate = Number.isFinite(endAtMs) && Date.now() >= endAtMs
    return statusCode === 'CLOSED' || statusCode === 'ARCHIVED' || isClosedByDate
  }, [detail.fundraisingEndAt, detail.statusCode])

  const canUserReportByStatus = useMemo(() => {
    const statusCode = String(detail.statusCode || '').toUpperCase()
    const endAtMs = detail.fundraisingEndAt ? new Date(detail.fundraisingEndAt).getTime() : NaN
    const isClosedByDate = Number.isFinite(endAtMs) && Date.now() >= endAtMs
    return statusCode === 'CLOSED' || statusCode === 'ARCHIVED' || isClosedByDate
  }, [detail.fundraisingEndAt, detail.statusCode])

  useEffect(() => {
    let mounted = true
    async function run() {
      if (!campaignId || !canUserReportByStatus) {
        if (mounted) setPublicReportAvailable(false)
        return
      }
      try {
        const data = await authFetchJson(`/api/campaigns/${campaignId}/reports/public`, { method: 'GET' }, { skipAuth: true })
        const has = Array.isArray(data) && data.length > 0
        if (mounted) setPublicReportAvailable(has)
      } catch {
        if (mounted) setPublicReportAvailable(false)
      }
    }
    run()
    return () => {
      mounted = false
    }
  }, [campaignId, canUserReportByStatus])

  async function handleViewReport() {
    if (!campaignId || downloadingReport) return
    setDownloadingReport(true)
    try {
      const data = await authFetchJson(`/api/campaigns/${campaignId}/reports/public`, { method: 'GET' }, { skipAuth: true })
      if (!Array.isArray(data) || !data.length) {
        window.alert('Chiến dịch hiện chưa có báo cáo công khai')
        return
      }
      window.location.href = `/campaigns/${campaignId}/reports`
    } catch (e) {
      window.alert(e?.message || 'Không thể mở báo cáo. Vui lòng thử lại.')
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
          userReportAvailable={publicReportAvailable}
          downloadingReport={downloadingReport}
          onViewReport={handleViewReport}
        />

        <div className="cd-container cd-layout">
          <div className="cd-content">
            {detail.loading ? <div className="cd-card">Đang tải dữ liệu chiến dịch...</div> : null}
            {!detail.loading && detail.error ? <div className="cd-card" style={{ color: '#b91c1c' }}>{detail.error}</div> : null}
            <CampaignOverviewSection campaign={detail.campaign} />
            <CampaignNeedsSection
              needs={detail.needs}
              disabled={isClosedCampaign}
              onNeedDonate={(mode, preset) => {
                if (isClosedCampaign) {
                  window.alert('Chiến dịch đã kết thúc, không thể đóng góp thêm.')
                  return
                }
                donation.openNeedDonate(mode, preset)
              }}
            />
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
            disabled={isClosedCampaign}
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
