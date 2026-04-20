import PropTypes from 'prop-types'

export default function CampaignsViewToggle({ viewMode, onList, onGrid }) {
  return (
    <div className="acm-view-toggle">
      <button
        type="button"
        className={`acm-view-btn ${viewMode === 'list' ? 'is-active' : ''}`}
        onClick={onList}
        title="Hiển thị danh sách"
      >
        <i className="fa-solid fa-list" />
      </button>
      <button
        type="button"
        className={`acm-view-btn ${viewMode === 'grid' ? 'is-active' : ''}`}
        onClick={onGrid}
        title="Hiển thị lưới"
      >
        <i className="fa-solid fa-grip" />
      </button>
    </div>
  )
}

CampaignsViewToggle.propTypes = {
  viewMode: PropTypes.oneOf(['list', 'grid']).isRequired,
  onList: PropTypes.func.isRequired,
  onGrid: PropTypes.func.isRequired,
}
