import PropTypes from 'prop-types'

import { scheduleColor } from '../../../../features/volunteer-schedule/utils/scheduleColors'
import { addDays, ft, iso, parseYmd, weekStart } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'

const WEEK_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
const HOURS = [7, 9, 11, 13, 15, 17, 19]

export default function VolunteerScheduleWeekGrid({ cursor, eventsInRange, onSelectDate, onOpenEvent }) {
  const c = parseYmd(cursor)
  const s = weekStart(c)

  const header = [<div key="wh" className="vsc-wtime">Giờ</div>]
  for (let i = 0; i < 7; i += 1) {
    const d = addDays(s, i)
    header.push(
      <div key={iso(d)} className="vsc-whead">
        {WEEK_LABELS[i]}
        <br />
        <small>
          {d.getDate()}/{d.getMonth() + 1}
        </small>
      </div>,
    )
  }

  const rows = []
  HOURS.forEach((h) => {
    rows.push(
      <div key={`t-${h}`} className="vsc-wtime">
        {String(h).padStart(2, '0')}:00
      </div>,
    )
    for (let i = 0; i < 7; i += 1) {
      const d = addDays(s, i)
      const a = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h)
      const b = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h + 2)
      const ev = eventsInRange(a, b)
      rows.push(
        <div key={`${iso(d)}-${h}`} className="vsc-wslot" onClick={() => onSelectDate(iso(d))} role="presentation">
          {ev.slice(0, 3).map((e) => (
            <div
              key={e.id}
              className="vsc-wev"
              style={{ background: scheduleColor(e.uiType) }}
              onClick={(evt) => {
                evt.stopPropagation()
                onSelectDate(iso(d))
                onOpenEvent(e)
              }}
              role="presentation"
            >
              {ft(e.startAt)} · {e.title}
            </div>
          ))}
        </div>,
      )
    }
  })

  return (
    <div className="vsc-week">
      {header}
      {rows}
    </div>
  )
}

VolunteerScheduleWeekGrid.propTypes = {
  cursor: PropTypes.string.isRequired,
  eventsInRange: PropTypes.func.isRequired,
  onSelectDate: PropTypes.func.isRequired,
  onOpenEvent: PropTypes.func.isRequired,
}
