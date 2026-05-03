import PropTypes from 'prop-types'
import { useMemo } from 'react'

import { scheduleColor } from '../../../../features/volunteer-schedule/utils/scheduleColors'
import { parseYmd } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'
import { bucketDayEventsByHour, DAY_VIEW_HOURS } from '../../../../features/volunteer-schedule/utils/bucketDayEventsByHour'
import VolunteerScheduleDayEventRow from './VolunteerScheduleDayEventRow'

export default function VolunteerScheduleDayGrid({ cursor, eventsInRange, onOpenEvent }) {
  const c = parseYmd(cursor)
  const base = useMemo(() => new Date(c.getFullYear(), c.getMonth(), c.getDate()), [c])

  const byHour = useMemo(() => bucketDayEventsByHour(eventsInRange, base), [eventsInRange, base])

  return (
    <div className="vsc-dayview">
      {DAY_VIEW_HOURS.map((h) => {
        const ev = byHour.get(h) || []
        return (
          <div className="vsc-day-row" key={h}>
            <div className="vsc-hour">{String(h).padStart(2, '0')}:00</div>
            <div className="vsc-slot vsc-slot-day">
              {ev.length ? (
                ev.map((e) => (
                  <VolunteerScheduleDayEventRow
                    key={e.id}
                    event={e}
                    accentColor={scheduleColor(e.uiType)}
                    onOpen={onOpenEvent}
                  />
                ))
              ) : (
                <span className="vsc-slot-empty">—</span>
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}

VolunteerScheduleDayGrid.propTypes = {
  cursor: PropTypes.string.isRequired,
  eventsInRange: PropTypes.func.isRequired,
  onOpenEvent: PropTypes.func.isRequired,
}
