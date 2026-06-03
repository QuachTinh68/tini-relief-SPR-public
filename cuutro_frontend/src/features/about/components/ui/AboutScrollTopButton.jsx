import PropTypes from 'prop-types'

export default function AboutScrollTopButton({ visible, onClick }) {
  return (
    <button
      type="button"
      className={`to-top${visible ? ' show' : ''}`}
      aria-label="Lên đầu trang"
      onClick={onClick}
    >
      <i className="fa-solid fa-arrow-up" aria-hidden="true" />
    </button>
  )
}

AboutScrollTopButton.propTypes = {
  visible: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
}
