import { useState } from 'react'
import { useParams } from 'react-router-dom'

import logo from '../assets/images/logos/logo_KL_tn.png'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import Footer from '../components/landing/Footer'
import CampaignActivityTabs from '../features/campaign-detail/components/CampaignActivityTabs'
import CampaignHero from '../features/campaign-detail/components/CampaignHero'
import CampaignNeedsSection from '../features/campaign-detail/components/CampaignNeedsSection'
import CampaignOverviewSection from '../features/campaign-detail/components/CampaignOverviewSection'
import DonationSidebar from '../features/campaign-detail/components/DonationSidebar'
import useCampaignDetail from '../features/campaign-detail/hooks/useCampaignDetail'
import useCampaignDonation from '../features/campaign-detail/hooks/useCampaignDonation'

import '../features/campaign-detail/styles/base.css'
import '../features/campaign-detail/styles/content.css'
import '../features/campaign-detail/styles/donation.css'
import '../features/campaign-detail/styles/responsive.css'

export default function CampaignDetailPage() {
  const { campaignId } = useParams()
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

  return (
    <div className="cd-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />

      <main className="cd-main">
        <CampaignHero campaignId={campaignId} campaign={detail.campaign} />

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
