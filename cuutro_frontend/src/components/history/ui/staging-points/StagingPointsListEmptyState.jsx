import PropTypes from 'prop-types'

export default function StagingPointsListEmptyState({ appliedSearchQuery = '', onClearFilters }) {
  const keyword = String(appliedSearchQuery || '').trim()
  return (
    <div className="sp-table-empty-inner">
      <div className="sp-table-empty-icon-wrap" aria-hidden>
        <i className="fa-solid fa-magnifying-glass sp-table-empty-icon-main" />
        <i className="fa-solid fa-xmark sp-table-empty-icon-x" />
      </div>
      <p className="sp-table-empty-title">Không tìm thấy điểm tập kết phù hợp</p>
      <p className="sp-table-empty-desc">
        {keyword ? (
          <>
            Không có kết quả nào khớp với từ khóa <strong className="sp-table-empty-keyword">&ldquo;{keyword}&rdquo;</strong>
            {' '}hoặc bộ lọc bạn đang chọn.
          </>
        ) : (
          <>Không có kết quả nào khớp với từ khóa hoặc bộ lọc bạn đang chọn.</>
        )}
      </p>
      {typeof onClearFilters === 'function' ? (
        <button type="button" className="btn btn-primary sp-table-empty-cta" onClick={onClearFilters}>
          Xóa bộ lọc & Tìm kiếm
        </button>
      ) : null}
    </div>
  )
}

StagingPointsListEmptyState.propTypes = {
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func,
}
