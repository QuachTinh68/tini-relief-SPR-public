import PropTypes from 'prop-types'

export default function VolunteerScheduleToolbar({
  calendarTitle,
  calendarSubtitle,
  view,
  onViewChange,
  onPrev,
  onNext,
  onToday,
  typeFilter,
  onTypeFilter,
  statusFilter,
  onStatusFilter,
  searchInput,
  onSearchInput,
  verificationOpenCount,
}) {
  const verifyLabel = `Xác minh yêu cầu${verificationOpenCount != null ? ` (${verificationOpenCount})` : ''}`
  return (
    <>
      <div className="vsc-toolbar">
        <div>
          <div className="vsc-title">{calendarTitle}</div>
          <div className="vsc-muted">{calendarSubtitle}</div>
        </div>
        <div className="vsc-tools">
          <button type="button" className="vsc-btn vsc-btn-light" onClick={onPrev}>
            <i className="fa-solid fa-chevron-left" />
          </button>
          <button type="button" className="vsc-btn vsc-btn-light" onClick={onToday}>
            Hôm nay
          </button>
          <button type="button" className="vsc-btn vsc-btn-light" onClick={onNext}>
            <i className="fa-solid fa-chevron-right" />
          </button>
        </div>
      </div>
      <div className="vsc-toolbar">
        <div className="vsc-tools">
          {['day', 'week', 'month', 'year'].map((v) => (
            <button
              key={v}
              type="button"
              className={`vsc-view ${view === v ? 'on' : ''}`}
              onClick={() => onViewChange(v)}
            >
              {v === 'day' ? 'Ngày' : v === 'week' ? 'Tuần' : v === 'month' ? 'Tháng' : 'Năm'}
            </button>
          ))}
        </div>
        <div className="vsc-tools">
          <select className="vsc-input" value={typeFilter} onChange={(e) => onTypeFilter(e.target.value)}>
            <option value="ALL">Tất cả nghiệp vụ</option>
            <option value="VERIFY">{verifyLabel}</option>
            <option value="CAMPAIGN">Chiến dịch (tham gia)</option>
            <option value="CAMPAIGN_MANAGE">Chiến dịch (điều phối)</option>
            <option value="REPORT">Báo cáo</option>
            <option value="REMINDER">Nhắc hẹn cá nhân</option>
          </select>
          <select className="vsc-input" value={statusFilter} onChange={(e) => onStatusFilter(e.target.value)}>
            <option value="ALL">Tất cả trạng thái</option>
            <option value="ASSIGNED">Được giao</option>
            <option value="IN_PROGRESS">Đang xử lý</option>
            <option value="SUBMITTED">Chờ Admin</option>
            <option value="DONE">Hoàn tất</option>
            <option value="OVERDUE">Quá hạn</option>
          </select>
          <input
            className="vsc-input"
            placeholder="Tìm mã, chiến dịch, địa bàn..."
            value={searchInput}
            onChange={(e) => onSearchInput(e.target.value)}
          />
        </div>
      </div>
    </>
  )
}

VolunteerScheduleToolbar.propTypes = {
  calendarTitle: PropTypes.string.isRequired,
  calendarSubtitle: PropTypes.string.isRequired,
  view: PropTypes.string.isRequired,
  onViewChange: PropTypes.func.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  onToday: PropTypes.func.isRequired,
  typeFilter: PropTypes.string.isRequired,
  onTypeFilter: PropTypes.func.isRequired,
  statusFilter: PropTypes.string.isRequired,
  onStatusFilter: PropTypes.func.isRequired,
  searchInput: PropTypes.string.isRequired,
  onSearchInput: PropTypes.func.isRequired,
  verificationOpenCount: PropTypes.number,
}
