// Records the fingerprints of the knowledge files each pool question cites, in book/quiz-data.json (R-PRACTICE-003). Also writes the generated left-out list, book/quiz-left-out.json (R-PRACTICE-012): output only, never read back.
// Run after reading the questions again for a new export: npm run pin:quiz
import { writeFileSync } from 'node:fs'
import { readExport } from './lib/export-reader.mjs'
import { buildPool, exportedQuestions, knowledgeFingerprints, DATA_FILE, LEFT_OUT_FILE } from '../site-logic/practice/quizPool.mjs'
import { leftOutList } from '../site-logic/practice/quizData.mjs'

const ex = readExport(), pool = buildPool(ex), known = knowledgeFingerprints(ex)
const fingerprints = Object.fromEntries(pool.map((q) => [q.id, Object.fromEntries(q.knowledge.map((k) => [k.id, known.get(k.id)]))]))
writeFileSync(DATA_FILE, JSON.stringify({ fingerprints }, null, 2) + '\n')
const left = leftOutList(exportedQuestions(ex), pool.map((q) => q.id))
writeFileSync(LEFT_OUT_FILE, JSON.stringify({ left_out: left }, null, 2) + '\n')
console.log(`recorded the fingerprints of ${pool.length} questions in ${DATA_FILE}; wrote ${left.length} left-out questions to ${LEFT_OUT_FILE}`)
