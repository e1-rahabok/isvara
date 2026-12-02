// The judge battery (T-PRACTICE-003b): npm run test:judge. Needs the gateway key, so it is not run without one (the test plan's rule for tests that need the gateway key); it spends a few cents.
// Three fixtures made from a real question and its real knowledge files: the original passes; one whose marked options contradict the files is rejected; one whose reasoning states
// what the files do not say is rejected. The real pool's verdicts must cover every pool question.
import assert from 'node:assert/strict'
import { buildPool, readChecks, knowledgeFiles } from '../site-logic/practice/quizPool.mjs'
import { judgeQuestion, makeJudgeModel, checkFingerprints } from '../site-logic/practice/quizData.mjs'

if (!process.env.AI_GATEWAY_API_KEY) { console.log('test-judge: not run, no AI_GATEWAY_API_KEY'); process.exit(0) }
const pool = buildPool(), files = knowledgeFiles(), model = makeJudgeModel()
const checks0 = readChecks()
// a question the pool's own verdicts passed, so the original is a fair 'passes' fixture
const q = pool.find((x) => checks0[x.id]?.judge === 'pass')
const given = q.knowledge.map((k) => ({ id: k.id, text: files.get(k.id).text }))
const first = q.answers[0], wrongLetter = q.options.find((o) => !q.answers.includes(o.letter)).letter

const wrongKey = q.text.replace(/## Answers\n[^\n]*/, `## Answers\n${[wrongLetter, ...q.answers.slice(1)].join(', ')}`)
const unsupported = q.text.replace(new RegExp(`(- ${first} is correct: [^\\n]*)`), '$1 A reading above 5% always means the host needs another CPU socket.')
assert.notEqual(wrongKey, q.text); assert.notEqual(unsupported, q.text)

// a question that asks for a computed value, on the same files (R-PRACTICE-012): the arithmetic is the question
const calc = `# CPU Ready as a percent
## Prompt
- A VM has 2 vCPUs. In a 20-second chart interval its CPU Ready summation is 2,000 ms.

What is the VM's CPU Ready percentage per vCPU?

- A. 1%
- B. 5%
- C. 10%
- D. 20%

## Answers
B

## Explanation
- A is wrong: 2,000 ms over 20,000 ms across 2 vCPUs is not 1%.
- B is correct: 2,000 / (20,000 x 2) = 5%.
- C is wrong: that is 2,000 / 20,000 without dividing by the vCPUs.
- D is wrong: that is not a ratio of the figures given.
`
// a question that only compares two figures it gives (R-PRACTICE-012): no value to work out, so it passes on the same files
const compare = `# CPU Ready against Run
## Prompt
- VM A shows CPU Ready of 1% and VM B shows CPU Ready of 9%. Both show the same CPU Run of 80%.

Which statements are correct?

- A. VM B waited for a physical CPU longer than VM A in the same interval.
- B. VM A waited for a physical CPU longer than VM B in the same interval.
- C. Ready counts time a vCPU was ready to run but had no physical CPU.

## Answers
A, C

## Explanation
- A is correct: 9% is higher than 1%, so VM B spent more of the interval waiting.
- B is wrong: 1% is lower than 9%, so VM A waited less.
- C is correct: Ready is the time a vCPU was ready but not scheduled on a physical CPU.
`
const a = await judgeQuestion({ text: q.text, files: given }, model)
const b = await judgeQuestion({ text: wrongKey, files: given }, model)
const c = await judgeQuestion({ text: unsupported, files: given }, model)
const d = await judgeQuestion({ text: calc, files: given }, model)
const readyId = 'vsphere/technology/cpu/metrics/virtual-motherboard/ready'
const e = await judgeQuestion({ text: compare, files: [{ id: readyId, text: files.get(readyId).text }] }, model)
console.log(`computed value ${d.judge} (${d.note}); original ${a.judge}; wrong key ${b.judge} (${b.note}); unsupported reasoning ${c.judge} (${c.note})`)
assert.equal(a.judge, 'pass', a.note); assert.equal(b.judge, 'reject'); assert.equal(c.judge, 'reject'); assert.equal(d.judge, 'reject'); assert.equal(e.judge, 'pass', e.note); assert.equal(d.class.no_calculation, false)
assert.deepEqual(a.class, { no_calculation: true, tests_mechanism: true })

// the real pool: every question has a verdict and a class (R-PRACTICE-012) for the files it now cites
assert.ok(Object.values(readChecks()).every((v) => v.class && typeof v.class.no_calculation === 'boolean'))
const known = new Map([...files].map(([id, f]) => [id, f.fingerprint]))
assert.deepEqual(checkFingerprints(pool, known, readChecks()).problems, [])
console.log('test-judge: ok')
