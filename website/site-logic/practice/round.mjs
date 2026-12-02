// A quiz round (R-PRACTICE-002): plain functions shared by the page and the tests. No React, no network, no clock; the draw takes its own random source.
// A question of the pool carries `topics`, the topics of the knowledge files it cites. How a file maps to a topic is not written in the specification yet,
// so the pool the page builds carries no topic, and a round is drawn from the whole pool.

export const ROUND = 10
/** A topic or a crossing offers rounds when it holds at least this many questions (R-PRACTICE-002). */
export const MIN_TOPIC = 3

/** The questions tagged with every one of the topics; no topic means the whole pool. */
export const poolFor = (pool, topics) => pool.filter((q) => topics.every((t) => (q.topics ?? []).includes(t)))

function shuffle(list, random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/**
 * A round of up to 10 questions on one topic or a crossing. `seen` maps a question id to how many times it was asked before in rounds of this topic; the draw takes
 * the questions asked least often first, so a second round avoids the first while the pool allows. A pool smaller than the round gives all of it. A crossing whose
 * topics share fewer than 3 questions has no round of its own: the answer is { offer: topics }, the rounds of its topics.
 */
export function drawRound(pool, topics, { seen = {}, size = ROUND, random = Math.random } = {}) {
  const from = poolFor(pool, topics)
  if (topics.length > 1 && from.length < MIN_TOPIC) return { offer: topics }
  const byCount = new Map()
  for (const q of from) { const n = seen[q.id] ?? 0; byCount.set(n, [...(byCount.get(n) ?? []), q]) }
  const picked = []
  for (const n of [...byCount.keys()].sort((a, b) => a - b)) {
    for (const q of shuffle(byCount.get(n), random)) if (picked.length < size) picked.push(q)
  }
  return { questions: picked }
}

/** The key a round's seen-counts are kept under: the same for the same topics in any order. */
export const roundKey = (topics) => [...topics].sort().join('+') || 'all'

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
