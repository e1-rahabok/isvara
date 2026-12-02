// The quiz data checks (R-PRACTICE-003, R-PRACTICE-009, R-PRACTICE-002c, R-PRACTICE-004c): pure functions over the pool, the export's questions and the file of judge
// verdicts, so a test can feed fixtures and the build can feed the real data. Nothing here reads a file or calls a service.
import { createHash } from 'node:crypto'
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
 * R-PRACTICE-003: each pool question's cited files against the checked record. `known`: file id -> fingerprint now in the export; `verdicts`: question id ->
 * { fingerprints: { file: fingerprint }, judge: 'pass' | 'reject' }. A cited file that is gone or changed since the check, or a question never checked, fails and is named.
 * Returns { problems, rejected }: rejected ids are left out of the quiz and counted.
 */
export function checkFingerprints(pool, known, verdicts) {
  const problems = [], rejected = []
  for (const q of pool) {
    const v = verdicts[q.id]
    if (!v) { problems.push(`${q.id}: no judge verdict; run npm run judge:quiz`); continue }
    if (v.text_sha !== sha(q.text)) problems.push(`${q.id}: its text changed since it was judged; run npm run judge:quiz`)
    for (const k of q.knowledge) {
      if (!known.has(k.id)) { problems.push(`${q.id}: the file ${k.id} no longer exists`); continue }
      if (v.fingerprints?.[k.id] !== known.get(k.id)) problems.push(`${q.id}: the file ${k.id} changed since the question was checked`)
    }
    if (v.judge === 'reject') rejected.push(q.id)
  }
  return { problems, rejected }
}

/** The pool without the questions a judge rejected, and without a question whose text changed after its verdict (R-PRACTICE-003, R-PRACTICE-012). */
export const publishable = (pool, verdicts) => pool.filter((q) => verdicts[q.id]?.judge === 'pass' && verdicts[q.id].text_sha === sha(q.text))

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

/** How many export questions are left out of the pool, and why (R-PRACTICE-009b). `all`: every export question; `selected`: ids of the pool before the judge. */
export function leftOut(all, selected) {
  const inPool = new Set(selected)
  const out = { notShort: 0, citesNoFile: 0, attachment: 0 }
  for (const e of all) {
    if (inPool.has(e.id)) continue
    if (e.cites_no_file) out.citesNoFile++
    else if (e.attachments > 0) out.attachment++
    else out.notShort++
  }
  return out
}

export { topicOf, lensOf }

const PROMPT =
  'You check one multiple-choice question about VMware private cloud operations against the knowledge files it rests on. The question is Agent E2\'s: a scenario, options, the ' +
  'correct options and an explanation with one reason for each option. Use only the files given; do not use your own knowledge. Reply with one JSON object and nothing else: ' +
  '{"marked_right":boolean,"others_wrong":boolean,"reasoning_supported":boolean,"no_calculation":boolean,"tests_mechanism":boolean,"note":string}. marked_right is true only when every option marked correct is right by the files. ' +
  'others_wrong is true only when every option not marked correct is wrong by the files. reasoning_supported is true only when the explanation makes no claim the files do not support. ' +
  'A figure counts as given when it appears anywhere in the question: in the prompt or in any option, even when an option states it as a result or shows the step that gives it. no_calculation is false only when deciding the answer needs a figure that appears nowhere in the question and that the reader must work out from other figures. Reading, comparing or ordering stated figures, and choosing among stated results by what the mechanism implies, keeps it true. ' +
  'tests_mechanism is true only when the question asks about how something works, or about a reading that misleads, as the files explain it. ' +
  'note is empty when every check is true. Otherwise it is one short sentence naming the failed check, the option letter, and the figure or the step: for no_calculation, the exact value the reader must work out and from which figures.'

/** One verdict of the judge (R-PRACTICE-003). `model(system, user)` answers the model's text. A question passes only when all five checks are true (R-PRACTICE-003, R-PRACTICE-012); its class (no calculation, tests a mechanism) is stored with the verdict. */
export async function judgeQuestion({ text, files }, model) {
  const user = `QUESTION\n${String(text).split(/\n## Notes\n/)[0]}\n\nKNOWLEDGE FILES\n${files.map((f) => `### ${f.id}\n${f.text}`).join('\n\n')}`
  const raw = await model(PROMPT, user)
  const m = /\{[\s\S]*\}/.exec(raw)
  if (!m) throw new Error('the judge gave no verdict')
  const v = JSON.parse(m[0])
  const class_ = { no_calculation: v.no_calculation === true, tests_mechanism: v.tests_mechanism === true }
  const pass = v.marked_right === true && v.others_wrong === true && v.reasoning_supported === true && class_.no_calculation && class_.tests_mechanism
  return { judge: pass ? 'pass' : 'reject', class: class_, flags: { marked_right: v.marked_right === true, others_wrong: v.others_wrong === true, reasoning_supported: v.reasoning_supported === true }, note: String(v.note ?? '') }
}

/** The judge's model call through the AI Gateway's chat endpoint, as the guard's. `env.JUDGE_MODEL_BASE_URL` points a test at a stub. */
export function makeJudgeModel({ fetchImpl = fetch, env = process.env } = {}) {
  return async (system, user) => {
    const base = (env.JUDGE_MODEL_BASE_URL || 'https://ai-gateway.vercel.sh/v1').replace(/\/+$/, '')
    const key = env.AI_GATEWAY_API_KEY || env.VERCEL_OIDC_TOKEN || ''
    const res = await fetchImpl(`${base}/chat/completions`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) },
      body: JSON.stringify({ model: env.JUDGE_MODEL || 'google/gemini-2.5-pro', temperature: 0, messages: [{ role: 'system', content: system }, { role: 'user', content: user }] }),
      signal: AbortSignal.timeout(120_000),
    })
    if (!res.ok) throw new Error(`judge model ${res.status}`)
    const data = await res.json()
    return String(data?.choices?.[0]?.message?.content ?? '')
  }
}

export const sha = (t) => createHash('sha256').update(String(t)).digest('hex')

/** R-PRACTICE-012c: a question needs the judge when it has no verdict, a cited file's fingerprint changed, or its text changed. `files`: id -> { fingerprint, text }. */
export function needsJudge(q, files, checks) {
  const v = checks[q.id]
  if (!v || !v.class || v.text_sha !== sha(q.text)) return true
  return q.knowledge.some((k) => v.fingerprints?.[k.id] !== files.get(k.id)?.fingerprint)
}

/** R-PRACTICE-012b and 012c: judges the questions that need it and returns the new verdicts (question id -> verdict) and how many calls were made. Questions no longer in the pool drop out. */
export async function runJudge(pool, files, checks, model, { all = false, onVerdict = () => {}, concurrency = 4 } = {}) {
  const next = Object.fromEntries(Object.entries(checks).filter(([id]) => pool.some((q) => q.id === id)))
  const todo = pool.filter((q) => all || needsJudge(q, files, next))
  let i = 0
  async function worker() {
    while (i < todo.length) {
      const q = todo[i++]
      const v = await judgeQuestion({ text: q.text, files: q.knowledge.map((k) => ({ id: k.id, text: files.get(k.id)?.text ?? '' })) }, model)
      next[q.id] = { fingerprints: Object.fromEntries(q.knowledge.map((k) => [k.id, files.get(k.id)?.fingerprint])), text_sha: sha(q.text), judge: v.judge, class: v.class, note: v.note, judged: new Date().toISOString().slice(0, 10) }
      onVerdict(q, next)
    }
  }
  await Promise.all(Array.from({ length: concurrency }, worker))
  return { checks: next, calls: todo.length }
}
