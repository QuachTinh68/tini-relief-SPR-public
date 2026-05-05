import PropTypes from 'prop-types'

export default function RequestHistorySummaryCards({
  total,
  processing,
  needMore,
  accepted,
  activeKey,
  onSelect,
}) {
  return (
    <section className="rh-summary-grid">
      <button
        type="button"
        className={`rh-summary-card rh-summary-card--clickable ${activeKey === 'ALL' ? 'is-active' : ''}`}
        onClick={() => onSelect('ALL')}
        aria-pressed={activeKey === 'ALL'}
      >
        <div className="rh-summary-label">
          <i className="fa-solid fa-layer-group" aria-hidden /> Tổng yêu cầu
        </div>
        <div className="rh-summary-value">{total}</div>
      </button>
      <button
        type="button"
        className={`rh-summary-card rh-summary-card--clickable accent-amber ${activeKey === 'IN_PROGRESS' ? 'is-active' : ''}`}
        onClick={() => onSelect('IN_PROGRESS')}
        aria-pressed={activeKey === 'IN_PROGRESS'}
      >
        <div className="rh-summary-label">
          <i className="fa-solid fa-hourglass-half" aria-hidden /> Đang xử lý
        </div>
        <div className="rh-summary-value">{processing}</div>
      </button>
      <button
        type="button"
        className={`rh-summary-card rh-summary-card--clickable accent-red ${activeKey === 'NEED_MORE_INFO' ? 'is-active' : ''}`}
        onClick={() => onSelect('NEED_MORE_INFO')}
        aria-pressed={activeKey === 'NEED_MORE_INFO'}
      >
        <div className="rh-summary-label">
          <i className="fa-solid fa-triangle-exclamation" aria-hidden /> Cần bổ sung
        </div>
        <div className="rh-summary-value">{needMore}</div>
      </button>
      <button
        type="button"
        className={`rh-summary-card rh-summary-card--clickable accent-green ${activeKey === 'DONE' ? 'is-active' : ''}`}
        onClick={() => onSelect('DONE')}
        aria-pressed={activeKey === 'DONE'}
      >
        <div className="rh-summary-label">
          <i className="fa-solid fa-circle-check" aria-hidden /> Đã xác minh / đã chuyển
        </div>
        <div className="rh-summary-value">{accepted}</div>
      </button>
    </section>
  )
}

RequestHistorySummaryCards.propTypes = {
  total: PropTypes.number.isRequired,
  processing: PropTypes.number.isRequired,
  needMore: PropTypes.number.isRequired,
  accepted: PropTypes.number.isRequired,
  activeKey: PropTypes.string,
  onSelect: PropTypes.func,
}

RequestHistorySummaryCards.defaultProps = {
  activeKey: 'ALL',
  onSelect: () => {},
}

