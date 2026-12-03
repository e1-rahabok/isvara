// Which quote of the schedule belongs to which week (R-SITE-012, R-SITE-013).
// The week changes on Monday at 00:00 in Singapore (UTC+8, no daylight saving). Week 1 is the Monday
// WEEK_ONE_MONDAY; after the last quote the schedule starts again at week 1. A week's address is
// /week/<ISO year>-w<ISO week>, and it keeps its quote for good, because the quote follows from the address alone.

/** Week 1 of the schedule: the first Monday after release. Set it at the switch-over (M7); until then the parallel site starts here. */
export const WEEK_ONE_MONDAY = '2026-12-07'
const DAY = 86400000
const SG_OFFSET = 8 * 3600000

const dayNumber = (isoDate) => Math.floor(Date.parse(`${isoDate}T00:00:00Z`) / DAY)
const isoOfDay = (n) => new Date(n * DAY).toISOString().slice(0, 10)

/** The Singapore calendar day, as a day number, of an instant. */
export const singaporeDay = (date) => Math.floor((date.getTime() + SG_OFFSET) / DAY)

/** The Monday on or before a day number (1970-01-01 was a Thursday). */
const mondayOnOrBefore = (n) => n - ((n + 3) % 7)

/** The ISO year and week that a Monday belongs to. */
export function isoWeekOf(mondayDay) {
  const thursday = mondayDay + 3
  const year = new Date(thursday * DAY).getUTCFullYear()
  const jan1 = dayNumber(`${year}-01-01`)
  const firstThursday = jan1 + ((3 - ((jan1 + 3) % 7) + 7) % 7) // day number of the first Thursday of the year
  return { year, week: Math.floor((thursday - firstThursday) / 7) + 1 }
}

export const weekId = (mondayDay) => {
  const { year, week } = isoWeekOf(mondayDay)
  return `${year}-w${String(week).padStart(2, '0')}`
}

/** The number of weeks (0 for week 1) from week one to the week an instant falls in, in Singapore. */
export function weeksSince(date, weekOne = WEEK_ONE_MONDAY) {
  return Math.floor((mondayOnOrBefore(singaporeDay(date)) - dayNumber(weekOne)) / 7)
}

/** The entry of the schedule that shows at an instant, and the address of its week. Before week one, week 1 shows. */
export function currentWeek(date, count, weekOne = WEEK_ONE_MONDAY) {
  const since = Math.max(0, weeksSince(date, weekOne))
  const monday = dayNumber(weekOne) + since * 7
  return { index: since % count, id: weekId(monday), monday: isoOfDay(monday) }
}

/** Reads /week/<year>-w<week>; returns the entry index, or null for an address that is not a week of the schedule's run. */
export function entryOfAddress(id, count, weekOne = WEEK_ONE_MONDAY) {
  const m = /^(\d{4})-w(\d{2})$/.exec(id)
  if (!m) return null
  const year = Number(m[1])
  const week = Number(m[2])
  const jan4 = dayNumber(`${year}-01-04`) // always in ISO week 1
  const monday = mondayOnOrBefore(jan4) + (week - 1) * 7
  const check = isoWeekOf(monday)
  if (check.year !== year || check.week !== week) return null
  const since = (monday - dayNumber(weekOne)) / 7
  if (since < 0) return null
  return { index: since % count, id: weekId(monday), monday: isoOfDay(monday) }
}

/** The struck line of a quote, only when the author has accepted it: a row of leaders.json with the same struck line and accepted true (R-SITE-012, T-SITE-012c). */
export function acceptedStrike(strike, rows) {
  if (!strike) return null
  return rows.some((r) => r.strike === strike && r.accepted === true) ? strike : null
}
