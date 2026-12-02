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

// a question whose answer needs a figure the question never states, worked out from other figures (R-PRACTICE-012). The files it cites carry the formula, so only the arithmetic fails.
const formulaId = 'fixture/ready-formula'
const formulaText = `# VM CPU Ready as a percent
## Meaning
- A vCPU is ready when it can run but has no physical core. The chart reports it as a summation in milliseconds over the chart interval.
- Ready percent = summation in milliseconds / (interval in milliseconds x number of vCPUs) x 100.
- A VM is at risk of contention when its Ready percent is above 5%.
`
const calc = `# CPU Ready against the 5% line
## Prompt
- A VM has 4 vCPUs. In a 20-second chart interval its CPU Ready summation is 6,000 ms.

Which statement is correct?

- A. The VM is above the 5% line, so it is at risk of contention.
- B. The VM is below the 5% line, so it is not at risk of contention.
- C. Ready percent cannot be compared with the 5% line for a VM with more than one vCPU.

## Answers
A

## Explanation
- A is correct: 6,000 / (20,000 x 4) x 100 = 7.5%, which is above 5%.
- B is wrong: 7.5% is above the line, not below it.
- C is wrong: the formula divides by the number of vCPUs, so the comparison works.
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
const d = await judgeQuestion({ text: calc, files: [{ id: formulaId, text: formulaText }] }, model)
const readyId = 'vsphere/technology/cpu/metrics/virtual-motherboard/ready'
const e = await judgeQuestion({ text: compare, files: [{ id: readyId, text: files.get(readyId).text }] }, model)
console.log(`computed value ${d.judge} (${d.note}); original ${a.judge}; wrong key ${b.judge} (${b.note}); unsupported reasoning ${c.judge} (${c.note})`)
assert.equal(a.judge, 'pass', a.note); assert.equal(b.judge, 'reject'); assert.equal(c.judge, 'reject'); assert.equal(d.judge, 'reject'); assert.equal(e.judge, 'pass', e.note); assert.equal(d.class.no_calculation, false); assert.deepEqual([d.flags.marked_right, d.flags.others_wrong, d.flags.reasoning_supported], [true, true, true]) // only the arithmetic fails
assert.deepEqual(a.class, { no_calculation: true, tests_mechanism: true })

// the real pool: every question has a verdict and a class (R-PRACTICE-012) for the files it now cites
assert.ok(Object.values(readChecks()).every((v) => v.class && typeof v.class.no_calculation === 'boolean'))
const known = new Map([...files].map(([id, f]) => [id, f.fingerprint]))
assert.deepEqual(checkFingerprints(pool, known, readChecks()).problems, [])
console.log('test-judge: ok')
