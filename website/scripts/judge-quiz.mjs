// Judges the quiz questions against their knowledge files and writes book/quiz-checks.json (R-PRACTICE-003). Needs AI_GATEWAY_API_KEY; a paid step of a few cents per question
// (CONSTRAINT-1). Runs only the questions with no verdict or a changed file, unless --all is given. Run from website/: node scripts/judge-quiz.mjs [--all]
import { writeFileSync } from 'node:fs'
import { buildPool, readChecks, knowledgeFiles, CHECKS_FILE } from '../site-logic/practice/quizPool.mjs'
import { judgeQuestion, makeJudgeModel } from '../site-logic/practice/quizData.mjs'

const all = process.argv.includes('--all')
const pool = buildPool(), files = knowledgeFiles(), checks = readChecks(), model = makeJudgeModel()
const stale = (q) => !checks[q.id] || q.knowledge.some((k) => checks[q.id].fingerprints?.[k.id] !== files.get(k.id)?.fingerprint)
const todo = pool.filter((q) => all || stale(q))
console.log(`judging ${todo.length} of ${pool.length} questions`)
// four at a time: each call takes a while, and the file is saved after each, so an interrupted run loses nothing
let next = 0
async function worker() {
  while (next < todo.length) {
    const q = todo[next++]
    const v = await judgeQuestion({ text: q.text, files: q.knowledge.map((k) => ({ id: k.id, text: files.get(k.id)?.text ?? '' })) }, model)
    checks[q.id] = { fingerprints: Object.fromEntries(q.knowledge.map((k) => [k.id, files.get(k.id)?.fingerprint])), judge: v.judge, note: v.note, judged: new Date().toISOString().slice(0, 10) }
    console.log(`${v.judge.padEnd(6)} ${q.id}${v.note ? `  ${v.note}` : ''}`)
    writeFileSync(CHECKS_FILE, JSON.stringify(checks, null, 2) + '\n')
  }
}
await Promise.all(Array.from({ length: 4 }, worker))
for (const id of Object.keys(checks)) if (!pool.some((q) => q.id === id)) delete checks[id]
writeFileSync(CHECKS_FILE, JSON.stringify(checks, null, 2) + '\n')
console.log(`wrote ${CHECKS_FILE}: ${Object.values(checks).filter((c) => c.judge === 'reject').length} rejected`)
