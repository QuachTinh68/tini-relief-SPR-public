import PropTypes from 'prop-types'

export default function Pagination({
  page,
  totalPages,
  onPrev,
  onNext,
  className = 'adn-page-nav',
  buttonClassName = 'mini-btn',
}) {
  return (
    <nav className={className} aria-label="Phân trang">
      <button className={buttonClassName} type="button" disabled={page <= 0} onClick={onPrev}>
        Trước
      </button>
      <span>
        Trang {page + 1}/{totalPages}
      </span>
      <button className={buttonClassName} type="button" disabled={page + 1 >= totalPages} onClick={onNext}>
        Sau
      </button>
    </nav>
  )
}

Pagination.propTypes = {
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  className: PropTypes.string,
  buttonClassName: PropTypes.string,
}

