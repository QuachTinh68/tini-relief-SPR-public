/** Volunteer_profile.verified_status → nhãn hiển thị (đồng bộ phần đăng ký / xác minh). */
function volunteerVerifiedDisplay(code) {
  const key = String(code || 'PENDING').trim().toUpperCase()
  const map = {
    PENDING: 'Chờ duyệt',
    VERIFIED: 'Đã xác minh',
    REJECTED: 'Từ chối',
    NEED_MORE_INFO: 'Cần bổ sung',
    NONE: 'Không áp dụng',
  }
  return map[key] || (key ? key : 'Chờ duyệt')
}

function ageFromDob(dob) {
  if (!dob) return ''
  const d = new Date(dob)
  const now = new Date()
  let age = now.getFullYear() - d.getFullYear()
  const monthGap = now.getMonth() - d.getMonth()
  if (monthGap < 0 || (monthGap === 0 && now.getDate() < d.getDate())) age -= 1
  return `${dob} · ${age} tuổi`
}

function OverviewItem({ label, value, icon }) {
  return (
    <div className="overview-item">
      <div className="overview-label"><i className={icon} />{label}</div>
      <div className="overview-value">{value || '—'}</div>
    </div>
  )
}

export default function VolunteerOverviewCard({ profile }) {
  const v = profile?.volunteer || {}
  return (
    <section className="aid-row two-col-8-4">
      <article className="aid-card aid-col-8">
        <div className="aid-card-header">
          <div>
            <div className="aid-title">Thông tin cá nhân & hồ sơ xác minh</div>
            <div className="aid-sub">Dữ liệu chính từ users + volunteer_profile.</div>
          </div>
          <span className="badge green">
            <i className="fa-solid fa-circle-check" /> {volunteerVerifiedDisplay(v.verifiedStatus)}
          </span>
        </div>
        <div className="overview-grid">
          <div className="overview-section">
            <div className="overview-heading">Thông tin tài khoản</div>
            <OverviewItem label="User ID" value={profile?.userId} icon="fa-solid fa-fingerprint" />
            <OverviewItem label="Họ tên" value={profile?.fullName} icon="fa-solid fa-user" />
            <OverviewItem label="Ngày sinh" value={ageFromDob(profile?.dob)} icon="fa-solid fa-cake-candles" />
            <OverviewItem label="Email" value={profile?.email} icon="fa-solid fa-envelope" />
            <OverviewItem label="Số điện thoại" value={profile?.phone} icon="fa-solid fa-phone" />
          </div>
          <div className="overview-section">
            <div className="overview-heading">Thông tin xác minh Volunteer</div>
            <OverviewItem label="CCCD" value={v.cccdNumber} icon="fa-solid fa-id-card" />
            <OverviewItem label="GPLX" value={v.driverLicenseNo || 'Không có'} icon="fa-solid fa-car" />
            <OverviewItem label="Hạng GPLX" value={v.driverLicenseClass} icon="fa-solid fa-road" />
            <OverviewItem label="Địa chỉ hoạt động" value={v.addressText} icon="fa-solid fa-map-location-dot" />
            <OverviewItem
              label="Liên hệ khẩn cấp"
              value={`${v.emergencyName || '—'} · ${v.emergencyPhone || '—'}`}
              icon="fa-solid fa-triangle-exclamation"
            />
          </div>
        </div>
      </article>
    </section>
  )
}
