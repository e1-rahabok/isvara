// A quiz round (R-PRACTICE-002): plain functions shared by the page and the tests. No React, no network, no clock; the draw takes its own random source.
// A question of the pool carries `topic` (the first three segments of its main knowledge id) and `lens` (from the same id, or null); see topics.mjs.

export const ROUND = 10
/** A topic or a crossing offers rounds when it holds at least this many questions (R-PRACTICE-002). */
export const MIN_TOPIC = 3

/** The questions of a topic, and of a lens of it when `lens` is given: a crossing. */
export const poolFor = (pool, { topic, lens } = {}) => pool.filter((q) => (!topic || q.topic === topic) && (!lens || q.lens === lens))

function shuffle(list, random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/** Whether a topic, or a topic and lens together, holds enough questions for a round of its own. */
export const offersRound = (pool, on) => poolFor(pool, on).length >= MIN_TOPIC

/**
 * A round of up to 10 questions on a topic, or on a crossing of a topic and a lens. `seen` maps a question id to how many times it was asked before in rounds of this
 * topic; the draw takes the questions asked least often first, so a second round avoids the first while the pool allows. A pool smaller than the round gives all of it.
 * A crossing with fewer than 3 questions has no round of its own: the answer is { offer: { topic } }, the round of its topic.
 */
export function drawRound(pool, on, { seen = {}, size = ROUND, random = Math.random } = {}) {
  if (on.lens && !offersRound(pool, on)) return { offer: { topic: on.topic } }
  const from = poolFor(pool, on)
  const byCount = new Map()
  for (const q of from) { const n = seen[q.id] ?? 0; byCount.set(n, [...(byCount.get(n) ?? []), q]) }
  const picked = []
  for (const n of [...byCount.keys()].sort((a, b) => a - b)) {
    for (const q of shuffle(byCount.get(n), random)) if (picked.length < size) picked.push(q)
  }
  return { questions: picked }
}

/** The key a round's seen-counts are kept under. */
export const roundKey = ({ topic, lens } = {}) => [topic, lens].filter(Boolean).join('+') || 'all'

/** Rounds needed before a result says how it compares (R-PRACTICE-005). */
export const MIN_ROUNDS = 20

/** The share of stored rounds that scored lower: `counts` maps a score to how many rounds had it. Null with fewer than 20 rounds. */
export function percentileOf(counts, score) {
  let total = 0, lower = 0
  for (const [k, n] of Object.entries(counts ?? {})) { total += Number(n) || 0; if (Number(k) < score) lower += Number(n) || 0 }
  return total < MIN_ROUNDS ? null : Math.round((100 * lower) / total)
}

/** What a finished round says about the percentile. */
export const percentileLine = (pct) => (pct === null || pct === undefined ? `Too few rounds have been played yet to say how this compares.` : `You scored higher than ${pct}% of the rounds played.`)
