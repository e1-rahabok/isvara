// The quiz of the week (R-PRACTICE-008): five questions chosen by a fixed rule from the week alone. No random number, no clock besides the week, no store.
// The week is the ISO week of the Singapore time of R-SITE-013; the seed is its ISO week-year times 100 plus its week number.
import { currentWeek, entryOfAddress, isoWeekOf, singaporeDay } from './quoteWeek.mjs'
import { topicOf } from './topics.mjs'

/** How many questions the quiz of the week asks. */
export const WEEK_SIZE = 5

/** mulberry32 in 32-bit integer arithmetic, as R-PRACTICE-008 writes it. */
export function mulberry32(seed) {
  let a = seed | 0
  return () => {
    a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** The ISO week-year and week number of an instant, in Singapore time. */
export function isoWeekOfInstant(date) {
  const day = singaporeDay(date)
  const monday = day - ((day + 3) % 7)
  return isoWeekOf(monday)
}

/** The seed of a week: 202649 for 2026-W49. */
export const seedOfWeek = ({ year, week }) => year * 100 + week

/** Reads a week address such as 2026-w49. */
export function parseWeekId(id) {
  const m = /^(\d{4})-w(\d{2})$/.exec(id ?? '')
  return m ? { year: Number(m[1]), week: Number(m[2]) } : null
}

const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0) // `a < b` on UTF-16 code units, never localeCompare

/** The candidates: the pool's questions of the week's topic, or the whole pool for `any` or a topic of fewer than five questions; sorted by id. */
export function candidates(pool, topic) {
  const sorted = [...pool].sort(byId)
  if (!topic || topic === 'any') return { list: sorted, topic: 'any' }
  const own = sorted.filter((q) => q.topic === topic)
  return own.length >= WEEK_SIZE ? { list: own, topic } : { list: sorted, topic: 'any' }
}

/** The five questions of a week: the first five of a partial Fisher-Yates shuffle of the candidates, started on the seed. */
export function weekQuestions(pool, topic, week) {
  const { list, topic: used } = candidates(pool, topic)
  const a = [...list]
  const next = mulberry32(seedOfWeek(week))
  const n = a.length
  const size = Math.min(WEEK_SIZE, n)
  for (let i = 0; i < size; i++) {
    const j = i + Math.floor(next() * (n - i))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return { questions: a.slice(0, size), topic: used }
}

/** The topic a `Topic file:` gives: its first three segments when a topic of the pool, else `any`; a path under sp5-framework/ or vsphere/architecture/ gives `any` (quote-of-the-week.md, Topic of each week). */
export function topicOfFile(file, poolTopics) {
  if (/^(sp5-framework|vsphere\/architecture)\//.test(file)) return 'any'
  const t = topicOf(file)
  return poolTopics.includes(t) ? t : 'any'
}

/** T-PRACTICE-008f: problems of the schedule's Topic lines. `weeks` is [{ n, topicFile, topic }]. */
export function topicProblems(weeks, poolTopics) {
  const out = []
  for (const w of weeks) {
    if (!w.topic) out.push(`Week ${w.n}: missing Topic`)
    if (!w.topicFile) { out.push(`Week ${w.n}: missing Topic file`); continue }
    if (w.topic && w.topic !== topicOfFile(w.topicFile, poolTopics)) out.push(`Week ${w.n}: Topic ${w.topic} does not follow from the Topic file ${w.topicFile} (expected ${topicOfFile(w.topicFile, poolTopics)})`)
  }
  return out
}

/** The week the page draws for at an instant: the ISO week of the Singapore time seeds the draw (R-PRACTICE-008); the topic is the one of the quote that shows (R-SITE-013). `topics` holds the Topic of each week of the schedule; `quoteId` is the address of the quote that shows, which before the schedule starts is its week 1. */
export function weekAt(date, topics) {
  const week = isoWeekOfInstant(date)
  const quote = currentWeek(date, topics.length)
  return { week, id: `${week.year}-w${String(week.week).padStart(2, '0')}`, index: quote.index, topic: topics[quote.index], quoteId: quote.id }
}

/** Whether a week address is one the quote pages answer (/week/<id>). */
export const quotePageExists = (id, count) => entryOfAddress(id, count) !== null
