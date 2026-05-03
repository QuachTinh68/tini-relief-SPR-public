import PropTypes from 'prop-types'

export default function VolunteerSidebar({ collapsed, onToggle, activeKey, onSelect }) {
  const items = [
    ['overview', 'fa-gauge-high', 'Tổng quan'],
    ['schedule', 'fa-calendar-days', 'Lịch phân công'],
    ['verify', 'fa-clipboard-check', 'Yêu cầu cần xác minh'],
    ['assigned-campaigns', 'fa-people-carry-box', 'Chiến dịch được giao'],
    ['reports', 'fa-file-lines', 'Báo cáo chiến dịch'],
    ['map', 'fa-map-location-dot', 'Bản đồ nhiệm vụ'],
    ['home', 'fa-home', 'Trang chủ'],
  ]
  return (
    <aside className="vdb-sidebar">
      <div className="vdb-menu-tools">
        <button type="button" className="vdb-hamburger-btn" onClick={onToggle} aria-expanded={!collapsed}>
          <i className="fa-solid fa-bars" />
          <span className="vdb-menu-text">Menu</span>
        </button>
      </div>
      <ul className="vdb-menu">
        {items.map(([key, icon, label]) => (
          <li key={label}>
            <button type="button" className={`vdb-menu-btn ${activeKey === key ? 'active' : ''}`} onClick={() => onSelect(key)}>
              <i className={`fa-solid ${icon}`} />
              <span className="vdb-menu-text">{label}</span>
            </button>
          </li>
        ))}
      </ul>
    </aside>
  )
}

VolunteerSidebar.propTypes = {
  collapsed: PropTypes.bool,
  onToggle: PropTypes.func.isRequired,
  activeKey: PropTypes.string,
  onSelect: PropTypes.func,
}

VolunteerSidebar.defaultProps = {
  collapsed: false,
  activeKey: 'overview',
  onSelect: () => {},
}

