import PropTypes from 'prop-types'
import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'

const KPI_TARGETS = {
  verify: '/volunteer/dashboard?tab=verify&verifyStatus=FIELD_VERIFYING_OPEN',
  manage: '/volunteer/dashboard?tab=assigned-campaigns',
  report: '/volunteer/dashboard?tab=reports',
  overdue: '/volunteer/dashboard?tab=verify&verifyStatus=FIELD_VERIFYING_OPEN&verifyOverdue=1',
  pending: '/volunteer/dashboard?tab=overview&kpiTask=WAIT_ADMIN',
  done: '/volunteer/dashboard?tab=overview&kpiTask=DONE',
}

function KpiCard({ variant, icon, title, value, subtitle, onNavigate }) {
  const go = () => onNavigate(variant)

  return (
    <article
      role="button"
      tabIndex={0}
      className={`vdb-kpi-card vdb-kpi-card--${variant} vdb-kpi-card--interactive`}
      aria-label={`${title}: ${value}. Mở trang liên quan.`}
      onClick={go}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          go()
        }
      }}
    >
      <div className="vdb-kpi-card-head">
        <span className="vdb-kpi-card-title">{title}</span>
        <i className={`fa-solid ${icon}`} aria-hidden />
      </div>
      <div className="kpi-value">{value}</div>
      <div className="kpi-subtitle">{subtitle}</div>
    </article>
  )
}

KpiCard.propTypes = {
  variant: PropTypes.string.isRequired,
  icon: PropTypes.string.isRequired,
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  subtitle: PropTypes.string.isRequired,
  onNavigate: PropTypes.func.isRequired,
}

export default function VolunteerKpiGrid({ kpis, verificationCounts }) {
  const navigate = useNavigate()

  const onNavigate = useCallback(
    (variant) => {
      const path = KPI_TARGETS[variant]
      if (path) navigate(path)
    },
    [navigate],
  )

  const v = kpis || {}
  const vc = verificationCounts || {}
  const cards = [
    {
      variant: 'verify',
      icon: 'fa-magnifying-glass-location',
      title: 'Cần xác minh',
      subtitle: 'yêu cầu cứu trợ',
      value: vc.openCount ?? (v.verificationNeededCount ?? 0),
    },
    {
      variant: 'manage',
      icon: 'fa-people-carry-box',
      title: 'Cần quản lý',
      subtitle: 'chiến dịch đang quản lý',
      value: v.managementNeededCount ?? 0,
    },
    {
      variant: 'report',
      icon: 'fa-file-pen',
      title: 'Cần báo cáo',
      subtitle: 'chiến dịch kết thúc',
      value: v.closeoutReportNeededCount ?? 0,
    },
    {
      variant: 'overdue',
      icon: 'fa-triangle-exclamation',
      title: 'Quá hạn',
      subtitle: 'cần ưu tiên xử lý',
      value: vc.overdueCount ?? (v.overdueCount ?? 0),
    },
    {
      variant: 'pending',
      icon: 'fa-hourglass-half',
      title: 'Chờ Admin',
      subtitle: 'đã gửi/chờ xác nhận',
      value: v.pendingAdminCount ?? 0,
    },
    {
      variant: 'done',
      icon: 'fa-circle-check',
      title: 'Hoàn tất',
      subtitle: 'nhiệm vụ đã đóng',
      value: v.completedCount ?? 0,
    },
  ]

  return (
    <section className="vdb-kpi-grid">
      {cards.map((c) => (
        <KpiCard
          key={c.variant}
          variant={c.variant}
          icon={c.icon}
          title={c.title}
          value={c.value}
          subtitle={c.subtitle}
          onNavigate={onNavigate}
        />
      ))}
    </section>
  )
}

VolunteerKpiGrid.propTypes = {
  kpis: PropTypes.object,
  verificationCounts: PropTypes.shape({
    openCount: PropTypes.number,
    overdueCount: PropTypes.number,
  }),
}
