import PropTypes from 'prop-types'

export default function CampaignsManagerToolbar({
  search,
  onSearchChange,
  status,
  onStatusChange,
  statusOptions,
}) {
  return (
    <div className="acm-toolbar">
      <div className="acm-search">
        <div className="acm-search-wrap">
          <i className="fa-solid fa-magnifying-glass acm-search-icon" aria-hidden="true" />
          <input
            id="acm-search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm mã, tên chiến dịch, địa bàn, yêu cầu gốc..."
          />
        </div>
      </div>
      <select id="acm-status" value={status} onChange={(e) => onStatusChange(e.target.value)} aria-label="Lọc trạng thái">
        {statusOptions.map((o) => (
          <option key={o.value || 'ALL'} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  )
}

CampaignsManagerToolbar.propTypes = {
  search: PropTypes.string.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  status: PropTypes.string.isRequired,
  onStatusChange: PropTypes.func.isRequired,
  statusOptions: PropTypes.arrayOf(
    PropTypes.shape({ value: PropTypes.string, label: PropTypes.string.isRequired }),
  ).isRequired,
}
