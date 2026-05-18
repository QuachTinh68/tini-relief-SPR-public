import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'

import '../../assets/styles/landing/Campaigns.css'
import mapImage from '../../assets/images/banners/maptn.png'
import { fetchFeaturedPinnedCampaigns } from '../../features/campaign-list/api/featuredCampaignsApi'
import {
  formatCurrency,
  getProgress,
  mapCampaigns,
} from '../../features/campaign-list/utils/campaignListUtils'
import { queryKeys } from '../../features/common/queryKeys'

const stats = [
  {
    icon: 'fa-solid fa-gift',
    value: '120+',
    desc: 'Đối tác địa phương, trường học và nhóm cộng đồng cùng triển khai',
    delay: 100,
  },
  {
    icon: 'fa-solid fa-users',
    value: '2,350',
    desc: 'Tình nguyện viên đã tham gia các hoạt động hỗ trợ tại địa phương',
    delay: 200,
  },
  {
    icon: 'fa-solid fa-life-ring',
    value: '87%',
    desc: 'Tỷ lệ ngân sách ưu tiên trực tiếp cho chương trình và người hưởng lợi',
    delay: 300,
  },
  {
    icon: 'fa-solid fa-wallet',
    value: '18',
    desc: 'Tỉnh/Thành có hoạt động hỗ trợ thường xuyên và chiến dịch theo mùa',
    delay: 400,
  },
]

function FeaturedCampaignBox({ campaign, delay = 200, onOpen }) {
  const progress = getProgress(campaign.received, campaign.requested)

  return (
    <div
      className="t3-campaign-box"
      data-aos="fade-up"
      data-aos-delay={String(delay)}
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          onOpen()
        }
      }}
    >
      <div className="t3-camp-img">
        {campaign.image ? (
          <img src={campaign.image} alt={campaign.title} />
        ) : (
          <div className="t3-camp-img-placeholder" aria-hidden="true" />
        )}
      </div>

      <div className="t3-camp-details">
        <div className="t3-camp-numbers">
          <div>
            <p>Đã gây quỹ</p>
            <strong>{formatCurrency(campaign.received)}</strong>
          </div>
          <div className="t3-progress-circle t3-heading-serif">{progress}%</div>
          <div className="t3-camp-target">
            <p>Mục tiêu</p>
            <strong>{formatCurrency(campaign.requested)}</strong>
          </div>
        </div>

        <h3 className="t3-heading-serif">{campaign.title}</h3>
        <p>{campaign.story}</p>
        <button
          className="t3-btn t3-btn-green t3-camp-donate-btn"
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            onOpen()
          }}
        >
          ỦNG HỘ CHIẾN DỊCH
        </button>
      </div>
    </div>
  )
}

function CampaignsSection() {
  const navigate = useNavigate()

  const featuredQuery = useQuery({
    queryKey: queryKeys.campaignFeatured(),
    queryFn: fetchFeaturedPinnedCampaigns,
    staleTime: 60_000,
  })

  const featuredCampaigns = useMemo(() => {
    const rows = featuredQuery.data
    if (!Array.isArray(rows) || rows.length === 0) return []
    return mapCampaigns(rows)
  }, [featuredQuery.data])

  function openCampaign(campaignId) {
    if (!campaignId) {
      navigate('/campaigns')
      return
    }
    navigate(`/campaigns/${campaignId}`)
  }

  return (
    <section id="campaigns" className="t3-container t3-campaign-sec">
      <div className="t3-sec-title" data-aos="fade-up">
        <h4>Chúng tôi cần bạn đồng hành</h4>
        <h2 className="t3-heading-serif">Chiến dịch nổi bật</h2>
        <p>
          Từng đóng góp đều tạo ra thay đổi thật. TiNi Relief cập nhật tiến độ, hạng mục chi
          và kết quả theo từng chiến dịch để cộng đồng cùng theo dõi.
        </p>
      </div>

      <div className="t3-featured-campaigns">
        {featuredQuery.isPending ? (
          <div className="t3-campaign-box t3-campaign-box--loading" data-aos="fade-up" data-aos-delay="200">
            <p className="t3-campaign-status">Đang tải chiến dịch nổi bật…</p>
          </div>
        ) : null}

        {!featuredQuery.isPending && featuredCampaigns.length === 0 ? (
          <div className="t3-campaign-box t3-campaign-box--empty" data-aos="fade-up" data-aos-delay="200">
            <p className="t3-campaign-status">
              Chưa có chiến dịch được ghim. Quản trị viên có thể ghim chiến dịch trong mục quản lý.
            </p>
            <button className="t3-btn t3-btn-black" type="button" onClick={() => navigate('/campaigns')}>
              XEM TẤT CẢ CHIẾN DỊCH
            </button>
          </div>
        ) : null}

        {featuredCampaigns.map((campaign, index) => (
          <FeaturedCampaignBox
            key={campaign.id}
            campaign={campaign}
            delay={200 + index * 80}
            onOpen={() => openCampaign(campaign.id)}
          />
        ))}
      </div>

      <div className="t3-volunteer-map" id="campaign-map">
        <div className="t3-vol-stats">
          <h2 className="t3-heading-serif t3-vol-headline" data-aos="fade-right">
            Cơ hội tình nguyện
            <br />
            đang mở đăng ký
          </h2>

          {stats.map((s) => (
            <div
              key={s.value}
              className="t3-stat-box"
              data-aos="fade-up"
              data-aos-delay={String(s.delay)}
            >
              <h3 className="t3-heading-serif">
                <i className={s.icon} aria-hidden="true" /> {s.value}
              </h3>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>

        <div className="t3-vol-map-img" data-aos="zoom-in" data-aos-delay="300">
          <img src={mapImage} alt="Bản đồ hoạt động tại Việt Nam" />
        </div>
      </div>
    </section>
  )
}

export default CampaignsSection
