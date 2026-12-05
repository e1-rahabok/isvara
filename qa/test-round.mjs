// The round drawer (T-PRACTICE-002a) and the percentile store's arithmetic (T-PRACTICE-005a): npm run test:round
import assert from 'node:assert/strict'
import { drawRound, roundKey, ROUND, percentileOf, percentileLine, offersRound } from '../build/website/site-logic/practice/round.mjs'
import { place } from '../build/website/site-logic/practice/topics.mjs'

const mk = (n, topic = 'vsphere/technology/cpu', lens = 'works', p = '') => Array.from({ length: n }, (_, i) => ({ id: `${p}q${i}`, topic, lens }))
const ids = (r) => r.questions.map((q) => q.id)
const CPU = { topic: 'vsphere/technology/cpu' }
let seed = 7
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

assert.equal(ROUND, 10)
// a pool of 20: two rounds hold 20 different questions
{
  const pool = mk(20), seen = {}
  const a = ids(drawRound(pool, CPU, { seen, random })); a.forEach((i) => (seen[i] = 1))
  const b = ids(drawRound(pool, CPU, { seen, random }))
  assert.equal(a.length, 10); assert.equal(new Set([...a, ...b]).size, 20)
}
// a pool of 12: the second round holds the 2 the first left out and 8 repeats
{
  const pool = mk(12), seen = {}
  const a = ids(drawRound(pool, CPU, { seen, random })); a.forEach((i) => (seen[i] = 1))
  const left = pool.map((q) => q.id).filter((i) => !a.includes(i))
  const b = ids(drawRound(pool, CPU, { seen, random }))
  assert.equal(left.length, 2); assert.ok(left.every((i) => b.includes(i))); assert.equal(b.filter((i) => a.includes(i)).length, 8)
}
// a pool of 7 gives all 7; a pool of 3 gives 3
assert.equal(drawRound(mk(7), CPU, { random }).questions.length, 7)
assert.equal(drawRound(mk(3), CPU, { random }).questions.length, 3)
// a round on a topic draws only that topic's questions
{
  const pool = [...mk(8), ...mk(8, 'vsphere/technology/memory', 'works', 'm')]
  const r = drawRound(pool, { topic: 'vsphere/technology/memory' }, { random })
  assert.equal(r.questions.length, 8); assert.ok(r.questions.every((q) => q.topic === 'vsphere/technology/memory'))
}
// a crossing draws from its topic and lens; one that holds 2 questions offers no round of its own and links to its topic's round
{
  const pool = [...mk(8, 'vsphere/technology/cpu', 'works'), ...mk(2, 'vsphere/technology/cpu', 'measured', 'x'), ...mk(4, 'vsphere/technology/cpu', 'fails', 'f')]
  const works = drawRound(pool, { ...CPU, lens: 'works' }, { random })
  assert.equal(works.questions.length, 8); assert.ok(works.questions.every((q) => q.lens === 'works'))
  assert.ok(offersRound(pool, { ...CPU, lens: 'fails' })); assert.ok(!offersRound(pool, { ...CPU, lens: 'measured' }))
  assert.deepEqual(drawRound(pool, { ...CPU, lens: 'measured' }, { random }), { offer: { topic: 'vsphere/technology/cpu' } })
  assert.equal(drawRound(pool, CPU, { random }).questions.length, 10)
}
assert.equal(roundKey({ topic: 'a', lens: 'works' }), 'a+works'); assert.equal(roundKey({ topic: 'a' }), 'a'); assert.equal(roundKey(), 'all')
// fixture questions land in their topics by main_knowledge; a question with none is left out of the quiz
assert.equal(place('vsphere/technology/cpu/concepts/a').topic, 'vsphere/technology/cpu')
assert.equal(place('vsphere/technology/memory/metrics/b').topic, 'vsphere/technology/memory')
assert.equal(place(undefined), null); assert.equal(place(''), null)
// T-PRACTICE-005a: with 30 stored rounds a score's percentile is right; with 19 it says too few.
{
  const counts = { 3: 10, 5: 10, 8: 10 }
  assert.equal(percentileOf(counts, 5), 33); assert.equal(percentileOf(counts, 8), 67); assert.equal(percentileOf(counts, 3), 0)
  assert.equal(percentileOf({ 3: 9, 5: 10 }, 5), null)
  assert.match(percentileLine(null), /Too few/); assert.match(percentileLine(33), /33%/)
}
console.log('test-round: ok')
