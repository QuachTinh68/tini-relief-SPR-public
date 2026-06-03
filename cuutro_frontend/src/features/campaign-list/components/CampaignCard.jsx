import { memo } from 'react'
import { Link } from 'react-router-dom'

import heartGif from '../../../assets/icons/ui/heart.gif'
import {
  formatCurrency,
  formatLocationTitleCase,
  formatProgressPercent,
  getProgress,
  getRemainingDaysLabel,
} from '../utils/campaignListUtils'

function statusChipClass(statusCode) {
  const raw = String(statusCode || '').toUpperCase()
  const mod = raw.replace(/_/g, '-').toLowerCase()
  return mod ? `cl-status-chip cl-status-chip--${mod}` : 'cl-status-chip'
}

function CampaignCard({ campaign }) {
  const progress = getProgress(campaign.received, campaign.requested)
  const progressLabel = formatProgressPercent(campaign.received, campaign.requested)
  const showMoneyTotals = campaign.cashOnly !== false
  const hasImage = Boolean(campaign.image)

  const detailPath = `/campaigns/${campaign.id}`

  return (
    <Link
      to={detailPath}
      className="cl-campaign-card cl-campaign-card-link"
      aria-label={`Xem chi tiết: ${campaign.title}`}
    >
      <div
        className={`cl-campaign-image ${hasImage ? '' : 'cl-campaign-image--placeholder'}`.trim()}
      >
        {hasImage ? (
          <img
            className="cl-campaign-image-media"
            src={campaign.image}
            alt=""
            loading="lazy"
            decoding="async"
          />
        ) : null}
        <div className="cl-overlay-row" />
      </div>

      <div className="cl-campaign-body">
        <div className="cl-meta-line">
          <span>{formatLocationTitleCase(campaign.location)}</span>
          <span>Xác minh: {campaign.verifiedAt}</span>
        </div>

        <h3 className="cl-campaign-title">{campaign.title}</h3>
        <p className="cl-campaign-story">{campaign.story}</p>

        <div className="cl-goal-row">
          <span>Mục tiêu:</span>
          <strong>{formatCurrency(campaign.requested)}</strong>
        </div>

        <div className="cl-card-footer">
          <div className="cl-support-glass">
            <div className="cl-support-main">
              <div className={`cl-support-top ${showMoneyTotals ? '' : 'cl-support-top--percent-only'}`.trim()}>
                {showMoneyTotals ? (
                  <>
                    <strong>{formatCurrency(campaign.received)}</strong>
                    <span>{progressLabel}%</span>
                  </>
                ) : (
                  <>
                    <span className="cl-support-top-label">Tiến độ</span>
                    <span className="cl-support-top-percent">{progressLabel}%</span>
                  </>
                )}
              </div>
              <div className="cl-support-bar">
                <div className="cl-support-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>

            <span className="cl-donate-fab" aria-hidden="true">
              <img className="cl-donate-icon-gif" src={heartGif} alt="" />
            </span>
          </div>

          <div className="cl-stats-row">
            <div>{`${campaign.donors.toLocaleString('vi-VN')} lượt ủng hộ`}</div>
            <div>{getRemainingDaysLabel(campaign.fundraisingEndAt)}</div>
          </div>
        </div>
      </div>
    </Link>
  )
}

export default memo(CampaignCard)
