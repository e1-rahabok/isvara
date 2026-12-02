// The quiz pool check (R-PRACTICE-002, R-PRACTICE-003; T-PRACTICE-002c, T-PRACTICE-003a).
// Fails the build and names the question or the topic when a question has other than 4 options or other than 1 correct one, a topic or a lens is unknown,
// a cited knowledge file is not in the export or has a changed fingerprint, a section of the Book does not exist, or a topic of the course map holds too few questions
// (10 when its course has 10 or more sections of the Book, 3 otherwise).
// The fixture run below always runs first: each fixture that breaks a rule must fail and be named; the real pool must pass.
// Run: node tests/check-quiz.mjs   (from website/)
import { readFileSync } from 'node:fs'
import { checkQuiz } from '../site-logic/practice/quiz.mjs'
import { resolveSection } from '../site-logic/book-reading/bookMap.mjs'
import { deepOf } from '../scripts/lib/book-map-check.mjs'
import { readExport } from '../scripts/lib/export-reader.mjs'

const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
const records = Object.fromEntries(readExport().records.map((r) => [r.id, r.fingerprint]))
const book = { index: read('book/chapter-index.json'), books: read('book/books.json'), pages: read('book/book-pages.json') }
book.deep = deepOf(book)
const courses = read('book/book-map.json').courses.map((c) => ({ id: c.id, sections: c.lessons.reduce((n, l) => n + (l.sections?.length ?? 0), 0) }))
// The catalog's spellings of the product names that begin with a small v: every such word the export uses at least 3 times (vCPU, vCenter, vMotion, vSAN, ...).
const words = new Map()
for (const m of JSON.stringify(readExport().records).matchAll(/\bv[A-Z][A-Za-z0-9]+/g)) words.set(m[0], (words.get(m[0]) ?? 0) + 1)
const productNames = new Set([...words].filter(([, n]) => n >= 3).map(([w]) => w))
const ctx = { records, hasSection: (s) => !resolveSection(book.index, s, book.deep).error, courses, productNames }
const real = read('site-logic/practice/quiz-pool.json')
const copy = () => JSON.parse(JSON.stringify(real))
const fails = []
const expectProblem = (name, data, mustName, withCtx = ctx) => {
  const got = checkQuiz(data, withCtx)
  if (!got.some((p) => p.includes(mustName))) fails.push(`fixture "${name}": expected a problem naming "${mustName}", got ${JSON.stringify(got.slice(0, 3))}`)
}
{ const d = copy(); d.questions[0].options.pop(); expectProblem('3 options', d, `${d.questions[0].id}: 3 options`) }
{ const d = copy(); d.questions[1].correct = 'z'; expectProblem('no correct option', d, `${d.questions[1].id}: exactly 1 option`) }
{ const d = copy(); d.questions[2].topics = ['no-such-topic']; expectProblem('unknown topic', d, `${d.questions[2].id}: a topic`) }
{ const d = copy(); d.questions[3].lens = 'x'; expectProblem('unknown lens', d, `${d.questions[3].id}: the lens`) }
{ const d = copy(); d.questions[4].sources.book = []; expectProblem('no Book section', d, `${d.questions[4].id}: names no section`) }
{ const d = copy(); d.questions[5].sources.book = [{ book: 'part-3', page: 'cpu', heading: 'No such heading' }]; expectProblem('missing Book section', d, `${d.questions[5].id}: the section of the Book`) }
// product names: a capital V in vMotion, vCenter or vSAN, in an option, the question or the correction
{ const d = copy(); d.questions[8].options[0].text = 'VMotion is not in the KPI.'; expectProblem('VMotion in an option', d, `${d.questions[8].id}: the product name VMotion`) }
{ const d = copy(); d.questions[9].correction = 'In VCenter the figure is in kilobytes.'; expectProblem('VCenter in a correction', d, `${d.questions[9].id}: the product name VCenter`) }
{ const d = copy(); d.questions[10].text += ' About VSAN.'; expectProblem('VSAN in a question', d, `${d.questions[10].id}: the product name VSAN`) }
{ const d = copy(); d.questions[11].options[0].text = 'VMFS is not a catalog small-v name.'; if (checkQuiz(d, ctx).some((p) => p.includes('VMFS'))) fails.push('fixture "VMFS": a name the catalog does not spell with a small v must pass') }
// a lens with too few questions leaves a blank column in the mastery map
{ const d = copy(); let kept = 0; d.questions = d.questions.filter((q) => q.lens !== 'fails' || ++kept <= 9); expectProblem('lens with 9', d, 'lens fails: 9 questions') }
// T-PRACTICE-003a: a changed fingerprint and a missing file
{ const id = real.questions[6].sources.files[0].id; expectProblem('changed fingerprint', real, `${real.questions[6].id}: the knowledge file ${id} has changed`, { ...ctx, records: { ...records, [id]: 'other' } }) }
{ const id = real.questions[7].sources.files[0].id; const gone = { ...records }; delete gone[id]; expectProblem('missing file', real, `${real.questions[7].id}: the knowledge file ${id} is not in the export`, { ...ctx, records: gone }) }
// T-PRACTICE-002c: a topic whose course has 10 or more sections and fewer than 10 questions, and a course with fewer than 3
{ const d = copy(); const big = courses.find((c) => c.sections >= 10).id; let kept = 0; d.questions = d.questions.filter((q) => !q.topics.includes(big) || ++kept <= 9); expectProblem('big course with 9', d, `topic ${big}: 9 questions`) }
{ const d = copy(); const small = courses.find((c) => c.sections < 10).id; let kept = 0; d.questions = d.questions.filter((q) => !q.topics.includes(small) || ++kept <= 2); expectProblem('course with 2', d, `topic ${small}: 2 questions`) }
{ const got = checkQuiz(real, ctx); if (got.length) fails.push(`the real pool must pass; got ${JSON.stringify(got.slice(0, 5))}`) }

if (fails.length) { console.error('check-quiz: FAIL\n' + fails.map((f) => ' - ' + f).join('\n')); process.exit(1) }
console.log(`check-quiz: ok (${real.questions.length} questions over ${courses.length} topics; every fixture fails as it should)`)
