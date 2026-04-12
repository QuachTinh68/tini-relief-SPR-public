import PropTypes from 'prop-types'

export default function RequestHistoryPagination({ page, totalPages, onPrev, onNext }) {
  return (
    <div className="rh-pagination">
      <button className="rh-tab" type="button" onClick={onPrev} disabled={page <= 1}>
        ← Trước
      </button>
      <span className="rh-small-note">Trang {page} / {totalPages}</span>
      <button className="rh-tab" type="button" onClick={onNext} disabled={page >= totalPages}>
        Sau →
      </button>
    </div>
  )
}

RequestHistoryPagination.propTypes = {
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
}

