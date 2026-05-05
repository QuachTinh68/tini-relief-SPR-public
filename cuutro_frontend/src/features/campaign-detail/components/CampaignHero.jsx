import { memo } from 'react'
import { Link } from 'react-router-dom'

function CampaignHero({
  campaignId,
  campaign,
  campaignStatusCode,
  fundraisingEndAt,
  isAdmin = false,
  userReportAvailable = false,
  downloadingReport = false,
  onViewReport,
}) {
  const heroBadges = Array.isArray(campaign?.badges) && campaign.badges.length > 0
    ? campaign.badges
    : ['Đóng góp theo nhu cầu']
  const statusCode = String(campaignStatusCode || '').toUpperCase()
  const endAtMs = fundraisingEndAt ? new Date(fundraisingEndAt).getTime() : NaN
  const isClosedByDate = Number.isFinite(endAtMs) && Date.now() >= endAtMs
  const canManageClosedCampaign = isAdmin && (
    statusCode === 'CLOSED'
    || statusCode === 'ARCHIVED'
    || isClosedByDate
  )
  const canViewPublicReport = (
    statusCode === 'CLOSED'
    || statusCode === 'ARCHIVED'
    || isClosedByDate
  )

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
            {canManageClosedCampaign ? (
              <Link className="cd-btn cd-btn--secondary" to={`/admin/campaigns/${campaignId}`}>
                Quản lý chiến dịch đã kết thúc
              </Link>
            ) : null}
            {canViewPublicReport && userReportAvailable ? (
              <button
                type="button"
                className="cd-btn cd-btn--secondary"
                onClick={() => onViewReport?.()}
                disabled={downloadingReport}
              >
                {downloadingReport ? 'Đang tải báo cáo...' : 'Xem Báo cáo'}
              </button>
            ) : null}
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
              <small>Điểm tập kết</small>
              <strong>{campaign?.stagingPointName || 'Chưa cập nhật'}</strong>
            </div>
            <div>
              <small>Volunteer phụ trách</small>
              <strong>{campaign?.stagingVolunteerName || 'Chưa cập nhật'}</strong>
            </div>
            <div>
              <small>Số điện thoại volunteer</small>
              <strong>{campaign?.stagingVolunteerPhone || 'Chưa cập nhật'}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(CampaignHero)
