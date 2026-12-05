// The quiz data check (T-PRACTICE-002c, 003a, 004c, 009a, 009b): the pool against the export and the fingerprints in book/quiz-data.json, the left-out list, and the printed counts. Fails on a changed or missing file,
// a question with no fingerprints recorded, or a pool question that differs from the export; it does not fail on a small topic. Run from build/website/: npm run check:quiz
import { readFileSync } from 'node:fs'
import { readExport } from './lib/export-reader.mjs'
import { buildPool, readData, exportedQuestions, knowledgeFingerprints, LEFT_OUT_FILE } from '../site-logic/practice/quizPool.mjs'
import { checkAgainstExport, checkFingerprints, publishable, counts, leftOut, leftOutList } from '../site-logic/practice/quizData.mjs'
import { topicName, LENSES } from '../site-logic/practice/topics.mjs'

const ex = readExport(), pool = buildPool(ex), data = readData(), exported = exportedQuestions(ex)
const known = knowledgeFingerprints(ex)
const problems = [
  ...checkAgainstExport(pool, new Map(exported.map((e) => [e.id, e]))),
  ...checkFingerprints(pool, known, data).problems,
]
const published = publishable(pool), c = counts(published)

console.log(`pool: ${pool.length} questions, all published (${published.length})`)
const out = leftOut(exported, pool.map((q) => q.id))
// T-PRACTICE-012b: the generated list in the repository is what the free rules give now; it is compared, never read as input
const generated = leftOutList(exported, pool.map((q) => q.id))
let kept = null
try { kept = JSON.parse(readFileSync(LEFT_OUT_FILE, 'utf8')).left_out } catch { /* an absent list is a stale one */ }
if (JSON.stringify(kept) !== JSON.stringify(generated)) problems.push(`${LEFT_OUT_FILE} is not what the free rules give; run npm run pin:quiz`)
console.log(`left out of the export's ${exported.length}: not short ${out.notShort}, cite no file ${out.citesNoFile}, attachment ${out.attachment}`)
console.log('\nquestions per topic (a round needs 3):')
for (const [t, n] of Object.entries(c.topics).sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(3)}  ${t}  (${topicName(t)})${n < 3 ? '  no round' : ''}`)
console.log('\nquestions per lens:')
for (const l of LENSES) console.log(`  ${String(c.lenses[l.id]).padStart(3)}  ${l.label}`)
console.log(`  ${String(c.lenses.none).padStart(3)}  no lens`)
console.log('\ntopic and lens cells:')
for (const [k, n] of Object.entries(c.cells).sort()) console.log(`  ${String(n).padStart(3)}  ${k}${n < 3 ? '  no round of its own' : ''}`)
if (c.unnamed.length) console.log(`\ntopics the name table lacks (the author names them): ${c.unnamed.join(', ')}`)
if (problems.length) { console.error(`\n${problems.length} problem(s):\n  ${problems.join('\n  ')}`); process.exit(1) }
console.log('\nquiz data check: ok')
