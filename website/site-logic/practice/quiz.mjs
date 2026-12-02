// The quiz's rules in plain functions, shared by the pages, the build check and the tests (R-PRACTICE-002 to R-PRACTICE-004).
// No React, no network, no clock: every function takes what it needs, and the draw takes its own random source.

export const ROUND = 5
export const LENSES = ['works', 'measured', 'managed', 'fails']
export const LENS_NAME = { works: 'how it works', measured: 'how it is measured', managed: 'how it is managed', fails: 'how it fails' }
/** A topic with a course of at least this many sections needs this many questions in the pool (R-PRACTICE-002); every other topic with a course needs the lower number. */
export const BIG_COURSE = 10
export const POOL_BIG = 10
export const POOL_SMALL = 3
/** Every lens needs this many questions in the pool, so no column of the mastery map stays blank (R-PRACTICE-004). */
export const MIN_PER_LENS = 10

/** The questions tagged with every one of the topics (a crossing needs all of its topics). */
export const poolFor = (pool, topics) => pool.filter((q) => topics.every((t) => q.topics.includes(t)))

function shuffle(list, random) {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] }
  return a
}

/**
 * A round of up to 5 questions on one topic or a crossing (R-PRACTICE-002). `seen` maps a question id to how many times it was asked before in rounds of this
 * topic. The draw takes the questions asked least often first, so a second round avoids the first while the pool allows. A crossing whose topics share fewer
 * than 3 questions has no round of its own: the answer is { offer: topics }, the rounds of its topics.
 */
export function drawRound(pool, topics, { seen = {}, size = ROUND, random = Math.random } = {}) {
  const from = poolFor(pool, topics)
  if (topics.length > 1 && from.length < POOL_SMALL) return { offer: topics }
  const byCount = new Map()
  for (const q of from) byCount.set(seen[q.id] ?? 0, [...(byCount.get(seen[q.id] ?? 0) ?? []), q])
  const picked = []
  for (const c of [...byCount.keys()].sort((a, b) => a - b)) {
    for (const q of shuffle(byCount.get(c), random)) { if (picked.length < size) picked.push(q) }
  }
  return { questions: picked }
}

/**
 * The product names of a text that are spelled with a capital V where the catalog spells them with a small one (vMotion, vCenter, vSAN). `names` is the set of the
 * catalog's spellings that begin with a small v; a name that begins a sentence keeps the small v, so reword the sentence.
 */
export function wrongProductNames(text, names) {
  const found = []
  for (const m of String(text).matchAll(/\bV[A-Za-z0-9]+/g)) {
    const right = 'v' + m[0].slice(1)
    if (names.has(right)) found.push(`${m[0]} (the catalog spells it ${right})`)
  }
  return found
}

/**
 * The problems of a quiz pool (R-PRACTICE-002, R-PRACTICE-003). `ctx.records` maps a knowledge file id to its fingerprint in the export, `ctx.hasSection(s)`
 * says whether the Book has the section, `ctx.courses` lists { id, sections } for every topic with a course. Each problem names the question or the topic.
 */
