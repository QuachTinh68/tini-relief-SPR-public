import PropTypes from 'prop-types'

export default function RequestHistorySummaryCards({ total, processing, needMore, accepted }) {
  return (
    <section className="rh-summary-grid">
      <article className="rh-summary-card">
        <div className="rh-summary-label">Tổng yêu cầu</div>
        <div className="rh-summary-value">{total}</div>
      </article>
      <article className="rh-summary-card accent-blue">
        <div className="rh-summary-label">Đang xử lý</div>
        <div className="rh-summary-value">{processing}</div>
      </article>
      <article className="rh-summary-card accent-amber">
        <div className="rh-summary-label">Cần bổ sung</div>
        <div className="rh-summary-value">{needMore}</div>
      </article>
      <article className="rh-summary-card accent-green">
        <div className="rh-summary-label">Đã xác minh / đã chuyển</div>
        <div className="rh-summary-value">{accepted}</div>
      </article>
    </section>
  )
}

RequestHistorySummaryCards.propTypes = {
  total: PropTypes.number.isRequired,
  processing: PropTypes.number.isRequired,
  needMore: PropTypes.number.isRequired,
  accepted: PropTypes.number.isRequired,
}

