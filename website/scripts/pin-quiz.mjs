// Records the fingerprints of the knowledge files each pool question cites, in book/quiz-data.json (R-PRACTICE-003). The left-out list is kept as it is.
// Run after reading the questions again for a new export: npm run pin:quiz
import { writeFileSync } from 'node:fs'
import { readExport } from './lib/export-reader.mjs'
import { buildPool, readData, knowledgeFingerprints, DATA_FILE } from '../site-logic/practice/quizPool.mjs'

const ex = readExport(), pool = buildPool(ex), known = knowledgeFingerprints(ex), data = readData()
const fingerprints = Object.fromEntries(pool.map((q) => [q.id, Object.fromEntries(q.knowledge.map((k) => [k.id, known.get(k.id)]))]))
writeFileSync(DATA_FILE, JSON.stringify({ left_out: data.left_out ?? [], fingerprints }, null, 2) + '\n')
console.log(`recorded the fingerprints of ${pool.length} questions in ${DATA_FILE}; ${(data.left_out ?? []).length} left out`)
