import { memo } from 'react'

import MetricIcon from './MetricIcon'

function CampaignOverviewSection({ campaign }) {
  const metrics = Array.isArray(campaign?.metrics) ? campaign.metrics : []
  const budgetItems = Array.isArray(campaign?.budgetItems) ? campaign.budgetItems : []
  const progressPercent = Number(campaign?.progress?.percent || 0)
  const progressValue = campaign?.progress?.value || '0đ / 0đ'

  return (
    <section className="cd-card" id="transparency">
      <h2 className="cd-section-title">Tổng quan chiến dịch</h2>

      <div className="cd-overview-grid">
        {metrics.map((metric) => (
          <div className="cd-metric" key={metric.label}>
            <div className="cd-metric-top">
              <span className={`cd-metric-icon cd-metric-icon--${metric.icon}`}>
                <MetricIcon type={metric.icon} />
              </span>
              <small>{metric.label}</small>
            </div>
            <strong>{metric.value}</strong>
          </div>
        ))}
      </div>

      <div className="cd-progress" id="campaign-map">
        <div className="cd-progress-top">
          <div>
            <div className="cd-progress-amount">{String(progressPercent).replace('.', ',')}%</div>
            <div className="cd-section-desc">Tỷ lệ hoàn thành theo tổng nhu cầu quy đổi</div>
          </div>
          <strong>{progressValue}</strong>
        </div>
        <div className="cd-bar">
          <span style={{ width: `${progressPercent}%` }} />
        </div>
      </div>

      <div className="cd-budget-grid">
        {budgetItems.map((item) => (
          <article className="cd-budget-card" key={item.label}>
            <div className="cd-budget-label">{item.label}</div>
            <strong>{item.target}</strong>
            <div className="cd-budget-row">
              <span>Đã có</span>
              <span>{item.received}</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default memo(CampaignOverviewSection)
