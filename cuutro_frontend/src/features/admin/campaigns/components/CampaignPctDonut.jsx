import PropTypes from 'prop-types'

const RING = 97.39

export default function CampaignPctDonut({ pct }) {
  const dash = ((pct / 100) * RING).toFixed(2)
  return (
    <div className="acm-pct-donut" title="Tỷ lệ đã xác nhận so với mục tiêu gây quỹ">
      <svg viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e8eef0" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r="15.5"
          fill="none"
          stroke="#16a34a"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${RING}`}
          transform="rotate(-90 18 18)"
        />
      </svg>
      <span className="acm-pct-donut-label">{pct}%</span>
    </div>
  )
}

CampaignPctDonut.propTypes = {
  pct: PropTypes.number.isRequired,
}
