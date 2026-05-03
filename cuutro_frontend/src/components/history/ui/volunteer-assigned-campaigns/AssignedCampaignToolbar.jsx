import PropTypes from 'prop-types'

export default function AssignedCampaignToolbar({ campaignOptions, campaignId, onCampaignChange, campaignSearch, onCampaignSearch }) {
  return (
    <article className="campaign-toolbar">
      <div className="campaign-controls">
        <select
          value={campaignId}
          onChange={(event) => onCampaignChange(event.target.value)}
          title="Chọn chiến dịch để lọc dữ liệu"
        >
          {campaignOptions.map((campaign) => (
            <option
              key={campaign.id}
              value={campaign.id}
              title={campaign.id === 'ALL' ? campaign.name : `${campaign.code} · ${campaign.name} · ${campaign.point || 'Điểm tập kết'}`}
            >
              {campaign.name}
            </option>
          ))}
        </select>
        <div className="campaign-search-box">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          <input
            type="search"
            value={campaignSearch}
            onChange={(event) => onCampaignSearch(event.target.value)}
            placeholder="Tìm theo mã, tên hoặc điểm tập kết..."
            aria-label="Tìm chiến dịch được giao"
          />
          {campaignSearch ? (
            <button
              type="button"
              className="campaign-search-clear"
              onClick={() => onCampaignSearch('')}
              aria-label="Xóa từ khóa tìm kiếm"
            >
              <i className="fa-solid fa-xmark" aria-hidden="true" />
            </button>
          ) : null}
        </div>
      </div>
    </article>
  )
}

AssignedCampaignToolbar.propTypes = {
  campaignOptions: PropTypes.arrayOf(PropTypes.shape({ id: PropTypes.string, code: PropTypes.string, name: PropTypes.string, point: PropTypes.string })).isRequired,
  campaignId: PropTypes.string.isRequired,
  onCampaignChange: PropTypes.func.isRequired,
  campaignSearch: PropTypes.string.isRequired,
  onCampaignSearch: PropTypes.func.isRequired,
}
