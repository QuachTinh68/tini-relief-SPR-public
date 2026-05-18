import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import ldpImage from '../../assets/images/usefull/ldp.jpg'
import '../../assets/styles/landing/Programs.css'
import '../../features/campaign-list/styles/campaignList.css'
import CampaignCard from '../../features/campaign-list/components/CampaignCard'
import { fetchTopOpenCampaigns } from '../../features/campaign-list/api/topOpenCampaignsApi'
import { mapCampaigns } from '../../features/campaign-list/utils/campaignListUtils'
import { queryKeys } from '../../features/common/queryKeys'

const TOP_LIMIT = 3

function ProgramsSection() {
  const navigate = useNavigate()

  const topQuery = useQuery({
    queryKey: queryKeys.campaignTopOpen(TOP_LIMIT),
    queryFn: () => fetchTopOpenCampaigns(TOP_LIMIT),
    staleTime: 60_000,
  })

  const topCampaigns = useMemo(() => {
    const rows = topQuery.data
    if (!Array.isArray(rows) || rows.length === 0) return []
    return mapCampaigns(rows)
  }, [topQuery.data])

  return (
    <section className="t3-container t3-programs-sec">
      <div className="t3-programs-sec-head" data-aos="fade-up">
        <h4>Đang gây quỹ</h4>
        <h2>Chiến dịch được ủng hộ nhiều nhất</h2>
      </div>

      <div className="t3-prog-grid cl-campaign-grid">
        {topQuery.isPending
          ? Array.from({ length: TOP_LIMIT }, (_, index) => (
              <div
                key={`loading-${index}`}
                className="t3-prog-skeleton cl-campaign-card"
                data-aos="fade-up"
                data-aos-delay={String((index + 1) * 100)}
              >
                <div className="t3-prog-skeleton-img" />
                <p className="t3-prog-skeleton-text">Đang tải…</p>
              </div>
            ))
          : null}

        {!topQuery.isPending && topCampaigns.length === 0 ? (
          <div className="cl-empty-state t3-prog-empty" data-aos="fade-up">
            <p>Hiện chưa có chiến dịch đang mở. Vui lòng quay lại sau.</p>
            <button className="t3-btn t3-btn-black" type="button" onClick={() => navigate('/campaigns')}>
              XEM CHIẾN DỊCH
            </button>
          </div>
        ) : null}

        {topCampaigns.map((campaign, index) => (
          <div
            key={campaign.id}
            className="t3-prog-card-wrap"
            data-aos="fade-up"
            data-aos-delay={String((index + 1) * 100)}
          >
            <CampaignCard campaign={campaign} />
          </div>
        ))}
      </div>

      <img
        src={ldpImage}
        alt="Cộng đồng cùng chung tay"
        className="t3-programs-banner"
        data-aos="zoom-in"
      />
    </section>
  )
}

export default ProgramsSection
