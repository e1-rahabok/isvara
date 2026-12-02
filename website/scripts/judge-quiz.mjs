// Judges the quiz questions against their knowledge files and writes book/quiz-checks.json (R-PRACTICE-003, R-PRACTICE-012). Needs AI_GATEWAY_API_KEY; a paid step of a few cents per
// question (CONSTRAINT-1). Runs only the questions with no verdict, a changed cited file or a changed text, unless --all is given. Run from website/: node scripts/judge-quiz.mjs [--all]
import { writeFileSync } from 'node:fs'
import { buildPool, readChecks, knowledgeFiles, CHECKS_FILE } from '../site-logic/practice/quizPool.mjs'
import { runJudge, makeJudgeModel } from '../site-logic/practice/quizData.mjs'

const pool = buildPool(), files = knowledgeFiles()
const save = (c) => writeFileSync(CHECKS_FILE, JSON.stringify(c, null, 2) + '\n') // saved after each verdict, so an interrupted run loses nothing
const { checks, calls } = await runJudge(pool, files, readChecks(), makeJudgeModel(), {
  all: process.argv.includes('--all'),
  onVerdict: (q, c) => { console.log(`${c[q.id].judge.padEnd(6)} ${q.id}${c[q.id].note ? `  ${c[q.id].note}` : ''}`); save(c) },
})
save(checks)
console.log(`judged ${calls} of ${pool.length} questions; wrote ${CHECKS_FILE}: ${Object.values(checks).filter((c) => c.judge === 'reject').length} rejected`)
