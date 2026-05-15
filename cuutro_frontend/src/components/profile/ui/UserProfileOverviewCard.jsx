function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

function roleVi(value) {
  const key = String(value || '').toUpperCase()
  if (key === 'ADMIN') return 'Quản trị viên'
  if (key === 'VOLUNTEER') return 'Tình nguyện viên'
  if (key === 'USER') return 'Người dùng'
  return value || '—'
}

function statusVi(value) {
  const key = String(value || '').toUpperCase()
  if (key === 'ACTIVE') return 'Đang hoạt động'
  if (key === 'SUSPENDED') return 'Tạm khóa'
  if (key === 'DELETED') return 'Đã xóa'
  return value || '—'
}

function Line({ label, value }) {
  return (
    <div className="up-overview-line">
      <span>{label}</span>
      <strong>{value || '—'}</strong>
    </div>
  )
}

export default function UserProfileOverviewCard({ profile }) {
  return (
    <section className="up-card">
      <h2>Tổng quan hồ sơ</h2>
      <div className="up-overview-grid">
        <div className="up-overview-col">
          <Line label="Họ tên" value={profile?.fullName} />
          <Line label="Ngày sinh" value={profile?.dob} />
          <Line label="Email" value={profile?.email} />
          <Line label="Số điện thoại" value={profile?.phone} />
          <Line label="Địa chỉ" value={profile?.address} />
        </div>
        <div className="up-overview-col">
          <Line label="User ID" value={profile?.id} />
          <Line label="Vai trò" value={roleVi(profile?.role)} />
          <Line label="Trạng thái" value={statusVi(profile?.status)} />
          <Line label="Ngày tạo" value={formatDate(profile?.createdAt)} />
          <Line label="Cập nhật cuối" value={formatDate(profile?.updatedAt)} />
        </div>
      </div>
    </section>
  )
}
