import PropTypes from 'prop-types'

function formatToday() {
  return new Date().toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function VolunteerPageHeader({ fullName, roleLabel }) {
  return (
    <header className="vdb-app-header">
      <div className="vdb-brand">
        <div className="vdb-brand-mark">TR</div>
        <div className="vdb-brand-name">TiNi Relief</div>
      </div>
      <div className="vdb-header-center">
        <div className="vdb-header-meta">{formatToday()}</div>
        <div className="vdb-header-greeting">Chào mừng quay trở lại, hôm nay hãy ưu tiên các nhiệm vụ khẩn và cập nhật báo cáo đúng hạn</div>
      </div>
      <div className="vdb-avatar-mini">
        <span className="vdb-avatar-pic">{String(fullName || 'A').charAt(0).toUpperCase()}</span>
        <span className="vdb-avatar-who">
          <span className="vdb-avatar-name">{fullName || 'Volunteer'}</span>
          <span className="vdb-avatar-role">{roleLabel}</span>
        </span>
      </div>
    </header>
  )
}

VolunteerPageHeader.propTypes = {
  fullName: PropTypes.string,
  roleLabel: PropTypes.string,
}

VolunteerPageHeader.defaultProps = {
  fullName: 'Nguyễn Minh An',
  roleLabel: 'VOLUNTEER · VERIFIED',
}
