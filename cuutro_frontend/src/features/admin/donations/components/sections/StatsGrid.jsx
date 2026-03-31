function formatMoney(v) {
  const n = Number(v || 0)
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(Number.isFinite(n) ? n : 0))}đ`
}

export default function StatsGrid({ stats }) {
  const cards = [
    { id: 'money', label: 'Tổng tiền hôm nay', value: formatMoney(stats?.totalTodayAmount), icon: 'fa-sack-dollar', tone: 'money' },
    { id: 'pending', label: 'Chờ xác nhận', value: String(stats?.pendingCount || 0), icon: 'fa-hourglass-half', tone: 'pending' },
    { id: 'shipping', label: 'Đang vận chuyển', value: String(stats?.shippingCount || 0), icon: 'fa-truck-fast', tone: 'shipping' },
    { id: 'done', label: 'Đã nhận / Hoàn thành', value: String(stats?.completedCount || 0), icon: 'fa-circle-check', tone: 'done' },
    { id: 'rejected', label: 'Từ chối / Đã hủy', value: String(stats?.rejectedCount || 0), icon: 'fa-circle-xmark', tone: 'rejected' },
  ]
  return (
    <section className="adn-stats">
      {cards.map((card) => (
        <article key={card.id} className={`adn-stat adn-stat--${card.tone}`}>
          <div className="adn-stat-label"><i className={`fa-solid ${card.icon}`} />{card.label}</div>
          <div className="adn-stat-value">{card.value}</div>
        </article>
      ))}
    </section>
  )
}
