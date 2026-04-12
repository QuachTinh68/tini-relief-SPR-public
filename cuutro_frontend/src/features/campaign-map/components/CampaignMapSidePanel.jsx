import { useState } from 'react'
import { Link } from 'react-router-dom'

function formatCurrency(value) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(Number(value || 0))
}

function progressPercent(received, requested) {
  if (!requested || requested <= 0) return 0
  return Math.min(100, Math.round((received / requested) * 100))
}

function getCreatorLabel(item) {
  if (item?.donors > 0) return `${item.donors} người ủng hộ`
  return 'Tổ chức thiện nguyện'
}

export default function CampaignMapSidePanel({
  selectedItem,
  summary,
  visibleItems,
  totalVisible,
  onSelectItem,
}) {
  const [collapsed, setCollapsed] = useState(false)
  const [overviewCollapsed, setOverviewCollapsed] = useState(false)
  const topVisible = visibleItems.slice(0, 8)
  const preview = selectedItem || null
  const previewProgress = preview ? progressPercent(preview.received, preview.requested) : 0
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
        <div className="cm-overview-card">
          <button
            type="button"
            className={`cm-overview-head ${overviewCollapsed ? 'is-collapsed' : ''}`}
            onClick={() => setOverviewCollapsed((prev) => !prev)}
            aria-expanded={!overviewCollapsed}
            aria-label={overviewCollapsed ? 'Mở rộng thống kê tổng quan' : 'Thu gọn thống kê tổng quan'}
          >
            <h4>Tổng quan chiến dịch</h4>
            <i className="fa-solid fa-angle-up" aria-hidden="true" />
          </button>
          {!overviewCollapsed ? (
            <div className="cm-stats">
              <div>
                <strong>{summary.active}</strong>
                <span>Đang thực hiện</span>
              </div>
              <div>
                <strong>{summary.targetReached}</strong>
                <span>Đạt mục tiêu</span>
              </div>
              <div>
                <strong>{summary.closed}</strong>
                <span>Đã kết thúc</span>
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
              <h3 className="cm-panel-title">Chi tiết chiến dịch</h3>
            </div>

            <article className="cm-feature-card">
              {preview.imageUrl ? (
                <img src={preview.imageUrl} alt={preview.title} className="cm-selected-cover" />
              ) : null}
              <h4>{preview.title}</h4>
              <p>{preview.location}</p>
              <small>Tạo bởi {getCreatorLabel(preview)}</small>
              <div className="cm-progress">
                <div className="cm-progress__track">
                  <span style={{ width: `${previewProgress}%` }} />
                </div>
                <small>{previewProgress}% hoàn thành</small>
              </div>
              <div className="cm-money-row">
                <span>{formatCurrency(preview.received)}</span>
                <span>/</span>
                <span>{formatCurrency(preview.requested)}</span>
              </div>
              <div className="cm-actions">
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${preview.lat},${preview.lng}&travelmode=driving`}
                  className="cm-btn"
                  target="_blank"
                  rel="noreferrer"
                >
                  Chỉ đường
                </a>
                <Link to={`/campaigns/${preview.id}`} className="cm-btn cm-btn--primary">
                  Ủng hộ
                </Link>
              </div>
            </article>
          </div>
        ) : null}

        {!preview ? (
          <>
            <h4 className="cm-nearby-title">
              Quanh đây <span>({totalVisible || 0})</span>
            </h4>

            {!hasItems ? (
              <div className="cm-empty-preview">
                Chưa có chiến dịch phù hợp bộ lọc hoặc trong vùng bản đồ hiện tại.
              </div>
            ) : (
              <div className="cm-nearby-list">
                {topVisible.map((item) => {
                  const progress = progressPercent(item.received, item.requested)
                  return (
                    <article key={item.id} className="cm-nearby-item">
                      <button type="button" className="cm-nearby-item__main" onClick={() => onSelectItem(item)}>
                        {item.imageUrl ? <img src={item.imageUrl} alt={item.title} className="cm-nearby-thumb" /> : null}
                        <div className="cm-nearby-body">
                          <strong>{item.title}</strong>
                          <p className="cm-nearby-creator">Tạo bởi {getCreatorLabel(item)}</p>
                          <span className="cm-tag">{item.categoryName || 'Khác'}</span>
                          <div className="cm-progress cm-progress--mini">
                            <div className="cm-progress__track">
                              <span style={{ width: `${progress}%` }} />
                            </div>
                          </div>
                          <div className="cm-nearby-row">
                            <small>Đạt {formatCurrency(item.received)}</small>
                            <small>{progress}%</small>
                          </div>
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
                        <Link to={`/campaigns/${item.id}`} className="cm-btn cm-btn--primary">
                          Ủng hộ
                        </Link>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </>
        ) : null}
      </div>
    </aside>
  )
}
