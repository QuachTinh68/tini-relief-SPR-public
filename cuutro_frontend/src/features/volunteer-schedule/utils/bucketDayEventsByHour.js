/** Hours shown in day view (local time). */
export const DAY_VIEW_HOURS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]

/**
 * Each event appears in exactly one bucket: local start hour, clamped to DAY_VIEW_HOURS range.
 */
export function bucketDayEventsByHour(eventsInRange, dayBaseDate) {
  const base = dayBaseDate
  const dayStart = new Date(base.getFullYear(), base.getMonth(), base.getDate(), 0, 0, 0, 0)
  const dayEnd = new Date(base.getFullYear(), base.getMonth(), base.getDate() + 1, 0, 0, 0, 0)
  const all = eventsInRange(dayStart, dayEnd)

  const seen = new Set()
  const unique = all.filter((e) => {
    if (seen.has(e.id)) return false
    seen.add(e.id)
    return true
  })

  const hMin = DAY_VIEW_HOURS[0]
  const hMax = DAY_VIEW_HOURS[DAY_VIEW_HOURS.length - 1]
  const map = new Map(DAY_VIEW_HOURS.map((h) => [h, []]))

  unique.forEach((e) => {
    let hr = new Date(e.startAt).getHours()
    if (hr < hMin) hr = hMin
    else if (hr > hMax) hr = hMax
    const list = map.get(hr)
    if (list) list.push(e)
    else map.get(hMin).push(e)
  })

  map.forEach((list) => list.sort((a, b) => new Date(a.startAt) - new Date(b.startAt)))
  return map
}
