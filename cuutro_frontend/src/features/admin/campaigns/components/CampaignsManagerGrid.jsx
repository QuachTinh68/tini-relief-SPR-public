import PropTypes from 'prop-types'

import CampaignsListEmptyState from './CampaignsListEmptyState'
import CampaignPctDonut from './CampaignPctDonut'
import { campaignStatusBadgeClass, campaignStatusLabelVi } from '../utils/campaignAdminLabels'
import { formatVnd, progressPct } from '../utils/campaignMoney'

const FALLBACK_COVER =
  'https://images.unsplash.com/photo-1618477461853-cf6ed80faba5?auto=format&fit=crop&w=1200&q=60'

function shortId(uuid) {
  if (!uuid) return '—'
  const s = String(uuid)
  return s.length > 8 ? s.slice(0, 8) : s
}

export default function CampaignsManagerGrid({ rows, onCardNavigate, appliedSearchQuery = '', onClearFilters }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="acm-grid-empty-host" role="status" aria-live="polite">
        <CampaignsListEmptyState appliedSearchQuery={appliedSearchQuery} onClearFilters={onClearFilters} />
      </div>
    )
  }

  return (
    <div className="acm-grid">
      {rows.map((c) => {
        const pct = progressPct(c.received, c.requested)
        return (
          <article
            key={c.id}
            className="acm-card"
            onClick={() => onCardNavigate(c.id)}
            onKeyDown={(e) => e.key === 'Enter' && onCardNavigate(c.id)}
            role="button"
            tabIndex={0}
          >
            <div className="acm-cover">
              <img
                src={c.imageUrl || FALLBACK_COVER}
                alt=""
                onError={(e) => {
                  e.currentTarget.onerror = null
                  if (e.currentTarget.src !== FALLBACK_COVER) e.currentTarget.src = FALLBACK_COVER
                }}
              />
              <span className={`acm-cover-badge acm-badge ${campaignStatusBadgeClass(c.status)}`}>
                {campaignStatusLabelVi(c.status)}
              </span>
            </div>
            <div className="acm-card-body">
              <div className="acm-id-block">
                <h3 className="acm-card-title">{c.title}</h3>
                <div className="acm-loc-row">
                  <i className="fa-solid fa-location-dot acm-loc-ico" aria-hidden="true" />
                  <span>{c.location}</span>
                </div>
              </div>
              <div className="acm-metrics">
                <div className="acm-finance">
                  <div className="acm-finance-top">
                    <div className="acm-money-line">
                      <span>{formatVnd(c.received)}</span>
                      <span className="acm-money-sep">/</span>
                      <span className="acm-money-target">{formatVnd(c.requested)}</span>
                    </div>
                    <CampaignPctDonut pct={pct} />
                  </div>
                </div>
                <div className="acm-people">
                  <span className="acm-people-item">
                    <i className="fa-solid fa-hand-holding-heart acm-people-ico" aria-hidden="true" />
                    <strong>{new Intl.NumberFormat('vi-VN').format(c.donors || 0)}</strong>
                  </span>
                </div>
              </div>
              <div className="acm-card-footer">
                Mã: {shortId(c.id)}
                <span className="acm-footer-dot">•</span>
                Loại: {c.categoryName || '—'}
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}

CampaignsManagerGrid.propTypes = {
  rows: PropTypes.arrayOf(PropTypes.object).isRequired,
  onCardNavigate: PropTypes.func.isRequired,
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func,
}
