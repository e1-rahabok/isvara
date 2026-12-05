// Tests of the quiz of the week's draw (R-PRACTICE-008), on the real pool and on fixtures:
//   T-PRACTICE-008a  a set topic: same five twice, another week another five, all of that topic
//   T-PRACTICE-008d  topic `any`: the whole pool, and over 52 weeks at least three topics
//   T-PRACTICE-008e  a topic of fewer than five questions draws from the whole pool and equals `any`; a topic of exactly five gives those five
//   T-PRACTICE-008f  the topic rule of the schedule: fixtures fail, the real schedule passes (also in npm run check:quotes)
// Run: node ../../qa/test-week-quiz.mjs
import { buildPool } from '../build/website/site-logic/practice/quizPool.mjs'
import { publishable } from '../build/website/site-logic/practice/quizData.mjs'
import { quotePageExists, weekAt, isoWeekOfInstant, mulberry32, parseWeekId, seedOfWeek, topicOfFile, topicProblems, weekQuestions } from '../build/website/site-logic/practice/weekQuiz.mjs'
import { readFileSync } from 'node:fs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const pool = publishable(buildPool())
const ids = (r) => r.questions.map((q) => q.id).join(',')
const w = (id) => parseWeekId(id)

expect(pool.length === 36, `the real pool holds ${pool.length} questions, expected 36`)
expect(seedOfWeek(w('2026-w49')) === 202649, 'the seed of 2026-W49 is 202649')
const m = mulberry32(202649); const first = [m(), m(), m()]
expect(first.every((x) => x >= 0 && x < 1) && first[0] !== first[1], 'mulberry32 gives numbers in [0, 1)')
expect(mulberry32(7)() === mulberry32(7)(), 'mulberry32 repeats for one seed')

// 008a
const cpu = 'vsphere/technology/cpu'
const a1 = weekQuestions(pool, cpu, w('2026-w49')); const a2 = weekQuestions(pool, cpu, w('2026-w49')); const a3 = weekQuestions(pool, cpu, w('2026-w50'))
expect(ids(a1) === ids(a2), '008a: the same week gives the same five twice')
expect(ids(a1) !== ids(a3), '008a: another week gives another five')
expect(a1.questions.length === 5 && a1.questions.every((q) => q.topic === cpu) && new Set(a1.questions.map((q) => q.id)).size === 5, '008a: five different questions of the topic')
expect(weekQuestions(pool, cpu, w('2027-w49')).questions.map((q) => q.id).join() !== ids(a1), '008a: the same week number of another year gives another draw')

// 008d
const any = weekQuestions(pool, 'any', w('2026-w49'))
expect(any.questions.length === 5 && any.topic === 'any', '008d: five questions for `any`')
const topics = new Set()
for (let n = 1; n <= 52; n++) weekQuestions(pool, 'any', { year: 2026, week: n }).questions.forEach((q) => topics.add(q.topic))
expect(topics.size >= 3, `008d: over 52 weeks the questions come from ${topics.size} topics`)

// 008e
const eso = weekQuestions(pool, 'vsphere/tools/esxtop', w('2026-w49'))
expect(ids(eso) === ids(any) && eso.topic === 'any', '008e: a topic of 3 questions draws from the whole pool and equals `any`')
const fixture = Array.from({ length: 5 }, (_, i) => ({ id: `f${i}`, topic: 'x/y/z' })).concat(Array.from({ length: 4 }, (_, i) => ({ id: `g${i}`, topic: 'x/y/q' })))
const exact = weekQuestions(fixture, 'x/y/z', w('2026-w49'))
expect([...exact.questions.map((q) => q.id)].sort().join() === 'f0,f1,f2,f3,f4' && exact.topic === 'x/y/z', '008e: a topic of exactly five gives those five')
const order = weekQuestions([{ id: 'b' }, { id: 'a' }, { id: 'B' }, { id: 'é' }, { id: 'c' }, { id: 'd' }], 'any', w('2026-w49'))
expect(order.questions.length === 5, 'a pool of six gives five')
const sortedIn = weekQuestions([{ id: 'é' }, { id: 'a' }, { id: 'B' }, { id: 'b' }, { id: 'c' }, { id: 'd' }], 'any', w('2026-w49'))
expect(ids(order) === ids(sortedIn), 'the pool is sorted by id, so the input order does not matter')

