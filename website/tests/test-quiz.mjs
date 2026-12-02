// The quiz's rules as unit tests: T-PRACTICE-002a (the round drawer) and the mastery grid under T-PRACTICE-004a.
// Run: node tests/test-quiz.mjs   (from website/, no server)
import { drawRound, mastery, poolFor, roundKey } from '../site-logic/practice/quiz.mjs'

let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }
const mk = (n, topics, p = 'q') => Array.from({ length: n }, (_, i) => ({ id: `${p}${i}`, topics, lens: 'works' }))
const seededRandom = (seed) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296)
const ids = (r) => r.questions.map((q) => q.id)

// T-PRACTICE-002a: a pool of 12, two rounds, 10 different questions
{
  const pool = mk(12, ['cpu']); const rnd = seededRandom(1)
  const r1 = drawRound(pool, ['cpu'], { random: rnd })
  const seen = {}; for (const id of ids(r1)) seen[id] = 1
  const r2 = drawRound(pool, ['cpu'], { seen, random: rnd })
  expect(r1.questions.length === 5 && r2.questions.length === 5, '002a: each round must hold 5 questions')
  expect(new Set([...ids(r1), ...ids(r2)]).size === 10, `002a: with a pool of 12, two rounds must hold 10 different questions (got ${new Set([...ids(r1), ...ids(r2)]).size})`)
}
// a pool of 7: the second round repeats the fewest (3 of the first round's 5 are the only ones asked once... 2 unseen + 3 repeats)
{
  const pool = mk(7, ['cpu']); const rnd = seededRandom(2)
  const r1 = drawRound(pool, ['cpu'], { random: rnd })
  const seen = {}; for (const id of ids(r1)) seen[id] = 1
  const r2 = drawRound(pool, ['cpu'], { seen, random: rnd })
  const repeats = ids(r2).filter((id) => seen[id]).length
  expect(repeats === 3, `002a: with a pool of 7, the second round must repeat only 3 (got ${repeats})`)
  expect(ids(r2).filter((id) => !seen[id]).length === 2, '002a: the second round must hold both unseen questions')
}
// a pool of 3: a round has 3 questions
expect(drawRound(mk(3, ['cpu']), ['cpu']).questions.length === 3, '002a: a pool of 3 must give a round of 3')
// a crossing whose topics share 2 questions offers no round of its own
{
  const pool = [...mk(8, ['cpu']), ...mk(8, ['memory'], 'm'), ...mk(2, ['cpu', 'memory'], 'x')]
  const r = drawRound(pool, ['cpu', 'memory'])
  expect(!r.questions && JSON.stringify(r.offer) === JSON.stringify(['cpu', 'memory']), '002a: a crossing with 2 shared questions must offer its topics\' rounds')
  const ok = drawRound([...pool, ...mk(1, ['cpu', 'memory'], 'y')], ['memory', 'cpu'])
  expect(ok.questions && ok.questions.length === 3 && ids(ok).every((id) => /^[xy]/.test(id)), '002a: a crossing with 3 shared questions must draw only questions tagged with both')
  expect(poolFor(pool, ['cpu']).length === 10, '002a: a single topic draws from every question tagged with it')
}
expect(roundKey(['memory', 'cpu']) === roundKey(['cpu', 'memory']), 'the round key must not depend on the order of the topics')

// T-PRACTICE-004a (the grid): 5 right in "how it works", 5 wrong in "how it is measured" for CPU
{
  const topics = [{ id: 'cpu', name: 'CPU' }, { id: 'memory', name: 'Memory' }]
  const h = [
    ...Array.from({ length: 5 }, () => ({ topics: ['cpu'], lens: 'works', right: true })),
    ...Array.from({ length: 5 }, () => ({ topics: ['cpu'], lens: 'measured', right: false })),
  ]
  const m = mastery(h, topics)
  expect(m.cells.cpu.works.n === 5 && m.cells.cpu.works.right === 5, '004a: the works cell must read 5 of 5')
  expect(m.cells.cpu.measured.n === 5 && m.cells.cpu.measured.right === 0, '004a: the measured cell must read 0 of 5')
  expect(m.cells.cpu.managed.n === 0 && m.cells.memory.works.n === 0, '004a: cells with no answer must stay blank')
  expect(m.summary === 'Strong in how CPU works, weak in how CPU is measured.', `004a: the summary must name both lenses (got ${m.summary})`)
  expect(mastery([], topics).summary === null, '004a: with no answers the summary must be empty')
  expect(mastery([{ topics: ['cpu'], lens: 'works', right: true }], topics).summary === null, '004a: one lens answered gives nothing to compare')
  expect(mastery([{ topics: ['cpu', 'memory'], lens: 'works', right: true }], topics).cells.memory.works.n === 1, '004a: a question counts in each of its topics')
}
if (bad) process.exit(1)
console.log('test-quiz: ok')
