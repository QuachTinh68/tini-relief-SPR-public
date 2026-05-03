import PropTypes from 'prop-types'

const ENDED_STATUSES = new Set(['CLOSED', 'COMPLETED', 'ARCHIVED', 'FUNDRAISING_CLOSED'])

function NeedRow({ need }) {
  const pct = Math.min(100, Math.round(((need.received || 0) / (need.target || 1)) * 100))
  const missing = Math.max(0, (need.target || 0) - (need.received || 0))
  return (
    <div className="need-card">
      <div className="need-top">
        <strong>{need.name}</strong>
        <span className={`need-missing ${missing > 0 ? 'need-warning' : ''}`}>Thiếu {missing} {need.unit}</span>
      </div>
      <div className="need-progress"><i style={{ width: `${pct}%` }} /></div>
      <div className="need-extra">Mục tiêu: <strong>{need.target}</strong> | Đã nhận: <strong>{need.received}</strong> ({pct}%)</div>
    </div>
  )
}

export default function AssignedCampaignOverview({ campaignDetail, selectedAll, factRows, onOpenReport, onCloseCampaign }) {
  const endDate = campaignDetail?.end ? new Date(campaignDetail.end) : null
  const endedByDate = endDate && !Number.isNaN(endDate.getTime()) ? endDate.getTime() < Date.now() : false
  const endedByStatus = ENDED_STATUSES.has(String(campaignDetail?.status || '').toUpperCase())
  const canShowCloseoutReport = endedByDate || endedByStatus
  const handleCloseCampaign = () => {
    const confirmed = window.confirm('Bạn có chắc chắn muốn kết thúc chiến dịch này không?')
    if (!confirmed) return
    onCloseCampaign()
  }

  return (
    <section className="campaign-overview" style={selectedAll ? { gridTemplateColumns: '1fr' } : undefined}>
      <article className="campaign-hero">
        <h3>{selectedAll ? 'Tổng quan tất cả chiến dịch được giao' : `${campaignDetail.code} · ${campaignDetail.name}`}</h3>
        <p>{selectedAll ? `Volunteer đang xem ${factRows.campaigns} chiến dịch được giao.` : campaignDetail.description}</p>
        <div className="campaign-facts">
          {factRows.facts.map((fact) => <div key={fact.label} className="fact-item"><span>{fact.label}: <strong>{fact.value}</strong></span></div>)}
        </div>
        {!selectedAll ? (
          <div className="campaign-cta">
            {canShowCloseoutReport ? (
              <button type="button" className="btn btn-primary" onClick={onOpenReport}>Báo cáo tổng kết</button>
            ) : null}
            <button type="button" className="btn btn-danger" onClick={handleCloseCampaign}>Kết thúc chiến dịch</button>
          </div>
        ) : null}
      </article>
      {!selectedAll ? (
        <article className="panel">
          <h3>Tiến độ nhu cầu chiến dịch</h3>
          <div className="need-list">{(campaignDetail.needs || []).map((need) => <NeedRow key={need.name} need={need} />)}</div>
        </article>
      ) : null}
    </section>
  )
}

NeedRow.propTypes = { need: PropTypes.shape({ name: PropTypes.string, unit: PropTypes.string, target: PropTypes.number, received: PropTypes.number }).isRequired }

AssignedCampaignOverview.propTypes = {
  campaignDetail: PropTypes.shape({
    code: PropTypes.string,
    name: PropTypes.string,
    description: PropTypes.string,
    status: PropTypes.string,
    end: PropTypes.string,
    needs: PropTypes.array,
  }),
  selectedAll: PropTypes.bool.isRequired,
  factRows: PropTypes.shape({ campaigns: PropTypes.number, facts: PropTypes.arrayOf(PropTypes.shape({ label: PropTypes.string, value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]) })) }).isRequired,
  onOpenReport: PropTypes.func.isRequired,
  onCloseCampaign: PropTypes.func.isRequired,
}

AssignedCampaignOverview.defaultProps = {
  campaignDetail: null,
}
