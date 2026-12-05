// The mastery map's numbers (T-PRACTICE-004a data, 004b cell rules): npm run test:mastery
import assert from 'node:assert/strict'
import { summarise } from '../build/website/site-logic/practice/mastery.mjs'

const cpu = 'vsphere/technology/cpu'
const q = (id, lens, topic = cpu) => ({ id, topic, lens })
const pool = [...Array.from({ length: 5 }, (_, i) => q(`w${i}`, 'works')), ...Array.from({ length: 5 }, (_, i) => q(`m${i}`, 'measured')), q('n0', null), q('mem0', 'works', 'vsphere/technology/memory')]
// 5 how-it-works answered right, 5 how-it-is-measured answered wrong: both cells filled, the weak lens named
const results = {}
for (let i = 0; i < 5; i++) { results[`w${i}`] = true; results[`m${i}`] = false }
const s = summarise(pool, results)
const row = s.rows.find((r) => r.topic === cpu)
assert.deepEqual(row.cells.works, { questions: 5, answered: 5, right: 5 })
assert.deepEqual(row.cells.measured, { questions: 5, answered: 5, right: 0 })
assert.equal(row.cells.fails.answered, 0)
assert.equal(s.sentence, 'Strong in how CPU works, weak in how CPU is measured.')
// a question with no lens counts in its topic's total and colours no lens cell
{
  const r = summarise(pool, { n0: true }).rows.find((x) => x.topic === cpu)
  assert.equal(r.questions, 11); assert.equal(r.answered, 1); assert.equal(r.right, 1)
  assert.ok(Object.values(r.cells).every((c) => c.answered === 0))
}
// nothing answered: no sentence; one lens answered: no weak lens named
assert.equal(summarise(pool, {}).sentence, '')
assert.equal(summarise(pool, { w0: true }).sentence, 'Strongest so far: CPU.')
// the strongest topic is the one with the best share right
assert.match(summarise(pool, { mem0: true, w0: false }).sentence, /Memory/)
console.log('test-mastery: ok')
