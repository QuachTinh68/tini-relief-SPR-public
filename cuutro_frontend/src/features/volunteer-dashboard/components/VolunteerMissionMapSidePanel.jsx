import PropTypes from 'prop-types'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

export default function VolunteerMissionMapSidePanel({
  selectedItem,
  summary,
  visibleItems,
  totalVisible,
  onSelectItem,
  showCampaigns,
  showRequests,
  onToggleCampaigns,
  onToggleRequests,
  filterBlocksAll,
  hasSearchMatches,
}) {
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)
  const [overviewCollapsed, setOverviewCollapsed] = useState(false)

  const topVisible = visibleItems.slice(0, 10)
  const preview = selectedItem || null
  const hasItems = topVisible.length > 0

  return (
    <aside className={`cm-side-panel ${collapsed ? 'is-collapsed' : ''}`}>
      <button
        type="button"
        className="cm-panel-toggle"
        onClick={() => setCollapsed((prev) => !prev)}
        aria-label={collapsed ? 'Mở rộng panel' : 'Thu gọn panel'}
      >
        <i className={`fa-solid ${collapsed ? 'fa-chevron-right' : 'fa-chevron-left'}`} aria-hidden="true" />
      </button>

      <div className="cm-side-panel__content">
        <div className="cm-overview-card vdb-mission-overview-card">
          <button
            type="button"
            className={`cm-overview-head ${overviewCollapsed ? 'is-collapsed' : ''}`}
            onClick={() => setOverviewCollapsed((prev) => !prev)}
            aria-expanded={!overviewCollapsed}
          >
            <h4>Phạm vi của bạn</h4>
            <i className="fa-solid fa-angle-up" aria-hidden="true" />
          </button>
          {!overviewCollapsed ? (
            <div className="vdb-mission-overview-body">
              <div className="cm-stats vdb-mission-overview-stats">
                <div>
                  <strong>{summary.campaigns}</strong>
                  <span>Chiến dịch giao điểm</span>
                </div>
                <div>
                  <strong>{summary.requests}</strong>
                  <span>Yêu cầu xác minh</span>
                </div>
              </div>
              <div className="vdb-mission-overview-filters" role="group" aria-label="Lọc hiển thị trên bản đồ">
                <span className="vdb-mission-overview-filters-label">Hiển thị trên bản đồ</span>
                <div className="vdb-mission-filter-chips">
                  <button
                    type="button"
                    className={`vdb-mission-filter-chip ${showCampaigns ? 'is-active' : ''}`}
                    aria-pressed={showCampaigns}
                    onClick={onToggleCampaigns}
                  >
                    Chiến dịch
                  </button>
                  <button
                    type="button"
                    className={`vdb-mission-filter-chip vdb-mission-filter-chip--requests ${showRequests ? 'is-active' : ''}`}
                    aria-pressed={showRequests}
                    onClick={onToggleRequests}
                  >
                    Yêu cầu
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {preview ? (
          <div className="cm-detail-scroll">
            <div className="cm-detail-header">
              <button type="button" className="cm-back-btn" onClick={() => onSelectItem(null)} aria-label="Quay lại danh sách">
                <i className="fa-solid fa-chevron-left" aria-hidden="true" />
              </button>
              <h3 className="cm-panel-title">{preview.kind === 'campaign' ? 'Chiến dịch' : 'Yêu cầu cứu trợ'}</h3>
            </div>

            <article className="cm-feature-card">
              {preview.imageUrl ? (
                <img src={preview.imageUrl} alt="" className="cm-selected-cover" />
              ) : null}
              <span className={`cm-tag ${preview.kind === 'request' ? 'cm-tag--request' : ''}`}>{preview.categoryName}</span>
              <h4>{preview.title}</h4>
              <p>{preview.location || '—'}</p>
              {preview.rawCode ? <small>Mã: {preview.rawCode}</small> : null}
              {preview.kind === 'request' && preview.severity ? (
                <small>Mức độ: {preview.severity}</small>
              ) : null}
              <div className="cm-actions" style={{ marginTop: 12, flexWrap: 'wrap', gap: 8 }}>
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${preview.lat},${preview.lng}&travelmode=driving`}
                  className="cm-btn"
                  target="_blank"
                  rel="noreferrer"
                >
                  Chỉ đường
                </a>
                {preview.kind === 'campaign' ? (
                  <>
                    <Link to={`/campaigns/${preview.rawCampaignId}`} className="cm-btn cm-btn--primary">
                      Xem chiến dịch
                    </Link>
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => navigate('/volunteer/dashboard?tab=assigned-campaigns')}
                    >
                      Tiếp nhận tại điểm
                    </button>
                  </>
                ) : (
                  <Link to={`/volunteer/verification/${preview.rawRequestId}`} className="cm-btn cm-btn--primary">
                    Mở xác minh
                  </Link>
                )}
              </div>
            </article>
          </div>
        ) : null}

        {!preview ? (
          <>
            <h4 className="cm-nearby-title">
              Trong khung nhìn <span>({totalVisible || 0})</span>
            </h4>

            {!hasItems ? (
              <div className="cm-empty-preview">
                {filterBlocksAll && hasSearchMatches
                  ? 'Đã tắt cả hai loại trong bộ lọc. Bật "Chiến dịch" hoặc "Yêu cầu" để xem điểm.'
                  : 'Không có điểm nào trong khung nhìn hoặc không khớp tìm kiếm/bộ lọc. Di chuyển bản đồ hoặc chỉnh lại ô trên.'}
              </div>
            ) : (
              <div className="cm-nearby-list">
                {topVisible.map((item) => (
                  <article key={item.id} className={`cm-nearby-item ${item.kind === 'request' ? 'is-mission-request' : ''}`}>
                    <button type="button" className="cm-nearby-item__main" onClick={() => onSelectItem(item)}>
                      {item.imageUrl ? <img src={item.imageUrl} alt="" className="cm-nearby-thumb" /> : null}
                      <div className="cm-nearby-body">
                        <span className={`cm-tag ${item.kind === 'request' ? 'cm-tag--request' : ''}`} style={{ marginBottom: 6 }}>
                          {item.categoryName}
                        </span>
                        <strong>{item.title}</strong>
                        <p className="cm-nearby-creator">{item.location || '—'}</p>
                      </div>
                    </button>
                    <div className="cm-nearby-actions">
                      <a
                        href={`https://www.google.com/maps/dir/?api=1&destination=${item.lat},${item.lng}&travelmode=driving`}
                        className="cm-btn"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Chỉ đường
                      </a>
                      {item.kind === 'campaign' ? (
                        <Link to={`/campaigns/${item.rawCampaignId}`} className="cm-btn cm-btn--primary">
                          Chi tiết
                        </Link>
                      ) : (
                        <Link to={`/volunteer/verification/${item.rawRequestId}`} className="cm-btn cm-btn--primary">
                          Xác minh
                        </Link>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </>
        ) : null}
      </div>
    </aside>
  )
}

VolunteerMissionMapSidePanel.propTypes = {
  selectedItem: PropTypes.object,
  summary: PropTypes.shape({
    campaigns: PropTypes.number,
    requests: PropTypes.number,
    total: PropTypes.number,
  }).isRequired,
  visibleItems: PropTypes.arrayOf(PropTypes.object).isRequired,
  totalVisible: PropTypes.number.isRequired,
  onSelectItem: PropTypes.func.isRequired,
  showCampaigns: PropTypes.bool.isRequired,
  showRequests: PropTypes.bool.isRequired,
  onToggleCampaigns: PropTypes.func.isRequired,
  onToggleRequests: PropTypes.func.isRequired,
  filterBlocksAll: PropTypes.bool.isRequired,
  hasSearchMatches: PropTypes.bool.isRequired,
}

VolunteerMissionMapSidePanel.defaultProps = {
  selectedItem: null,
}
