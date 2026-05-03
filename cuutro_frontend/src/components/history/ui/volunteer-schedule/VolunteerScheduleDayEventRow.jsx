import PropTypes from 'prop-types'

import { ft } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'
import { priorityBadgeClass, STATUS_LABELS, statusBadgeClass, TYPE_LABELS } from '../../../../features/volunteer-schedule/utils/scheduleLabels'

export default function VolunteerScheduleDayEventRow({ event, accentColor, onOpen }) {
  const uiType = event.uiType || ''
  const statusCls = statusBadgeClass(event.status)
  const priCls = priorityBadgeClass(event.priority)
  const timeRange = `${ft(event.startAt)} – ${ft(event.endAt)}`

  return (
    <button type="button" className="vsc-day-ev" onClick={() => onOpen(event)}>
      <span className="vsc-day-ev-accent" style={{ background: accentColor }} aria-hidden />
      <span className="vsc-day-ev-body">
        <span className="vsc-day-ev-title">{event.title}</span>
        <span className="vsc-day-ev-meta">
          {timeRange}
          {' · '}
          {TYPE_LABELS[String(uiType).toUpperCase()] || uiType}
          {event.location ? ` · ${event.location}` : ''}
        </span>
      </span>
      <span className="vsc-day-ev-tags">
        <span className={`vsc-badge vsc-day-ev-badge ${statusCls}`}>{STATUS_LABELS[event.status] || event.status}</span>
        <span className={`vsc-badge vsc-day-ev-badge ${priCls}`}>{event.priority}</span>
      </span>
    </button>
  )
}

VolunteerScheduleDayEventRow.propTypes = {
  event: PropTypes.object.isRequired,
  accentColor: PropTypes.string.isRequired,
  onOpen: PropTypes.func.isRequired,
}
