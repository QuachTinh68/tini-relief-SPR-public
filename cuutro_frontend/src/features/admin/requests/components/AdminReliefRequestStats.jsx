import PropTypes from 'prop-types'
import StatCard from '../../common/components/StatCard'

export default function AdminReliefRequestStats({ stats }) {
  return (
    <section className="stats-grid">
      <StatCard className="stat-card accent-yellow" iconClassName="fa-solid fa-inbox" label="Mới tiếp nhận" value={stats.submittedCount || 0} />
      <StatCard className="stat-card accent-blue" iconClassName="fa-solid fa-spinner" label="Đang xác minh" value={stats.verifyingCount || 0} />
      <StatCard className="stat-card accent-green" iconClassName="fa-solid fa-check-double" label="Đã duyệt tuần này" value={stats.approvedThisWeekCount || 0} />
      <StatCard className="stat-card accent-red" iconClassName="fa-solid fa-triangle-exclamation" label="Đặc biệt khẩn" value={stats.criticalCount || 0} />
    </section>
  )
}

AdminReliefRequestStats.propTypes = {
  stats: PropTypes.shape({
    submittedCount: PropTypes.number,
    verifyingCount: PropTypes.number,
    approvedThisWeekCount: PropTypes.number,
    criticalCount: PropTypes.number,
  }).isRequired,
}

