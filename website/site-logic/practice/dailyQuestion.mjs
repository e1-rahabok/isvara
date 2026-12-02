// The daily question (R-PRACTICE-006): one question for everyone on a UTC day, drawn from the pool.
// The pool's order is fixed (book/daily-pool.json is sorted by a hash of each file's name), so the day number picks the question
// and a run of consecutive days never repeats a question until the whole pool has been asked.

const DAY = 86400000

/** The UTC day, as a number of days since 1970-01-01. */
export const utcDay = (date = new Date()) => Math.floor(date.getTime() / DAY)

/** The UTC date of a day number, as 2026-12-01. */
export const dayDate = (day) => new Date(day * DAY).toISOString().slice(0, 10)

/** The question of a UTC day. Throws on an empty pool: a page must never show "no question" as if it were one. */
export function questionOfDay(pool, day) {
  if (!Array.isArray(pool) || pool.length === 0) throw new Error('the pool of the daily question is empty')
  return pool[((day % pool.length) + pool.length) % pool.length]
}

/** "7 of 12 visitors (58%)": the share that got the question right that day. */
export function shareLine(counts) {
  const answered = Number(counts?.answered) || 0
  const right = Math.min(Number(counts?.right) || 0, answered)
  if (answered === 0) return null
  return `${right} of ${answered} ${answered === 1 ? 'visitor' : 'visitors'} got it right today (${Math.round((100 * right) / answered)}%).`
}
