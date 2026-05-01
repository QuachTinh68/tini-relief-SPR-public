import PropTypes from 'prop-types'

export default function AssignedCampaignToolbar({ campaignOptions, campaignId, onCampaignChange, campaignSearch, onCampaignSearch }) {
  return (
    <article className="campaign-toolbar">
      <div className="campaign-controls">
        <select value={campaignId} onChange={(event) => onCampaignChange(event.target.value)}>
          {campaignOptions.map((campaign) => (
            <option key={campaign.id} value={campaign.id}>
              {campaign.code} · {campaign.name} · {campaign.point}
            </option>
          ))}
        </select>
        <input
          type="search"
          value={campaignSearch}
          onChange={(event) => onCampaignSearch(event.target.value)}
          placeholder="Tìm mã / tên chiến dịch..."
        />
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
