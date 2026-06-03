import PropTypes from 'prop-types'

import { scheduleColor } from '../../../../features/volunteer-schedule/utils/scheduleColors'
import { addDays, ft, iso, parseYmd, startDay, weekStart } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'

const WEEK_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
const WEEK_LABELS_LONG = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật']
const MAX_EVENTS_PER_DAY = 4

function formatDayLabel(d) {
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}`
}

function dedupeEvents(events) {
  const seen = new Set()
  const out = []
  for (const e of events) {
    const key = e?.id || `${e?.title}-${e?.startAt}`
    if (seen.has(key)) continue
    seen.add(key)
    out.push(e)
  }
  return out
}

export default function VolunteerScheduleWeekGrid({ cursor, eventsInRange, onSelectDate, onOpenEvent }) {
  const s = weekStart(parseYmd(cursor))
  const todayIso = iso(new Date())
  const days = []

  for (let i = 0; i < 7; i += 1) {
    const d = addDays(s, i)
    const dayStart = startDay(d)
    const dayEnd = addDays(dayStart, 1)
    const dayEvents = dedupeEvents(eventsInRange(dayStart, dayEnd))
    days.push({ date: d, iso: iso(d), events: dayEvents })
  }

  return (
    <div className="vsc-week vsc-week--compact">
      {days.map((day, index) => (
        <div
          key={day.iso}
          className={`vsc-week-col${day.iso === todayIso ? ' is-today' : ''}`}
        >
          <button
            type="button"
            className="vsc-whead vsc-whead--btn"
            onClick={() => onSelectDate(day.iso)}
            aria-label={`${WEEK_LABELS_LONG[index]}, ${formatDayLabel(day.date)}`}
          >
            <span className="vsc-whead-day vsc-whead-day--short">{WEEK_LABELS[index]}</span>
            <span className="vsc-whead-day vsc-whead-day--long">{WEEK_LABELS_LONG[index]}</span>
            <span className="vsc-whead-date">{formatDayLabel(day.date)}</span>
          </button>
          <div
            className="vsc-week-day"
            onClick={() => onSelectDate(day.iso)}
            role="presentation"
          >
            {day.events.length === 0 ? (
              <span className="vsc-week-empty">—</span>
            ) : (
              <>
                {day.events.slice(0, MAX_EVENTS_PER_DAY).map((e) => (
                  <button
                    key={e.id}
                    type="button"
                    className="vsc-wev vsc-wev--compact"
                    style={{ background: scheduleColor(e.uiType) }}
                    title={`${ft(e.startAt)} · ${e.title}`}
                    onClick={(evt) => {
                      evt.stopPropagation()
                      onSelectDate(day.iso)
                      onOpenEvent(e)
                    }}
                  >
                    <span className="vsc-wev-time">{ft(e.startAt)}</span>
                    <span className="vsc-wev-title">{e.title}</span>
                  </button>
                ))}
                {day.events.length > MAX_EVENTS_PER_DAY ? (
                  <button
                    type="button"
                    className="vsc-week-more"
                    onClick={(evt) => {
                      evt.stopPropagation()
                      onSelectDate(day.iso)
                    }}
                  >
                    +{day.events.length - MAX_EVENTS_PER_DAY} mốc khác
                  </button>
                ) : null}
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}

VolunteerScheduleWeekGrid.propTypes = {
  cursor: PropTypes.string.isRequired,
  eventsInRange: PropTypes.func.isRequired,
  onSelectDate: PropTypes.func.isRequired,
  onOpenEvent: PropTypes.func.isRequired,
}