export function checkQuiz(data, ctx) {
  const problems = []
  const qs = Array.isArray(data?.questions) ? data.questions : []
  if (qs.length === 0) return ['the quiz pool holds no question']
  const known = new Set(ctx.courses.map((c) => c.id))
  const ids = new Set()
  for (const q of qs) {
    const at = q?.id ?? '(no id)'
    if (!q?.id || ids.has(q.id)) problems.push(`${at}: the id is missing or repeated`)
    ids.add(q?.id)
    const opts = Array.isArray(q?.options) ? q.options : []
    if (opts.length !== 4) problems.push(`${at}: ${opts.length} options, and a question has exactly 4`)
    if (opts.filter((o) => o?.id === q?.correct).length !== 1) problems.push(`${at}: exactly 1 option must be marked correct`)
    if (!q?.correction) problems.push(`${at}: no correction to show after a wrong answer`)
    if (!Array.isArray(q?.topics) || q.topics.length === 0 || q.topics.some((t) => !known.has(t))) problems.push(`${at}: a topic is missing or has no course`)
    if (!LENSES.includes(q?.lens)) problems.push(`${at}: the lens is none of ${LENSES.join(', ')}`)
    const files = q?.sources?.files ?? []
    if (files.length < 1) problems.push(`${at}: lists no knowledge file`)
    for (const f of files) {
      const have = ctx.records[f.id]
      if (have === undefined) problems.push(`${at}: the knowledge file ${f.id} is not in the export`)
      else if (have !== f.fingerprint) problems.push(`${at}: the knowledge file ${f.id} has changed since the question was checked`)
    }
    // A question whose file names no section deeper than a chapter has no Book link: the page shows none rather than a coarse one.
    const book = q?.sources?.book ?? []
    for (const s of book) if (!ctx.hasSection(s)) problems.push(`${at}: the section of the Book ${s.book}/${s.page}/${s.heading} does not exist`)
  }
  for (const q of qs) {
    const texts = [q.text, q.correction, ...(q.options ?? []).map((o) => o.text)]
    for (const t of texts) for (const w of wrongProductNames(t, ctx.productNames ?? new Set())) problems.push(`${q.id}: the product name ${w}`)
  }
  for (const l of LENSES) {
    const have = qs.filter((q) => q.lens === l).length
    if (have < MIN_PER_LENS) problems.push(`lens ${l}: ${have} questions in the pool, and a lens needs at least ${MIN_PER_LENS}`)
  }
  for (const c of ctx.courses) {
    const need = c.sections >= BIG_COURSE ? POOL_BIG : POOL_SMALL
    const have = qs.filter((q) => q.topics?.includes(c.id)).length
    if (have < need) problems.push(`topic ${c.id}: ${have} questions in the pool, and its course of ${c.sections} sections needs at least ${need}`)
  }
  return problems
}

/**
 * The mastery grid from the answered questions (R-PRACTICE-004). `history` is a list of { topics, lens, right }. A question counts in each of its topics.
 * cells[topic][lens] = { n, right }. `summary` names the weakest lens of the strongest topic, or says nothing is answered yet.
 */
export function mastery(history, topics) {
  const cells = Object.fromEntries(topics.map((t) => [t.id, Object.fromEntries(LENSES.map((l) => [l, { n: 0, right: 0 }]))]))
  for (const h of history) for (const t of h.topics) {
    const c = cells[t]?.[h.lens]
    if (c) { c.n++; if (h.right) c.right++ }
  }
  const share = (c) => (c.n ? c.right / c.n : null)
  let best = null
  for (const t of topics) {
    const per = LENSES.filter((l) => cells[t.id][l].n > 0)
    const n = per.reduce((a, l) => a + cells[t.id][l].n, 0)
    if (per.length < 2) continue
    const right = per.reduce((a, l) => a + cells[t.id][l].right, 0)
    if (!best || right / n > best.s) best = { t, s: right / n, per }
  }
  if (!best) return { cells, summary: null }
  const rank = best.per.map((l) => [l, share(cells[best.t.id][l])]).sort((a, b) => a[1] - b[1])
  const [weak, strong] = [rank[0], rank[rank.length - 1]]
  if (weak[1] === strong[1]) return { cells, summary: null }
  const phrase = (l) => (l === 'works' ? `how ${best.t.name} works` : `${LENS_NAME[l].replace('how it', `how ${best.t.name}`)}`)
  return { cells, summary: `Strong in ${phrase(strong[0])}, weak in ${phrase(weak[0])}.`, topic: best.t.id, strong: strong[0], weak: weak[0] }
}

/** The name each topic shows on the pages, by its course. */
export const TOPIC_NAME = {
  cpu: 'CPU', memory: 'Memory', storage: 'Storage', network: 'Network', 'guest-os': 'Guest operating system', vm: 'Virtual machines', esxi: 'ESXi hosts',
  cluster: 'Clusters', datastore: 'Datastores', performance: 'Performance', capacity: 'Capacity', availability: 'Availability', configuration: 'Configuration',
}
/** The key a round's seen-counts are kept under: the same for the same topics in any order. */
export const roundKey = (topics) => [...topics].sort().join('+')
