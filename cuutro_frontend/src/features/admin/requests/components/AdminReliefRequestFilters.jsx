import PropTypes from 'prop-types'

import { RELIEF_REQUEST_STATUS_OPTIONS } from '../../../common/constants/reliefRequestStatus'

/** Bộ lọc — dùng class `filters` giống trang đóng góp (adminDonations.css). */
export default function AdminReliefRequestFilters({
  searchText,
  status,
  severity,
  onSearchTextChange,
  onStatusChange,
  onSeverityChange,
}) {
  return (
    <div className="filters arr-request-filters">
      <input
        type="text"
        placeholder="Tìm mã, tiêu đề, SĐT, địa chỉ..."
        value={searchText}
        onChange={(event) => onSearchTextChange(event.target.value)}
      />

      <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
        <option value="ALL">Tất cả trạng thái</option>
        {RELIEF_REQUEST_STATUS_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      <select value={severity} onChange={(event) => onSeverityChange(event.target.value)}>
        <option value="ALL">Tất cả mức độ</option>
        <option value="CRITICAL">Đặc biệt khẩn</option>
        <option value="HIGH">Cao</option>
        <option value="MEDIUM">Vừa</option>
        <option value="LOW">Thấp</option>
      </select>
    </div>
  )
}

AdminReliefRequestFilters.propTypes = {
  searchText: PropTypes.string.isRequired,
  status: PropTypes.string.isRequired,
  severity: PropTypes.string.isRequired,
  onSearchTextChange: PropTypes.func.isRequired,
  onStatusChange: PropTypes.func.isRequired,
  onSeverityChange: PropTypes.func.isRequired,
}
