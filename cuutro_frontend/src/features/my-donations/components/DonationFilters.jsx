const STATUS_LABELS = {
  PLEDGED: 'Đã đăng ký',
  APPROVED: 'Đã duyệt',
  CONFIRMED: 'Đã xác nhận',
  COMPLETED: 'Đã hoàn tất',
  REJECTED: 'Bị từ chối',
  CANCELLED: 'Đã hủy',
  PENDING: 'Đang xử lý',
  VERIFIED: 'Đã xác minh',
  NEED_MORE_INFO: 'Cần bổ sung thông tin',
  PAID_PENDING_CONFIRM: 'Chờ xác nhận thanh toán',
  SCHEDULED: 'Đã hẹn / đang gửi',
}

function statusLabel(status) {
  return STATUS_LABELS[status] || status
}

export default function DonationFilters({ filters, onChange, onReset, statusOptions = [] }) {
  return (
    <div className="md-filters">
      <div className="md-filter-field search">
        <span className="md-filter-icon" aria-hidden>
          <i className="fa-solid fa-magnifying-glass" />
        </span>
        <input
          type="text"
          placeholder="Tìm theo tên chiến dịch / hạng mục..."
          value={filters.query}
          onChange={(e) => onChange({ query: e.target.value })}
        />
      </div>

      <div className="md-filter-field">
        <span className="md-filter-icon" aria-hidden>
          <i className="fa-solid fa-circle-check" />
        </span>
        <select value={filters.status} onChange={(e) => onChange({ status: e.target.value })}>
          <option value="all">Trạng thái</option>
          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {statusLabel(status)}
            </option>
          ))}
        </select>
      </div>

      <div className="md-filter-field">
        <span className="md-filter-icon" aria-hidden>
          <i className="fa-regular fa-calendar-days" />
        </span>
        <select value={filters.timeRange} onChange={(e) => onChange({ timeRange: e.target.value })}>
          <option value="all">Thời gian</option>
          <option value="7d">7 ngày gần nhất</option>
          <option value="30d">30 ngày gần nhất</option>
          <option value="quarter">Quý này</option>
          <option value="year">Năm nay</option>
        </select>
      </div>

      <div className="md-filter-field">
        <span className="md-filter-icon" aria-hidden>
          <i className="fa-solid fa-arrow-up-down" />
        </span>
        <select value={filters.sortBy} onChange={(e) => onChange({ sortBy: e.target.value })}>
          <option value="newest">Mới nhất</option>
          <option value="oldest">Cũ nhất</option>
          <option value="highest">Giá trị cao nhất</option>
        </select>
      </div>

      <button className="md-btn" type="button" onClick={onReset} aria-label="Đặt lại bộ lọc" title="Đặt lại bộ lọc">
        <i className="fa-solid fa-rotate-left" aria-hidden />
      </button>
    </div>
  )
}

