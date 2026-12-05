// Checks requirements/quote-of-the-week.md: every quote of the schedule is the author's
// sentence, word for word, in the Book's Markdown (T-SITE-013b), and each week has
// the fields a page needs. Quotes under "Spare quotes" are marked pending and are
// not checked. Run: node ../../qa/check-quotes.mjs
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { buildPool } from '../build/website/site-logic/practice/quizPool.mjs'
import { publishable } from '../build/website/site-logic/practice/quizData.mjs'
import { topicProblems } from '../build/website/site-logic/practice/weekQuiz.mjs'

const spec = readFileSync('../../requirements/quote-of-the-week.md', 'utf8')
const arg = process.argv.indexOf('--books')
const dir = arg > 0 ? process.argv[arg + 1] : 'book/books'
const norm = (s) =>
  s.replace(/<[^>]+>/g, '').replace(/[*_`\\]/g, '').replace(/\s+/g, ' ').trim()
const books = readdirSync(dir)
  .filter((f) => f.endsWith('.md'))
  .map((f) => ({ f, text: norm(readFileSync(join(dir, f), 'utf8')) }))

const weeks = spec
  .split(/^### Week (\d+): /m)
  .slice(1)
  .reduce((a, v, i, all) => (i % 2 ? a : [...a, { n: Number(v), body: all[i + 1] }]), [])

const problems = []
const need = ['Quote', 'Source', 'Search text', 'Topic file', 'Topic', 'Strike', 'Book paragraphs', 'Figure', 'Linked Book pages']
for (const { n, body } of weeks) {
  for (const field of need) {
    if (!new RegExp(`^- \\*\\*${field}:\\*\\*`, 'm').test(body)) problems.push(`Week ${n}: missing ${field}`)
  }
  const q = body.match(/^- \*\*Quote:\*\* “(.+)”\s*$/m)
  const s = body.match(/^- \*\*Search text:\*\* (.+)$/m)
  if (!q) continue
  const quote = norm(q[1])
  const hits = books.filter((b) => b.text.includes(quote))
  if (hits.length !== 1) problems.push(`Week ${n}: quote found in ${hits.length} book files, expected 1`)
  if (s && !quote.includes(norm(s[1]))) problems.push(`Week ${n}: search text is not a run of the quote`)
}
// T-PRACTICE-008f: each week's Topic follows from its Topic file by the rule of the schedule, against the topics of the real quiz pool.
const poolTopics = [...new Set(publishable(buildPool()).map((q) => q.topic))]
const field = (body, name) => (new RegExp(`^- \\*\\*${name}:\\*\\* (.+)$`, 'm').exec(body) ?? [, ''])[1].trim()
problems.push(...topicProblems(weeks.map(({ n, body }) => ({ n, topicFile: field(body, 'Topic file').replace(/\s*\(.*$/, ''), topic: field(body, 'Topic') })), poolTopics))
const numbers = weeks.map((w) => w.n)
numbers.forEach((n, i) => { if (n !== i + 1) problems.push(`Weeks not in order at ${n}`) })
if (!weeks.length) problems.push('No weeks found')

if (problems.length) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`${weeks.length} quotes checked against ${books.length} book files: all found once.`)
