import PropTypes from 'prop-types'

import { scheduleColor } from '../../../../features/volunteer-schedule/utils/scheduleColors'
import { fd, parseYmd } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'
import VolunteerScheduleEventCard from './VolunteerScheduleEventCard'

export default function VolunteerScheduleAgendaPanel({ selectedDate, dayEvents, onOpenEvent }) {
  return (
    <aside className="vsc-right">
      <article className="vsc-panel">
        <div className="vsc-toolbar">
          <div>
            <h2 style={{ margin: 0 }}>Việc trong ngày chọn</h2>
            <p className="vsc-muted" style={{ margin: '6px 0 0' }}>
              Click vào ngày trên lịch để xem chi tiết.
            </p>
          </div>
          <span className="vsc-badge bb">{fd(parseYmd(selectedDate))}</span>
        </div>
        <div className="vsc-agenda">
          {dayEvents.length ? (
            dayEvents.map((e) => (
              <VolunteerScheduleEventCard
                key={e.id}
                event={e}
                accentColor={scheduleColor(e.uiType)}
                onOpen={onOpenEvent}
              />
            ))
          ) : (
            <div className="vsc-notice">Ngày này chưa có phân công.</div>
          )}
        </div>
      </article>
    </aside>
  )
}

VolunteerScheduleAgendaPanel.propTypes = {
  selectedDate: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(Date)]).isRequired,
  dayEvents: PropTypes.arrayOf(PropTypes.object).isRequired,
  onOpenEvent: PropTypes.func.isRequired,
}
