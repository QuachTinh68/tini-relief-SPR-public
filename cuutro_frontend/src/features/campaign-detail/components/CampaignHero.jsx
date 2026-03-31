import { memo } from 'react'

function CampaignHero({ campaignId, campaign }) {
  const heroBadges = Array.isArray(campaign?.badges) && campaign.badges.length > 0
    ? campaign.badges
    : ['Đóng góp theo nhu cầu']

  return (
    <section className="cd-hero" id="home">
      <div className="cd-hero-card">
        <div className="cd-hero-copy">
          <div className="cd-badges">
            {heroBadges.map((badge) => (
              <span className="cd-badge" key={badge}>
                {badge}
              </span>
            ))}
          </div>

          <div className="cd-kicker">Chi tiết chiến dịch {campaignId ? `#${campaignId}` : ''}</div>
          <h1>{campaign?.title || 'Chiến dịch'}</h1>
          <p>{campaign?.subtitle || 'Thông tin chiến dịch đang được cập nhật từ cơ sở dữ liệu.'}</p>

          <div className="cd-hero-actions">
            <a className="cd-btn cd-btn--primary" href="#help">
              Chọn hạng mục ủng hộ
            </a>
            <a className="cd-btn cd-btn--secondary" href="#campaigns">
              Xem nhu cầu chi tiết
            </a>
          </div>
        </div>

        <div className="cd-hero-cover">
          {campaign?.heroImage ? (
            <img src={campaign.heroImage} alt="Hoạt động cứu trợ cộng đồng" />
          ) : (
            <div className="cd-hero-no-image">Chưa có ảnh chiến dịch</div>
          )}
          <div className="cd-hero-mini">
            <div>
              <small>Đơn vị tiếp nhận</small>
              <strong>Ban điều phối cứu trợ miền Trung</strong>
            </div>
            <div>
              <small>Khu vực ưu tiên</small>
              <strong>Huế · Quảng Trị · Quảng Bình</strong>
            </div>
            <div>
              <small>Hotline</small>
              <strong>078 268 5555</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(CampaignHero)
