import PropTypes from 'prop-types'

/**
 * Empty state for admin campaign list (table cell or grid host).
 * @param {string} [appliedSearchQuery] — trimmed query shown in description when non-empty
 * @param {() => void} [onClearFilters] — if set, shows primary CTA to reset search + filters
 */
export default function CampaignsListEmptyState({ appliedSearchQuery = '', onClearFilters, className = '' }) {
  const q = String(appliedSearchQuery || '').trim()
  return (
    <div className={`acm-table-empty-inner ${className}`.trim()}>
      <div className="acm-table-empty-icon-wrap" aria-hidden>
        <i className="fa-solid fa-magnifying-glass acm-table-empty-icon-main" />
        <i className="fa-solid fa-xmark acm-table-empty-icon-x" />
      </div>
      <p className="acm-table-empty-title">Không tìm thấy chiến dịch phù hợp</p>
      <p className="acm-table-empty-desc">
        {q ? (
          <>
            Không có kết quả nào khớp với từ khóa <strong className="acm-table-empty-keyword">&ldquo;{q}&rdquo;</strong>
            {' '}hoặc bộ lọc bạn đang chọn.
          </>
        ) : (
          <>Không có kết quả nào khớp với từ khóa hoặc bộ lọc bạn đang chọn.</>
        )}
      </p>
      {typeof onClearFilters === 'function' ? (
        <button type="button" className="acm-btn-primary acm-table-empty-cta" onClick={onClearFilters}>
          Xóa bộ lọc & Tìm kiếm
        </button>
      ) : null}
    </div>
  )
}

CampaignsListEmptyState.propTypes = {
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func,
  className: PropTypes.string,
}
