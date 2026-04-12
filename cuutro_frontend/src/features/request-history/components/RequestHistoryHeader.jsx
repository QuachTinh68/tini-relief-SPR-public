import PropTypes from 'prop-types'

export default function RequestHistoryHeader({ onRefresh, onCreate }) {
  return (
    <header className="rh-topbar">
      <div>
        <div className="rh-eyebrow">TiNi Relief</div>
        <h1>Lịch sử yêu cầu cứu trợ</h1>
      </div>
      <div className="rh-topbar-actions">
        <button className="rh-btn rh-btn-light" type="button" onClick={onRefresh}>
          Làm mới
        </button>
        <button className="rh-btn rh-btn-primary" type="button" onClick={onCreate}>
          Tạo yêu cầu mới
        </button>
      </div>
    </header>
  )
}

RequestHistoryHeader.propTypes = {
  onRefresh: PropTypes.func.isRequired,
  onCreate: PropTypes.func.isRequired,
}

