import PropTypes from 'prop-types'
import { RELIEF_REQUEST_STATUS_OPTIONS } from '../../common/constants/reliefRequestStatus'

export default function RequestHistoryFilters({
  status,
  severity,
  query,
  onStatusChange,
  onSeverityChange,
  onQueryChange,
  onClear,
}) {
  const hasFilter = Boolean(
    (status && status !== 'ALL')
    || severity
    || (query && String(query).trim()),
  )

  return (
    <section className="rh-toolbar">
      <div className="rh-toolbar-field">
        <label htmlFor="statusDropdown">Trạng thái</label>
        <select id="statusDropdown" value={status} onChange={(event) => onStatusChange(event.target.value)}>
          <option value="ALL">Tất cả trạng thái</option>
          {RELIEF_REQUEST_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      </div>

      <div className="rh-toolbar-right">
        <div className="rh-toolbar-field">
          <label htmlFor="filterUrgency">Mức độ khẩn</label>
          <select id="filterUrgency" value={severity} onChange={(event) => onSeverityChange(event.target.value)}>
            <option value="">Mọi mức độ</option>
            <option value="CRITICAL">Đặc biệt khẩn</option>
            <option value="HIGH">Cao</option>
            <option value="MEDIUM">Vừa</option>
            <option value="LOW">Thấp</option>
          </select>
        </div>

        <div className="rh-toolbar-field rh-toolbar-field--search">
          <label htmlFor="searchBox">Tìm kiếm</label>
          <div className="rh-search-wrap">
            <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
            <input
              id="searchBox"
              type="text"
              value={query}
              onChange={(event) => onQueryChange(event.target.value)}
              placeholder="Mã yêu cầu, địa chỉ, tiêu đề..."
            />
            {hasFilter ? (
              <button className="rh-clear-btn" type="button" onClick={onClear} title="Xóa bộ lọc">
                <i className="fa-solid fa-xmark" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}

RequestHistoryFilters.propTypes = {
  status: PropTypes.string.isRequired,
  severity: PropTypes.string.isRequired,
  query: PropTypes.string.isRequired,
  onStatusChange: PropTypes.func.isRequired,
  onSeverityChange: PropTypes.func.isRequired,
  onQueryChange: PropTypes.func.isRequired,
  onClear: PropTypes.func,
}

RequestHistoryFilters.defaultProps = {
  onClear: () => {},
}

