import PropTypes from 'prop-types'

const ENDED_STATUSES = new Set(['CLOSED', 'COMPLETED', 'ARCHIVED', 'FUNDRAISING_CLOSED'])

function formatNumber(value) {
  const n = Number(value)
  if (!Number.isFinite(n)) return value ?? 0
  return n.toLocaleString('vi-VN')
}

function NeedRow({ need }) {
  const target = Number(need.target) || 0
  const received = Number(need.received) || 0
  const pct = Math.min(100, Math.round((received / (target || 1)) * 100))
  const missing = Math.max(0, target - received)
  return (
    <div className="need-card">
      <div className="need-top">
        <strong>{need.name}</strong>
        <span className={`need-missing ${missing > 0 ? 'need-warning' : ''}`}>Thiếu {formatNumber(missing)} {need.unit}</span>
      </div>
      <div className="need-progress"><i style={{ width: `${pct}%` }} /></div>
      <div className="need-extra">
        Mục tiêu: <strong>{formatNumber(target)}</strong> {need.unit ? <span className="need-unit">{need.unit}</span> : null}
        {' | '}Đã nhận: <strong>{formatNumber(received)}</strong> {need.unit ? <span className="need-unit">{need.unit}</span> : null}
        {' '}({pct}%)
      </div>
    </div>
  )
}

export default function AssignedCampaignOverview({ campaignDetail, selectedAll, factRows, onOpenReport, onCloseCampaign }) {
  const endDate = campaignDetail?.end ? new Date(campaignDetail.end) : null
  const endedByDate = endDate && !Number.isNaN(endDate.getTime()) ? endDate.getTime() < Date.now() : false
  const endedByStatus = ENDED_STATUSES.has(String(campaignDetail?.status || '').toUpperCase())
  const isEnded = endedByDate || endedByStatus
  const canShowCloseoutReport = isEnded

  return (
    <section className="campaign-overview" style={selectedAll ? { gridTemplateColumns: '1fr' } : undefined}>
      <article className="campaign-hero">
        <h3>{selectedAll ? 'Tổng quan tất cả chiến dịch được giao' : campaignDetail.name}</h3>
        <p>{selectedAll ? `Volunteer đang xem ${factRows.campaigns} chiến dịch được giao.` : campaignDetail.description}</p>
        {!selectedAll ? (
          <div className="campaign-cta">
            {canShowCloseoutReport ? (
              <button type="button" className="btn btn-primary" onClick={onOpenReport}>Báo cáo tổng kết</button>
            ) : null}
            {!isEnded ? (
              <button type="button" className="btn btn-danger" onClick={onCloseCampaign}>Kết thúc chiến dịch</button>
            ) : null}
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
