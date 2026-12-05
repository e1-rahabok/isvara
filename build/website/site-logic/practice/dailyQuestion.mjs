// The daily question (R-PRACTICE-006): one question for everyone on a UTC day, drawn from the pool of R-PRACTICE-009, which is
// Agent E2's short Level 4 questions as the export carries them. Nothing here writes a question.
// The pool's order is fixed (the records sorted by a hash of each identifier), so the day number picks the question
// and a run of consecutive days never repeats a question until the whole pool has been asked.
import { quizSelection } from './questions.mjs'

const DAY = 86400000

/** The UTC day, as a number of days since 1970-01-01. */
export const utcDay = (date = new Date()) => Math.floor(date.getTime() / DAY)

/** The UTC date of a day number, as 2026-12-01. */
export const dayDate = (day) => new Date(day * DAY).toISOString().slice(0, 10)

// A small string hash (FNV-1a), the same in a browser and on a server, so the order never depends on the build.
const fnv = (s) => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0 } return h }

/** The daily pool: the quiz's questions (R-PRACTICE-009) in a fixed order that looks shuffled, so neighbouring days do not share a topic. */
export function dailyPool(records) {
  return quizSelection(records).sort((a, b) => fnv(a.id) - fnv(b.id) || (a.id < b.id ? -1 : 1))
}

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
