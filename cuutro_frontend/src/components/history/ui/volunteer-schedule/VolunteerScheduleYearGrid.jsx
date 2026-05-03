import PropTypes from 'prop-types'

import { iso, parseYmd } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'
import { isCampaignScheduleUi } from '../../../../features/volunteer-schedule/utils/scheduleLabels'

export default function VolunteerScheduleYearGrid({ cursor, filtered, eventsOnDay, onPickMonth }) {
  const y = parseYmd(cursor).getFullYear()
  const months = []

  for (let m = 0; m < 12; m += 1) {
    const daysInMonth = new Date(y, m + 1, 0).getDate()
    const monthEvents = filtered.filter((e) => {
      const t = new Date(e.startAt)
      return t.getFullYear() === y && t.getMonth() === m
    })
    const mini = []
    for (let d = 1; d <= daysInMonth; d += 1) {
      const day = new Date(y, m, d)
      const has = eventsOnDay(day).length > 0
      const now = iso(day) === iso(new Date())
      mini.push(
        <div key={d} className={`vsc-md ${has ? 'has' : ''} ${now ? 'now' : ''}`}>
          {d}
        </div>,
      )
    }
    months.push(
      <div key={m} className="vsc-ym" onClick={() => onPickMonth(y, m)} role="presentation">
        <h3>{`Tháng ${m + 1}`}</h3>
        <div className="vsc-mini">{mini}</div>
        <div className="vsc-muted">
          {monthEvents.length} mốc · {monthEvents.filter((e) => isCampaignScheduleUi(e.uiType)).length} chiến dịch
        </div>
      </div>,
    )
  }

  return <div className="vsc-year">{months}</div>
}

VolunteerScheduleYearGrid.propTypes = {
  cursor: PropTypes.string.isRequired,
  filtered: PropTypes.arrayOf(PropTypes.object).isRequired,
  eventsOnDay: PropTypes.func.isRequired,
  onPickMonth: PropTypes.func.isRequired,
}
