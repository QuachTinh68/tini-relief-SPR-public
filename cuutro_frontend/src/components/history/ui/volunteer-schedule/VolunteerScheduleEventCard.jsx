import PropTypes from 'prop-types'

import { priorityBadgeClass, STATUS_LABELS, statusBadgeClass, TYPE_LABELS } from '../../../../features/volunteer-schedule/utils/scheduleLabels'
import { fdt, ft } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'

export default function VolunteerScheduleEventCard({ event, accentColor, onOpen }) {
  const uiType = event.uiType || ''
  const priorityCls = priorityBadgeClass(event.priority)
  const statusCls = statusBadgeClass(event.status)
  return (
    <div
      className="vsc-card"
      style={{ borderLeftColor: accentColor }}
      onClick={() => onOpen(event)}
      role="presentation"
    >
      <h4>{event.title}</h4>
      <p>
        {TYPE_LABELS[String(uiType).toUpperCase()] || uiType} · {event.location}
        <br />
        {event.campaignName}
      </p>
      <span className="vsc-time">
        <i className="fa-regular fa-clock" /> {fdt(event.startAt)} — {ft(event.endAt)}
      </span>
      <div style={{ marginTop: 8, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <span className={`vsc-badge ${statusCls}`}>{STATUS_LABELS[event.status] || event.status}</span>
        <span className={`vsc-badge ${priorityCls}`}>{event.priority}</span>
      </div>
    </div>
  )
}

VolunteerScheduleEventCard.propTypes = {
  event: PropTypes.object.isRequired,
  accentColor: PropTypes.string.isRequired,
  onOpen: PropTypes.func.isRequired,
}
