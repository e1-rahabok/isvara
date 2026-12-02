// The judge battery (T-PRACTICE-003b): npm run test:judge. Needs the gateway key, so it is not run without one (the test plan's rule for tests that need the gateway key); it spends a few cents.
// Three fixtures made from a real question and its real knowledge files: the original passes; one whose marked options contradict the files is rejected; one whose reasoning states
// what the files do not say is rejected. The real pool's verdicts must cover every pool question.
import assert from 'node:assert/strict'
import { buildPool, readChecks, knowledgeFiles } from '../site-logic/practice/quizPool.mjs'
import { judgeQuestion, makeJudgeModel, checkFingerprints } from '../site-logic/practice/quizData.mjs'

if (!process.env.AI_GATEWAY_API_KEY) { console.log('test-judge: not run, no AI_GATEWAY_API_KEY'); process.exit(0) }
const pool = buildPool(), files = knowledgeFiles(), model = makeJudgeModel()
const q = pool.find((x) => x.id === 'L4-002-hyperthreading-vm-vs-esxi') ?? pool[0]
const given = q.knowledge.map((k) => ({ id: k.id, text: files.get(k.id).text }))
const first = q.answers[0], wrongLetter = q.options.find((o) => !q.answers.includes(o.letter)).letter

const wrongKey = q.text.replace(/## Answers\n[^\n]*/, `## Answers\n${[wrongLetter, ...q.answers.slice(1)].join(', ')}`)
const unsupported = q.text.replace(new RegExp(`(- ${first} is correct: [^\\n]*)`), '$1 A reading above 5% always means the host needs another CPU socket.')
assert.notEqual(wrongKey, q.text); assert.notEqual(unsupported, q.text)

const a = await judgeQuestion({ text: q.text, files: given }, model)
const b = await judgeQuestion({ text: wrongKey, files: given }, model)
const c = await judgeQuestion({ text: unsupported, files: given }, model)
console.log(`original ${a.judge}; wrong key ${b.judge} (${b.note}); unsupported reasoning ${c.judge} (${c.note})`)
assert.equal(a.judge, 'pass', a.note); assert.equal(b.judge, 'reject'); assert.equal(c.judge, 'reject')

// the real pool: every question has a verdict for the files it now cites
const known = new Map([...files].map(([id, f]) => [id, f.fingerprint]))
assert.deepEqual(checkFingerprints(pool, known, readChecks()).problems, [])
console.log('test-judge: ok')
