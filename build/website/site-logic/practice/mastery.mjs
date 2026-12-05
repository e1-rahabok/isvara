// The mastery map's numbers (R-PRACTICE-004): topics against the four lenses, from the questions a visitor answered. Pure: the page hands in the pool (id, topic, lens) and the
// record of results (id -> right on the latest answer). A question with no lens counts in its topic's total and colours no lens cell.
import { LENSES, lensPhrase, topicName } from './topics.mjs'

export function summarise(pool, results) {
  const rows = new Map()
  for (const q of pool) {
    const row = rows.get(q.topic) ?? { topic: q.topic, questions: 0, answered: 0, right: 0, cells: Object.fromEntries(LENSES.map((l) => [l.id, { questions: 0, answered: 0, right: 0 }])) }
    rows.set(q.topic, row)
    row.questions++
    if (q.lens) row.cells[q.lens].questions++
    if (Object.hasOwn(results, q.id)) {
      row.answered++
      if (results[q.id]) row.right++
      if (q.lens) { row.cells[q.lens].answered++; if (results[q.id]) row.cells[q.lens].right++ }
    }
  }
  const list = [...rows.values()].sort((a, b) => b.questions - a.questions || a.topic.localeCompare(b.topic))
  return { rows: list, sentence: sentenceOf(list) }
}

const share = (c) => c.right / c.answered

/** "Strong in how CPU works, weak in how CPU is measured": the weakest lens of the strongest topic. Empty until a topic has answers in two lenses that differ. */
export function sentenceOf(rows) {
  const answered = rows.filter((r) => r.answered > 0)
  if (!answered.length) return ''
  const best = answered.reduce((a, b) => (share(b) > share(a) || (share(b) === share(a) && b.answered > a.answered) ? b : a))
  const cells = LENSES.map((l) => ({ id: l.id, ...best.cells[l.id] })).filter((c) => c.answered > 0)
  if (cells.length < 2) return `Strongest so far: ${topicName(best.topic)}.`
  const strong = cells.reduce((a, b) => (share(b) > share(a) ? b : a))
  const weak = cells.reduce((a, b) => (share(b) < share(a) ? b : a))
  if (share(strong) === share(weak)) return `Strongest so far: ${topicName(best.topic)}.`
  return `Strong in ${lensPhrase(best.topic, strong.id)}, weak in ${lensPhrase(best.topic, weak.id)}.`
}
