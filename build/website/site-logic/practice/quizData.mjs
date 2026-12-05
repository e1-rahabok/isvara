// The quiz data checks (R-PRACTICE-003, R-PRACTICE-009, R-PRACTICE-002c, R-PRACTICE-004c): pure functions over the pool, the export's questions and the quiz data file,
// so a test can feed fixtures and the build can feed the real data. Nothing here reads a file or calls a service.
import { topicOf, lensOf, topicNamed, LENSES } from './topics.mjs'

/**
 * R-PRACTICE-009: every pool question names one question of the export and equals its text word for word; a question marked as written on the author's word carries that
 * word's date and passes; an unknown id, a changed word, fresh text without the mark, an attachment, a question that is not short or cites no file fails and is named.
 * `pool` items: { id, text, fresh?: { date } }; `exported`: id -> { text, attachments, cites_no_file, scenario_words, longest_option_words }.
 */
export function checkAgainstExport(pool, exported, { maxWords = 100, maxOption = 25 } = {}) {
  const problems = []
  for (const q of pool) {
    if (q.fresh) { if (!/^\d{4}-\d{2}-\d{2}$/.test(q.fresh.date ?? '')) problems.push(`${q.id}: written fresh without the date of the author's word`); continue }
    const e = exported.get(q.id)
    if (!e) { problems.push(`${q.id}: not in the export`); continue }
    if (e.text !== q.text) problems.push(`${q.id}: its text differs from the export`)
    if (e.attachments > 0) problems.push(`${q.id}: has an attachment`)
    if (e.cites_no_file) problems.push(`${q.id}: cites no knowledge file`)
    if (e.scenario_words > maxWords || e.longest_option_words > maxOption) problems.push(`${q.id}: is not short`)
  }
  return problems
}

/**
 * R-PRACTICE-003: each pool question's cited files against the fingerprints kept in the quiz data file. `known`: file id -> fingerprint now in the export;
 * `data`: { fingerprints: { question id: { file id: fingerprint } }, left_out: [question id] }. A cited file that is gone or changed since the fingerprints were
 * recorded, or a question with none recorded, fails and is named. Returns { problems }.
 */
export function checkFingerprints(pool, known, data) {
  const problems = []
  for (const q of pool) {
    const kept = data.fingerprints?.[q.id]
    if (!kept) { problems.push(`${q.id}: no fingerprints recorded; run npm run pin:quiz`); continue }
    for (const k of q.knowledge) {
      if (!known.has(k.id)) { problems.push(`${q.id}: the file ${k.id} no longer exists`); continue }
      if (kept[k.id] !== known.get(k.id)) problems.push(`${q.id}: the file ${k.id} changed since the question was checked`)
    }
  }
  return { problems }
}

/** The published pool (R-PRACTICE-012): every question of the pool. No model, reading or hand-written list keeps a question out for arithmetic in release 1.0. */
export const publishable = (pool) => pool

/** R-PRACTICE-002c and R-PRACTICE-004c: the number of questions per topic, per lens, and per topic-and-lens cell; the topics the name table lacks; the topics with no round. */
export function counts(pool) {
  const topics = {}, lenses = { none: 0 }, cells = {}
  for (const l of LENSES) lenses[l.id] = 0
  for (const q of pool) {
    topics[q.topic] = (topics[q.topic] ?? 0) + 1
    lenses[q.lens ?? 'none']++
    if (q.lens) cells[`${q.topic} | ${q.lens}`] = (cells[`${q.topic} | ${q.lens}`] ?? 0) + 1
  }
  return {
    topics, lenses, cells,
    unnamed: Object.keys(topics).filter((t) => !topicNamed(t)),
    withoutRound: Object.entries(topics).filter(([, n]) => n < 3).map(([t]) => t),
  }
}

/**
 * R-PRACTICE-012: the generated left-out list, output only and never read back: every export question the free rules of R-PRACTICE-009 keep out of the pool, with its reason.
 * `all`: every export question; `selected`: ids of the pool.
 */
export function leftOutList(all, selected) {
  const inPool = new Set(selected)
  return all.filter((e) => !inPool.has(e.id)).map((e) => ({
    id: e.id,
    reason: e.cites_no_file ? 'cites no knowledge file' : e.attachments > 0 ? 'has an attachment' : 'is not short',
  })).sort((a, b) => a.id.localeCompare(b.id))
}

/** How many export questions are left out of the pool, and why (R-PRACTICE-009b). */
export function leftOut(all, selected) {
  const out = { notShort: 0, citesNoFile: 0, attachment: 0 }
  for (const e of leftOutList(all, selected)) {
    if (e.reason === 'cites no knowledge file') out.citesNoFile++
    else if (e.reason === 'has an attachment') out.attachment++
    else out.notShort++
  }
  return out
}

export { topicOf, lensOf }
