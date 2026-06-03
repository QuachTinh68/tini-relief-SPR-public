import StatsCard from './StatsCard'

export default function ReportStatsGrid({ stats }) {
  return (
    <section className="acr-grid5">
      <StatsCard
        className="accent-blue"
        iconClass="fa-file-pdf"
        label="Tổng báo cáo"
        value={stats?.totalCount ?? 0}
      />
      <StatsCard
        className="accent-amber"
        iconClass="fa-hourglass-half"
        label="Chờ xử lý"
        value={stats?.pendingCount ?? 0}
      />
      <StatsCard
        className="accent-green"
        iconClass="fa-circle-check"
        label="Đã duyệt"
        value={stats?.approvedCount ?? 0}
      />
      <StatsCard
        className="accent-purple"
        iconClass="fa-globe"
        label="Đã public"
        value={stats?.publishedCount ?? 0}
      />
    </section>
  )
}