// the week of an instant, in Singapore time: Sunday 23:59 and Monday 00:00 at UTC+8
const sun = isoWeekOfInstant(new Date('2026-12-06T15:59:00Z')); const mon = isoWeekOfInstant(new Date('2026-12-06T16:00:00Z'))
expect(sun.week === 49 && mon.week === 50 && mon.year === 2026, `the week changes on Monday 00:00 Singapore (${sun.week}, ${mon.week})`)
expect(isoWeekOfInstant(new Date('2026-12-31T00:00:00Z')).week === 53 && isoWeekOfInstant(new Date('2027-01-03T00:00:00Z')).year === 2026, 'ISO week-year at the turn of the year')

// the week the page draws for: the ISO week of Singapore time, also before the schedule starts on 2026-12-07 (it showed W50 on a W49 day before)
const topicsOf = JSON.parse(readFileSync('book/quote-weeks.json', 'utf8')).map((x) => x.topic)
expect(weekAt(new Date('2026-12-03T00:00:00Z'), topicsOf).id === '2026-w49', '008a: on 2026-12-03 the page draws for 2026-W49')
expect(weekAt(new Date('2026-12-06T15:59:00Z'), topicsOf).id === '2026-w49' && weekAt(new Date('2026-12-06T16:00:00Z'), topicsOf).id === '2026-w50', '008a: the draw changes at Monday 00:00 Singapore')
expect(weekAt(new Date('2027-03-22T00:00:00Z'), topicsOf).topic === 'vsphere/technology/memory', '008a: the week of quote 16 (2027-W12) carries the Memory topic')

for (const d of ['2026-12-03T00:00:00Z', '2026-12-07T00:00:00Z', '2027-03-22T00:00:00Z', '2027-12-30T00:00:00Z']) {
  const at = weekAt(new Date(d), topicsOf)
  expect(quotePageExists(at.quoteId, topicsOf.length), `008a: the quote link of ${d} (/week/${at.quoteId}) resolves`)
}

// 008f
const poolTopics = [...new Set(pool.map((q) => q.topic))]
expect(topicOfFile('vsphere/technology/memory/concepts/ballooning', poolTopics) === 'vsphere/technology/memory', '008f: a memory file gives the memory topic')
expect(topicOfFile('sp5-framework/concepts/sla-metrics', poolTopics) === 'any' && topicOfFile('vsphere/architecture/vm-vs-guest-os', poolTopics) === 'any', '008f: sp5-framework and vsphere/architecture give any')
expect(topicProblems([{ n: 1, topicFile: 'sp5-framework/x/y', topic: '' }], poolTopics).some((p) => p.startsWith('Week 1')), '008f: a week with no Topic fails and names the week')
expect(topicProblems([{ n: 2, topicFile: '', topic: 'any' }], poolTopics).some((p) => p.startsWith('Week 2')), '008f: a week with no Topic file fails and names the week')
expect(topicProblems([{ n: 3, topicFile: 'sp5-framework/x/y', topic: 'vsphere/technology/cpu' }], poolTopics).some((p) => p.startsWith('Week 3')), '008f: a Topic that does not follow from its file fails and names the week')
const real = JSON.parse(readFileSync('book/quote-weeks.json', 'utf8'))
expect(topicProblems(real.map((x) => ({ n: x.n, topicFile: x.topicFile, topic: x.topic })), poolTopics).length === 0, '008f: the real schedule passes')
expect(real.filter((x) => x.topic !== 'any').map((x) => x.n).join() === '16', 'only week 16 has a topic of the pool')

if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log('quiz of the week: all checks passed')
