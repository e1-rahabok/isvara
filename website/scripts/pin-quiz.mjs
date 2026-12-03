// Records the fingerprints of the knowledge files each pool question cites, in book/quiz-data.json (R-PRACTICE-003). The hand-edited left-out list, book/quiz-left-out.json, is not touched.
// Run after reading the questions again for a new export: npm run pin:quiz
import { writeFileSync } from 'node:fs'
import { readExport } from './lib/export-reader.mjs'
import { buildPool, knowledgeFingerprints, DATA_FILE } from '../site-logic/practice/quizPool.mjs'

const ex = readExport(), pool = buildPool(ex), known = knowledgeFingerprints(ex)
const fingerprints = Object.fromEntries(pool.map((q) => [q.id, Object.fromEntries(q.knowledge.map((k) => [k.id, known.get(k.id)]))]))
writeFileSync(DATA_FILE, JSON.stringify({ fingerprints }, null, 2) + '\n')
console.log(`recorded the fingerprints of ${pool.length} questions in ${DATA_FILE}`)
