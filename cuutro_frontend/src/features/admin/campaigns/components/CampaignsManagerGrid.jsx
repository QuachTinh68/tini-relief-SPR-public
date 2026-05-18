import { useEffect, useRef, useState } from 'react'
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

export default function CampaignsManagerGrid({
  rows,
  onCardNavigate,
  pinnedIds = [],
  onTogglePin,
  appliedSearchQuery = '',
  onClearFilters,
}) {
  const [menuId, setMenuId] = useState(null)
  const menuWrapRef = useRef(null)
  const pinnedSet = new Set(pinnedIds)
  const canPin = typeof onTogglePin === 'function'

  useEffect(() => {
    if (!menuId) return undefined
    function onDocMouseDown(e) {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) {
        setMenuId(null)
      }
    }
    document.addEventListener('mousedown', onDocMouseDown)
    return () => document.removeEventListener('mousedown', onDocMouseDown)
  }, [menuId])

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
        const isPinned = pinnedSet.has(c.id)
        const menuOpen = menuId === c.id
        return (
          <article
            key={c.id}
            className={`acm-card ${isPinned ? 'acm-card-pinned' : ''}`.trim()}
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
                <span className="acm-card-footer-meta" title={`Mã: ${shortId(c.id)} • Loại: ${c.categoryName || '—'}`}>
                  Mã: {shortId(c.id)}
                  <span className="acm-footer-dot">•</span>
                  Loại: {c.categoryName || '—'}
                </span>
                {canPin ? (
                  <div className="acm-card-footer-menu" ref={menuOpen ? menuWrapRef : undefined}>
                    <button
                      type="button"
                      className={`acm-card-more-btn ${menuOpen ? 'is-open' : ''}`.trim()}
                      aria-label="Thêm thao tác"
                      aria-haspopup="menu"
                      aria-expanded={menuOpen}
                      onClick={(e) => {
                        e.stopPropagation()
                        setMenuId((cur) => (cur === c.id ? null : c.id))
                      }}
                    >
                      ···
                    </button>
                    {menuOpen ? (
                      <div className="acm-card-menu" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className={`acm-card-menu-item acm-card-menu-item--pin ${isPinned ? 'is-pinned' : ''}`.trim()}
                          onClick={(e) => {
                            e.stopPropagation()
                            onTogglePin(c.id)
                            setMenuId(null)
                          }}
                        >
                          <i className="fa-solid fa-thumbtack" aria-hidden="true" />
                          {isPinned ? 'Bỏ ghim chiến dịch' : 'Ghim chiến dịch'}
                        </button>
                        <div className="acm-card-menu-meta" role="presentation">
                          <div>Mã: {shortId(c.id)}</div>
                          <div>Loại: {c.categoryName || '—'}</div>
                        </div>
                      </div>
                    ) : null}
                  </div>
                ) : null}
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
  pinnedIds: PropTypes.arrayOf(PropTypes.string),
  onTogglePin: PropTypes.func,
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func,
}
