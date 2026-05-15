import { memo } from 'react'

function CampaignNeedsSection({ needs = [], onNeedDonate, disabled = false }) {
  return (
    <section className="cd-card" id="campaigns">
      <h2 className="cd-section-title">Các hạng mục cần đóng góp</h2>
      {disabled ? (
        <p className="cd-list-empty" style={{ color: '#b91c1c' }}>
          Chiến dịch đã kết thúc, không thể đóng góp thêm.
        </p>
      ) : null}

      <div className="cd-needs-list">
        {needs.length === 0 ? (
          <p className="cd-list-empty">Chưa có hạng mục đóng góp từ dữ liệu hệ thống.</p>
        ) : null}
        {needs.map((need) => (
          <article className="cd-need-row" key={need.id || need.title}>
            <div className="cd-need-head">
              <div>
                <div className="cd-need-title">{need.title}</div>
              </div>
              <span className="cd-need-percent">{need.percent}</span>
            </div>

            <div className="cd-bar cd-bar--soft">
              <span style={{ width: need.width }} />
            </div>

            <div className="cd-need-stats">
              <span className="cd-pill cd-pill--total">{need.total}</span>
              <span className="cd-pill cd-pill--actual">{need.actual}</span>
              {need.registered ? <span className="cd-pill cd-pill--registered">{need.registered}</span> : null}
              <span className="cd-pill cd-pill--remaining">{need.remaining}</span>
            </div>

            <div className="cd-need-actions">
              {need.actions.map((action) => (
                <button
                  key={`${need.id || need.title}-${action.label}`}
                  type="button"
                  className={`cd-btn ${action.tone === 'soft' ? 'cd-btn--soft' : 'cd-btn--secondary'}`}
                  onClick={() => onNeedDonate(action.mode, action.preset)}
                  disabled={disabled}
                >
                  {action.label}
                </button>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}

export default memo(CampaignNeedsSection)
