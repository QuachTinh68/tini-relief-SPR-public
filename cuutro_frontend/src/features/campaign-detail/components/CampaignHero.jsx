import { memo, useState } from 'react'
import { Link } from 'react-router-dom'

const HERO_LEAD_COLLAPSE_CHARS = 180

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
  const canShowNeedsDetail = !canViewPublicReport
  const donationDisabled = canViewPublicReport
  const leadText = campaign?.subtitle || 'Thông tin chiến dịch đang được cập nhật từ cơ sở dữ liệu.'
  const canCollapseLead = leadText.length > HERO_LEAD_COLLAPSE_CHARS
  const [leadExpanded, setLeadExpanded] = useState(false)

  return (
    <section className="cd-hero" id="home">
      <div className="cd-hero-card">
        <div className="cd-hero-copy">
          <div className="cd-badges">
            {heroBadges.map((badge) => {
              const raw = String(badge || '')
              const lower = raw.toLowerCase()
              const isEndedBadge = donationDisabled && lower.includes('đã kết thúc')
              const isRemainingTime = lower.includes('thời gian còn lại:')
              return (
                <span
                  className={`cd-badge ${isEndedBadge ? 'cd-badge--ended' : ''}`.trim()}
                  key={raw}
                >
                  {isRemainingTime ? <i className="fa-regular fa-clock" aria-hidden /> : null}
                  {raw}
                </span>
              )
            })}
          </div>

          <h1>{campaign?.title || 'Chiến dịch'}</h1>
          <p className={`cd-hero-lead ${leadExpanded ? 'is-expanded' : ''}`.trim()}>{leadText}</p>
          {canCollapseLead ? (
            <button
              type="button"
              className="cd-see-more cd-hero-lead-toggle"
              onClick={() => setLeadExpanded((value) => !value)}
              aria-expanded={leadExpanded}
            >
              {leadExpanded ? 'Thu gọn' : 'Xem thêm'}
            </button>
          ) : null}

          <div className="cd-hero-actions">
            <a
              className="cd-btn cd-btn--primary"
              href={donationDisabled ? undefined : '#help'}
              aria-disabled={donationDisabled}
              onClick={(event) => {
                if (!donationDisabled) return
                event.preventDefault()
              }}
              style={donationDisabled ? { opacity: 0.55, cursor: 'not-allowed', pointerEvents: 'auto' } : undefined}
              title={donationDisabled ? 'Chiến dịch đã kết thúc' : undefined}
            >
              Chọn hạng mục ủng hộ
            </a>
            {canShowNeedsDetail ? (
              <a className="cd-btn cd-btn--secondary" href="#campaigns">
                Xem nhu cầu chi tiết
              </a>
            ) : null}
            {!canShowNeedsDetail && canViewPublicReport && userReportAvailable ? (
              <button
                type="button"
                className="cd-btn cd-btn--secondary"
                onClick={() => onViewReport?.()}
                disabled={downloadingReport}
              >
                {downloadingReport ? 'Đang tải báo cáo...' : 'Xem Báo cáo'}
              </button>
            ) : null}
            {canManageClosedCampaign ? (
              <Link className="cd-btn cd-btn--secondary" to={`/admin/campaigns/${campaignId}`}>
                Quản lý chiến dịch đã kết thúc
              </Link>
            ) : null}
          </div>
        </div>

        <div className="cd-hero-cover">
          {campaign?.heroImage ? (
            <div className="cd-hero-cover-media">
              <img
                src={campaign.heroImage}
                alt={campaign?.title ? `Ảnh chiến dịch ${campaign.title}` : 'Hoạt động cứu trợ cộng đồng'}
              />
            </div>
          ) : (
            <div className="cd-hero-no-image">Chưa có ảnh chiến dịch</div>
          )}
          <div className="cd-hero-mini">
            <div>
              <small>Điểm tập kết</small>
              <strong>{campaign?.stagingPointName || 'Chưa cập nhật'}</strong>
            </div>
            <div>
              <small>Tình nguyện viên phụ trách</small>
              <strong>{campaign?.stagingVolunteerName || 'Chưa cập nhật'}</strong>
            </div>
            <div>
              <small>Số điện thoại tình nguyện viên</small>
              <strong>{campaign?.stagingVolunteerPhone || 'Chưa cập nhật'}</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default memo(CampaignHero)
