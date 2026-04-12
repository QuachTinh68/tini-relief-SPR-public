import PropTypes from 'prop-types'

/** 5 ô thống kê — giống summary-grid HTML (không logic). */
export default function AdminRequestSummaryFive({ stats }) {
  const s = stats || {}
  return (
    <section className="arm-summary-grid">
      <article className="arm-summary-card arm-accent-neutral">
        <div className="arm-summary-label">Tổng yêu cầu</div>
        <div className="arm-summary-value">{s.totalCount ?? 0}</div>
      </article>
      <article className="arm-summary-card arm-accent-blue">
        <div className="arm-summary-label">Chờ tiếp nhận</div>
        <div className="arm-summary-value">{s.waitingCount ?? 0}</div>
      </article>
      <article className="arm-summary-card arm-accent-amber">
        <div className="arm-summary-label">Cần bổ sung</div>
        <div className="arm-summary-value">{s.needMoreCount ?? 0}</div>
      </article>
      <article className="arm-summary-card arm-accent-blue">
        <div className="arm-summary-label">Đang xác minh</div>
        <div className="arm-summary-value">{s.verifyingCount ?? 0}</div>
      </article>
      <article className="arm-summary-card arm-accent-green">
        <div className="arm-summary-label">Đã xác minh</div>
        <div className="arm-summary-value">{s.verifiedCount ?? 0}</div>
      </article>
    </section>
  )
}

AdminRequestSummaryFive.propTypes = {
  stats: PropTypes.shape({
    totalCount: PropTypes.number,
    waitingCount: PropTypes.number,
    needMoreCount: PropTypes.number,
    verifyingCount: PropTypes.number,
    verifiedCount: PropTypes.number,
  }),
}

AdminRequestSummaryFive.defaultProps = {
  stats: {},
}
