import PropTypes from 'prop-types'

export default function AdminUsersListEmptyState({ appliedSearchQuery = '', onClearFilters }) {
  const q = String(appliedSearchQuery || '').trim()
  return (
    <div className="aum-list-empty-inner">
      <div className="aum-list-empty-icon-wrap" aria-hidden>
        <i className="fa-solid fa-magnifying-glass aum-list-empty-icon-main" />
        <i className="fa-solid fa-xmark aum-list-empty-icon-x" />
      </div>
      <p className="aum-list-empty-title">Không tìm thấy tài khoản phù hợp</p>
      <p className="aum-list-empty-desc">
        {q ? (
          <>
            Không có kết quả nào khớp với từ khóa <strong className="aum-list-empty-keyword">&ldquo;{q}&rdquo;</strong>
            {' '}hoặc bộ lọc bạn đang chọn.
          </>
        ) : (
          <>Không có kết quả nào khớp với từ khóa hoặc bộ lọc bạn đang chọn.</>
        )}
      </p>
      {typeof onClearFilters === 'function' ? (
        <button type="button" className="aum-btn aum-list-empty-cta" onClick={onClearFilters}>
          Xóa bộ lọc & Tìm kiếm
        </button>
      ) : null}
    </div>
  )
}

AdminUsersListEmptyState.propTypes = {
  appliedSearchQuery: PropTypes.string,
  onClearFilters: PropTypes.func,
}
