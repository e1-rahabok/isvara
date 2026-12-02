// The exam's rules in plain functions, shared by the page, the build check and the tests (R-EXAM-002 to R-EXAM-008, R-EXAM-011, R-EXAM-014).
// No React, no network, no clock: every function takes what it needs.

export const QUESTIONS = 10
export const OPTIONS = 4
export const MAX_QUESTION_WORDS = 50
export const MAX_OPTION_WORDS = 20
/** The least number of finished exams of one set before a percentile is shown (R-EXAM-014). */
export const MIN_FOR_PERCENTILE = 20

const words = (s) => String(s ?? '').trim().split(/\s+/).filter(Boolean).length

/** The highest total of a set: every question right. */
export const maxTotal = (data) => data.questions.length * data.mark

/**
 * The score of a set of answers (R-EXAM-003). `answers` maps a question id to an option id, or to 'skip'; a question
 * with no entry counts as unanswered. A wrong answer subtracts the penalty, and the total is shown below 0 as it is.
 */
export function scoreExam(data, answers) {
  let correct = 0, wrong = 0, unanswered = 0
  for (const q of data.questions) {
    const a = answers?.[q.id]
    if (a === undefined || a === 'skip') unanswered++
    else if (a === q.correct) correct++
    else wrong++
  }
  return { total: correct * data.mark - wrong * data.penalty, max: maxTotal(data), correct, wrong, unanswered }
}

/**
 * The share of finished exams of a set that scored lower than `total` (R-EXAM-014). `counts` maps a total, as text, to the number of
 * exams that finished on it. With fewer than MIN_FOR_PERCENTILE exams it says too few; no exam shows 0%, never NaN.
 */
export function percentile(total, counts) {
  let n = 0, below = 0
  for (const [t, c] of Object.entries(counts ?? {})) {
    const k = Number(c)
    if (!Number.isFinite(k) || k <= 0) continue
    n += k
    if (Number(t) < total) below += k
  }
  if (n < MIN_FOR_PERCENTILE) return { tooFew: true, n }
  return { tooFew: false, n, percent: Math.round((below / n) * 100) }
}

/**
 * The problems of an exam data file (R-EXAM-002, 006, 008, 011). `ctx.records` maps a knowledge file id to its fingerprint in the export;
 * `ctx.hasSection({ book, page, heading, under })` says whether the Book has that section. Each problem names the question.
 */
export function checkExam(data, ctx) {
  const problems = []
  if (!data || typeof data !== 'object') return ['the exam data file is not an object']
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data.set ?? ''))) problems.push('the file holds no date of the set (set: YYYY-MM-DD)')
  if (!Number.isInteger(data.mark) || data.mark <= 0) problems.push('mark is not a positive whole number')
  if (!Number.isInteger(data.penalty) || data.penalty < 0) problems.push('penalty is not a whole number of 0 or more')
  const qs = Array.isArray(data.questions) ? data.questions : []
  if (qs.length !== QUESTIONS) problems.push(`the file holds ${qs.length} questions, and the exam holds exactly ${QUESTIONS}`)
  const ids = new Set()
  for (const q of qs) {
    const at = q?.id ?? '(no id)'
    if (!q?.id || ids.has(q.id)) problems.push(`${at}: the id is missing or repeated`)
    ids.add(q?.id)
    if (words(q?.text) === 0) problems.push(`${at}: no question text`)
    if (words(q?.text) > MAX_QUESTION_WORDS) problems.push(`${at}: the question has ${words(q.text)} words, and the most is ${MAX_QUESTION_WORDS}`)
    const opts = Array.isArray(q?.options) ? q.options : []
    if (opts.length !== OPTIONS) problems.push(`${at}: ${opts.length} options, and a question has exactly ${OPTIONS}`)
    const optIds = opts.map((o) => o?.id)
    if (new Set(optIds).size !== optIds.length) problems.push(`${at}: an option id is repeated`)
    for (const o of opts) {
      if (words(o?.text) > MAX_OPTION_WORDS) problems.push(`${at}: option ${o?.id} has ${words(o.text)} words, and the most is ${MAX_OPTION_WORDS}`)
      if (words(o?.why) === 0) problems.push(`${at}: option ${o?.id} has no reasoning`)
    }
    const marked = opts.filter((o) => o?.id === q?.correct).length
    if (marked !== 1) problems.push(`${at}: ${marked} options are marked correct, and exactly 1 must be`)
    const files = q?.sources?.files ?? []
    if (files.length < 1) problems.push(`${at}: lists no knowledge file`)
    for (const f of files) {
      const have = ctx.records[f.id]
      if (have === undefined) problems.push(`${at}: the knowledge file ${f.id} is not in the export`)
      else if (have !== f.fingerprint) problems.push(`${at}: the knowledge file ${f.id} has changed since the question was checked`)
    }
    for (const s of q?.sources?.book ?? []) {
      if (!ctx.hasSection(s)) problems.push(`${at}: the section of the Book ${s.book}/${s.page}/${s.heading} does not exist`)
    }
  }
  return problems
}

/** The words of a text as lower-case runs, for the overlap check against the benchmark (R-EXAM-012). */
export const wordsOf = (s) => String(s ?? '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().split(' ').filter(Boolean)

/** The longest run of words two texts share, as a number of words. */
export function longestSharedRun(a, b) {
  const x = wordsOf(a), y = wordsOf(b)
  let best = 0
  const prev = new Array(y.length + 1).fill(0)
  for (let i = 1; i <= x.length; i++) {
    let diag = 0
    for (let j = 1; j <= y.length; j++) {
      const keep = prev[j]
      prev[j] = x[i - 1] === y[j - 1] ? diag + 1 : 0
      if (prev[j] > best) best = prev[j]
      diag = keep
    }
  }
  return best
}

/** The share card as an SVG text: the total, the highest possible total, the date of the set, the percentile, the line that it is no certification, and a name only when typed (R-EXAM-014, R-EXAM-015). */
export function shareCardSvg({ total, max, set, percent, name }) {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
  const line = typeof percent === 'number' ? `You scored higher than ${percent}% of visitors` : 'Too few have taken this set to compare'
  const who = name ? `<text x="60" y="130" font-size="26" fill="#9aa3b2">${esc(name)}</text>` : ''
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="Exam result card">`
    + `<rect width="1200" height="630" fill="#0e1014"/>`
    + `<text x="60" y="80" font-size="30" fill="#7ee0c3" font-family="IBM Plex Sans, sans-serif">isvara.io exam, set of ${esc(set)}</text>`
    + who
    + `<text x="60" y="380" font-size="220" font-weight="600" fill="#ffffff" font-family="IBM Plex Sans, sans-serif">${esc(total)}</text>`
    + `<text x="60" y="450" font-size="40" fill="#9aa3b2" font-family="IBM Plex Sans, sans-serif">out of ${esc(max)}</text>`
    + `<text x="60" y="520" font-size="36" fill="#ffffff" font-family="IBM Plex Sans, sans-serif">${esc(line)}</text>`
    + `<text x="60" y="590" font-size="24" fill="#9aa3b2" font-family="IBM Plex Sans, sans-serif">Not a Broadcom or VMware certification.</text>`
    + `</svg>`
}
