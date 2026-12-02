// The exam data check (R-EXAM-002, R-EXAM-006, R-EXAM-008, R-EXAM-011; T-EXAM-002a, T-EXAM-006a, T-EXAM-008a, T-EXAM-008b, T-EXAM-008c, T-EXAM-011a).
// Fails the build and names the question when the exam data file (site-logic/practice/exam.json) does not hold exactly 10 questions and a date,
// a question has other than 4 options or other than 1 correct one, a question or an option is too long, a question lists no knowledge file,
// a listed file is not in the export or has a changed fingerprint, or a section of the Book it names does not exist.
// The fixture run below always runs first: each fixture that breaks a rule must fail and be named; the real file must pass.
// Run: node tests/check-exam.mjs   (from website/)
import { readFileSync } from 'node:fs'
import { checkExam } from '../site-logic/practice/exam.mjs'
import { resolveSection } from '../site-logic/book-reading/bookMap.mjs'
import { deepOf } from '../scripts/lib/book-map-check.mjs'
import { readExport } from '../scripts/lib/export-reader.mjs'

const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
const records = Object.fromEntries(readExport().records.map((r) => [r.id, r.fingerprint]))
const book = { index: read('book/chapter-index.json'), books: read('book/books.json'), pages: read('book/book-pages.json') }
book.deep = deepOf(book)
const hasSection = (s) => !resolveSection(book.index, s, book.deep).error
const ctx = { records, hasSection }
const real = read('site-logic/practice/exam.json')
const copy = () => JSON.parse(JSON.stringify(real))

const fails = []
const expectProblem = (name, data, mustName, withCtx = ctx) => {
  const got = checkExam(data, withCtx)
  if (!got.some((p) => p.includes(mustName))) fails.push(`fixture "${name}": expected a problem naming "${mustName}", got ${JSON.stringify(got)}`)
}

// T-EXAM-002a
{ const d = copy(); d.questions.pop(); expectProblem('9 questions', d, '9 questions') }
{ const d = copy(); d.questions[0].options.forEach((o) => { o.id = o.id }); d.questions[0].correct = 'z'; expectProblem('no correct option', d, 'E01: 0 options are marked correct') }
{ const d = copy(); const q = d.questions[1]; q.options.push({ id: 'e', text: 'x', why: 'y' }); expectProblem('5 options', d, 'E02: 5 options') }
{ const d = copy(); d.questions[2].options.pop(); expectProblem('3 options', d, 'E03: 3 options') }
{ const d = copy(); delete d.set; expectProblem('no date', d, 'date of the set') }
{ const d = copy(); d.questions[3].options[1].id = d.questions[3].options[0].id; d.questions[3].correct = d.questions[3].options[0].id; expectProblem('two options marked correct', d, 'E04: 2 options are marked correct') }
// T-EXAM-011a
{ const d = copy(); d.questions[4].text = Array(51).fill('word').join(' '); expectProblem('question of 51 words', d, 'E05: the question has 51 words') }
{ const d = copy(); d.questions[5].options[0].text = Array(21).fill('word').join(' '); expectProblem('option of 21 words', d, 'E06: option') }
// T-EXAM-006a
{ const d = copy(); d.questions[6].sources.files.push({ id: 'no/such/file', fingerprint: 'x' }); expectProblem('missing knowledge file', d, 'E07: the knowledge file no/such/file is not in the export') }
{ const d = copy(); d.questions[6].sources.files = []; expectProblem('no knowledge file', d, 'E07: lists no knowledge file') }
{ const d = copy(); d.questions[7].sources.book = [{ book: 'part-3', page: 'cpu', heading: 'No such heading' }]; expectProblem('missing section', d, 'E08: the section of the Book') }
// T-EXAM-008a, T-EXAM-008b, T-EXAM-008c
{ const changed = { ...records }; const id = real.questions[8].sources.files[0].id; changed[id] = 'a-different-fingerprint'; expectProblem('changed fingerprint', real, `E09: the knowledge file ${id} has changed`, { records: changed, hasSection }) }
{ const gone = { ...records }; const id = real.questions[9].sources.files[0].id; delete gone[id]; expectProblem('removed file', real, `E10: the knowledge file ${id} is not in the export`, { records: gone, hasSection }) }
{ const got = checkExam(real, ctx); if (got.length) fails.push(`the real exam file must pass; got ${JSON.stringify(got)}`) }

if (fails.length) { console.error('check-exam: FAIL\n' + fails.map((f) => ' - ' + f).join('\n')); process.exit(1) }
console.log('check-exam: ok (the real file holds', real.questions.length, 'questions of the set of', real.set + '; 11 fixtures fail as they should)')
