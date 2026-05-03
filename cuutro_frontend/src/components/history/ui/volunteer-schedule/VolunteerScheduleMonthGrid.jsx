import PropTypes from 'prop-types'

import { scheduleColor } from '../../../../features/volunteer-schedule/utils/scheduleColors'
import { dateOnly, ft, iso, parseYmd } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'
import { TYPE_LABELS, isCampaignScheduleUi } from '../../../../features/volunteer-schedule/utils/scheduleLabels'

const WEEK_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']

function eventUiLabel(uiType) {
  const u = String(uiType ?? '').toUpperCase()
  return TYPE_LABELS[u] || u || 'Mốc lịch'
}

function MonthChip({ event, accentColor, onOpen }) {
  const kind = eventUiLabel(event.uiType)
  const tip = `${kind}: ${event.title}`
  return (
    <button
      type="button"
      className="vsc-chip"
      title={tip}
      style={{ background: accentColor }}
      onClick={(e) => {
        e.stopPropagation()
        onOpen(event)
      }}
    >
      {event.title}
    </button>
  )
}

function MonthDot({ event, accentColor }) {
  const kind = eventUiLabel(event.uiType)
  const tip = `${kind}: ${event.title}`
  return (
    <div className="vsc-dot" title={tip}>
      <i style={{ background: accentColor }} />
      <b>
        {ft(event.startAt)} {event.title}
      </b>
    </div>
  )
}

export default function VolunteerScheduleMonthGrid({ cursor, selectedDate, eventsOnDay, onSelectDate, onOpenEvent }) {
  const c = parseYmd(cursor)
  const y = c.getFullYear()
  const m = c.getMonth()
  const first = new Date(y, m, 1)
  const off = first.getDay() === 0 ? 6 : first.getDay() - 1
  const days = new Date(y, m + 1, 0).getDate()
  const cells = []

  for (let i = 0; i < off; i += 1) {
    cells.push(<div key={`e-${i}`} className="vsc-day empty" />)
  }

  for (let d = 1; d <= days; d += 1) {
    const day = new Date(y, m, d)
    const id = iso(day)
    const ev = eventsOnDay(day)
    const today = dateOnly(day) === dateOnly(new Date())
    const sel = id === selectedDate
    const over = ev.some((e) => e.status === 'OVERDUE')

    const durSlice = ev.slice(0, 4).map((e) => {
      const dur = (new Date(e.endAt) - new Date(e.startAt)) / 86400000
      const color = scheduleColor(e.uiType)
      const isCampaign = isCampaignScheduleUi(e.uiType)
      if (dur >= 1 || isCampaign) {
        return <MonthChip key={e.id} event={e} accentColor={color} onOpen={onOpenEvent} />
      }
      return <MonthDot key={e.id} event={e} accentColor={color} />
    })

    cells.push(
      <div
        key={id}
        className={`vsc-day ${today ? 'today' : ''} ${sel ? 'sel' : ''} ${over ? 'over' : ''}`}
        onClick={() => onSelectDate(id)}
        role="presentation"
      >
        <div className="vsc-num">{d}</div>
        {durSlice}
      </div>,
    )
  }

  return (
    <div className="vsc-month">
      {WEEK_LABELS.map((x) => (
        <div key={x} className="vsc-label">
          {x}
        </div>
      ))}
      {cells}
    </div>
  )
}

VolunteerScheduleMonthGrid.propTypes = {
  cursor: PropTypes.string.isRequired,
  selectedDate: PropTypes.string.isRequired,
  eventsOnDay: PropTypes.func.isRequired,
  onSelectDate: PropTypes.func.isRequired,
  onOpenEvent: PropTypes.func.isRequired,
}
