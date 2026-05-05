import StatsCard from './StatsCard'

export default function ReportStatsGrid({ stats }) {
  return (
    <section className="acr-grid5">
      <StatsCard
        tone="slate"
        iconClass="fa-file-pdf"
        label="Tổng báo cáo"
        value={stats?.totalCount ?? 0}
        hint="PDF hậu chiến dịch"
      />
      <StatsCard
        tone="purple"
        iconClass="fa-hourglass-half"
        label="Chờ xử lý"
        value={stats?.pendingCount ?? 0}
        hint="chờ duyệt/bổ sung"
      />
      <StatsCard
        tone="amber"
        iconClass="fa-circle-check"
        label="Đã duyệt"
        value={stats?.approvedCount ?? 0}
        hint="có thể public"
      />
      <StatsCard
        tone="success"
        iconClass="fa-globe"
        label="Đã public"
        value={stats?.publishedCount ?? 0}
        hint="User/Guest xem được"
      />
    </section>
  )
}

