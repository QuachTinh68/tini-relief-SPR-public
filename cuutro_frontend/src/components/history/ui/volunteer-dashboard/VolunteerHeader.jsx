import PropTypes from 'prop-types'

export default function VolunteerHeader({ onFilterChange, filter }) {
  return (
    <div className="vdb-topbar">
      <div>
        <h2>Tổng quan tác nghiệp</h2>
        <p>Tối ưu thao tác nhanh cho tình nguyện viên tuyến đầu</p>
      </div>
      <div className="vdb-toolbar">
        <select value={filter} onChange={(e) => onFilterChange(e.target.value)} className="vdb-select">
          <option value="ALL">Tất cả nhiệm vụ</option>
          <option value="TODAY">Trong hôm nay</option>
          <option value="URGENT">Khẩn/SOS</option>
          <option value="PENDING">Chưa hoàn thành</option>
          <option value="OVERDUE">Quá hạn</option>
          <option value="WAIT_ADMIN">Chờ Admin xác nhận</option>
          <option value="DONE">Đã hoàn tất</option>
        </select>
      </div>
    </div>
  )
}

VolunteerHeader.propTypes = {
  onFilterChange: PropTypes.func.isRequired,
  filter: PropTypes.string.isRequired,
}

