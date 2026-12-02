// The exam's rules as unit tests: T-EXAM-003a (the score), T-EXAM-014a (the percentile), and the share card's content (T-EXAM-014b, T-EXAM-015a, in part).
// Run: node tests/test-exam.mjs   (from website/, no server)
import { readFileSync } from 'node:fs'
import { longestSharedRun, percentile, scoreExam, shareCardSvg } from '../site-logic/practice/exam.mjs'

let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }
const real = JSON.parse(readFileSync('site-logic/practice/exam.json', 'utf8'))
const data = { questions: Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, correct: 'a' })), mark: 3, penalty: 1 }
const answers = (right, wrong) => Object.fromEntries(data.questions.slice(0, right + wrong).map((q, i) => [q.id, i < right ? 'a' : 'b']))

// T-EXAM-003a: mark 3 and penalty 1
expect(scoreExam(data, answers(10, 0)).total === 30, '003a: all 10 correct must score 30')
expect(scoreExam(data, answers(0, 10)).total === -10, '003a: all 10 wrong must score -10, shown as it is')
expect(scoreExam(data, {}).total === 0, '003a: all 10 unanswered must score 0')
{
  const a = answers(5, 2); a.q7 = 'skip'
  const s = scoreExam(data, a)
  expect(s.total === 13 && s.correct === 5 && s.wrong === 2 && s.unanswered === 3 && s.max === 30, `003a: 5 correct, 2 wrong, 3 unanswered must score 13 (got ${JSON.stringify(s)})`)
}
// A skipped question is as good as none: the same 0, and the same count.
expect(scoreExam(data, Object.fromEntries(data.questions.map((q) => [q.id, 'skip']))).unanswered === 10, '003b: ten skips must count as 10 unanswered')
// The real file's marks make a random guess average 0 (the reason of R-EXAM-003): 1 right in 4 options, 3 marks, 1 lost.
expect((1 / 4) * real.mark - (3 / 4) * real.penalty === 0, '003: the real marks must make a random guess average 0')

// T-EXAM-014a: 100 stored totals, 78 below 13; 19 stored totals
{
  const counts = { 5: 78, 13: 2, 20: 20 }
  expect(percentile(13, counts).percent === 78, `014a: a total of 13 with 78 of 100 below must give 78% (got ${JSON.stringify(percentile(13, counts))})`)
  expect(percentile(13, { 5: 10, 20: 9 }).tooFew === true, '014a: with 19 stored totals the result must say too few')
  expect(percentile(13, { 5: 10, 20: 10 }).tooFew === false, '014a: with 20 stored totals a percentile must show')
  expect(percentile(-4, { 5: 30 }).percent === 0, '014a: the lowest total must show 0%, not NaN')
}
// T-EXAM-014b (the card's text): the total, the highest total, the date, the percentile and the sentence of R-EXAM-015, and no name unless typed
{
  const svg = shareCardSvg({ total: 30, max: 30, set: '2026-12-02', percent: 78 })
  for (const need of ['>30<', 'out of 30', '2026-12-02', '78%', 'Not a Broadcom or VMware certification.']) expect(svg.includes(need), `014b: the card must hold "${need}"`)
  expect(!/font-size="26"/.test(svg), '014b: the card must hold no name line when no name is typed')
  expect(shareCardSvg({ total: 3, max: 30, set: '2026-12-02', name: '<b>A & B</b>' }).includes('&lt;b&gt;A &amp; B&lt;/b&gt;'), '014b: a typed name must be escaped')
}
// T-EXAM-012a (the function under it): a run of 12 shared words is found, 11 is below the line
{
  const a = 'one two three four five six seven eight nine ten eleven twelve thirteen'
  expect(longestSharedRun(a, 'x ' + a.split(' ').slice(0, 12).join(' ') + ' y') === 12, '012a: a shared run of 12 words must be found')
  expect(longestSharedRun(a, 'x ' + a.split(' ').slice(0, 11).join(' ') + ' y') === 11, '012a: a shared run of 11 words must be 11')
}
if (bad) process.exit(1)
console.log('test-exam: ok')
