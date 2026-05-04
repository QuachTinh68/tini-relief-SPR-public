import PropTypes from 'prop-types'

/**
 * @param {'filtered'|'natural'} [variant] — filtered: tìm/lọc không khớp (kính lúp + X, xóa bộ lọc). natural: danh sách trống thật (inbox, copy tích cực, làm mới).
 */
export default function AdminDonationsListEmptyState({
  variant = 'filtered',
  title,
  description = '',
  appliedSearchQuery = '',
  onClearFilters,
  onRefresh,
}) {
  if (variant === 'natural') {
    return (
      <div className="adn-list-empty-inner adn-list-empty-inner--natural">
        <div className="adn-list-empty-icon-wrap adn-list-empty-icon-wrap--natural" aria-hidden>
          <i className="fa-solid fa-inbox adn-list-empty-icon-natural" />
        </div>
        <p className="adn-list-empty-title">{title}</p>
        <p className="adn-list-empty-desc">{description}</p>
        {typeof onRefresh === 'function' ? (
          <button type="button" className="btn btn-light adn-list-empty-cta-secondary" onClick={onRefresh}>
            Làm mới dữ liệu
          </button>
        ) : null}
      </div>
    )
  }

  const q = String(appliedSearchQuery || '').trim()
  return (
    <div className="adn-list-empty-inner">
      <div className="adn-list-empty-icon-wrap" aria-hidden>
        <i className="fa-solid fa-magnifying-glass adn-list-empty-icon-main" />
        <i className="fa-solid fa-xmark adn-list-empty-icon-x" />
      </div>
      <p className="adn-list-empty-title">{title}</p>
      <p className="adn-list-empty-desc">
        {q ? (
          <>
            Không có kết quả nào khớp với từ khóa <strong className="adn-list-empty-keyword">&ldquo;{q}&rdquo;</strong>
            {' '}hoặc bộ lọc bạn đang chọn.
          </>
        ) : (
          <>Không có kết quả nào khớp với từ khóa hoặc bộ lọc bạn đang chọn.</>
        )}
      </p>
      {typeof onClearFilters === 'function' ? (
        <button type="button" className="btn btn-primary adn-list-empty-cta" onClick={onClearFilters}>
          Xóa bộ lọc & Tìm kiếm
        </button>
      ) : null}
    </div>
  )
}

AdminDonationsListEmptyState.propTypes = {
  variant: PropTypes.oneOf(['filtered', 'natural']),
  title: PropTypes.string.isRequired,
  description: PropTypes.string,
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func,
  onRefresh: PropTypes.func,
}
