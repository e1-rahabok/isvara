// The round drawer (T-PRACTICE-002a): npm run test:round
import assert from 'node:assert/strict'
import { drawRound, roundKey, ROUND, percentileOf, percentileLine } from '../site-logic/practice/round.mjs'

const mk = (n, topics = ['cpu']) => Array.from({ length: n }, (_, i) => ({ id: `q${i}`, topics }))
const ids = (r) => r.questions.map((q) => q.id)
let seed = 7
const random = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)

assert.equal(ROUND, 10)
// a pool of 20: two rounds hold 20 different questions
{
  const pool = mk(20), seen = {}
  const a = ids(drawRound(pool, ['cpu'], { seen, random })); a.forEach((i) => (seen[i] = 1))
  const b = ids(drawRound(pool, ['cpu'], { seen, random }))
  assert.equal(a.length, 10); assert.equal(new Set([...a, ...b]).size, 20)
}
// a pool of 12: the second round holds the 2 the first left out and 8 repeats
{
  const pool = mk(12), seen = {}
  const a = ids(drawRound(pool, ['cpu'], { seen, random })); a.forEach((i) => (seen[i] = 1))
  const left = pool.map((q) => q.id).filter((i) => !a.includes(i))
  const b = ids(drawRound(pool, ['cpu'], { seen, random }))
  assert.equal(left.length, 2); assert.ok(left.every((i) => b.includes(i))); assert.equal(b.filter((i) => a.includes(i)).length, 8)
}
// a pool of 7 gives all 7; a pool of 3 gives 3
assert.equal(drawRound(mk(7), ['cpu'], { random }).questions.length, 7)
assert.equal(drawRound(mk(3), ['cpu'], { random }).questions.length, 3)
// no topic: the whole pool
assert.equal(drawRound(mk(25, []), [], { random }).questions.length, 10)
// a crossing whose topics share 2 questions offers its topics' rounds
{
  const pool = [...mk(8, ['cpu']), ...mk(8, ['memory']).map((q) => ({ ...q, id: 'm' + q.id })), { id: 'x1', topics: ['cpu', 'memory'] }, { id: 'x2', topics: ['cpu', 'memory'] }]
  assert.deepEqual(drawRound(pool, ['cpu', 'memory'], { random }), { offer: ['cpu', 'memory'] })
  assert.equal(drawRound(pool, ['cpu'], { random }).questions.length, 10)
}
assert.equal(roundKey(['b', 'a']), roundKey(['a', 'b']))
// T-PRACTICE-005a: with 30 stored rounds a score's percentile is right; with 19 it says too few.
{
  const counts = { 3: 10, 5: 10, 8: 10 }
  assert.equal(percentileOf(counts, 5), 33); assert.equal(percentileOf(counts, 8), 67); assert.equal(percentileOf(counts, 3), 0)
  assert.equal(percentileOf({ 3: 9, 5: 10 }, 5), null)
  assert.match(percentileLine(null), /Too few/); assert.match(percentileLine(33), /33%/)
}
console.log('test-round: ok')
