import { formatMoney } from '../utils/myDonationsMapper'

const SUMMARY_CARDS = [
  { key: 'totalCampaigns', label: 'Tổng số chiến dịch đã ủng hộ', iconClass: 'fa-solid fa-layer-group', className: 'md-s1' },
  { key: 'totalTurns', label: 'Tổng số lượt ủng hộ', iconClass: 'fa-solid fa-list-check', className: 'md-s2' },
  { key: 'processingCount', label: 'Ủng hộ đang xử lý', iconClass: 'fa-regular fa-clock', className: 'md-s3' },
  { key: 'completedCampaigns', label: 'Chiến dịch đã hoàn tất', iconClass: 'fa-solid fa-circle-check', className: 'md-s4' },
  { key: 'totalValue', label: 'Tổng giá trị đã ủng hộ', iconClass: 'fa-solid fa-wallet', className: 'md-s5' },
]

export default function DonationSummaryCards({ summary }) {
  return (
    <section className="md-summary-grid">
      {SUMMARY_CARDS.map((card) => {
        const value = card.key === 'totalValue'
          ? formatMoney(summary?.[card.key])
          : String(summary?.[card.key] ?? 0)
        return (
          <article className={`md-summary-card ${card.className}`} key={card.key}>
            <div className="icon" aria-hidden>
              <i className={card.iconClass} />
            </div>
            <div className="label">{card.label}</div>
            <div className="value">{value}</div>
          </article>
        )
      })}
    </section>
  )
}

