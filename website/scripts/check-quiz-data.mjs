// The quiz data check (T-PRACTICE-002c, 003a, 004c, 009a, 009b): the pool against the export and the judge verdicts, and the printed counts. Fails on a changed or missing file,
// a question never judged, or a pool question that differs from the export; it does not fail on a small topic. Run from website/: npm run check:quiz
import { readExport } from './lib/export-reader.mjs'
import { buildPool, readChecks, exportedQuestions, knowledgeFiles } from '../site-logic/practice/quizPool.mjs'
import { checkAgainstExport, checkFingerprints, publishable, counts, leftOut } from '../site-logic/practice/quizData.mjs'
import { topicName, LENSES } from '../site-logic/practice/topics.mjs'

const ex = readExport(), pool = buildPool(ex), checks = readChecks(), exported = exportedQuestions(ex)
const files = knowledgeFiles(ex), known = new Map([...files].map(([id, f]) => [id, f.fingerprint]))
const problems = [
  ...checkAgainstExport(pool, new Map(exported.map((e) => [e.id, e]))),
  ...checkFingerprints(pool, known, checks).problems,
]
const rejected = checkFingerprints(pool, known, checks).rejected
const published = publishable(pool, checks), c = counts(published)

console.log(`pool: ${pool.length} questions; judge rejected ${rejected.length}; published ${published.length}`)
const out = leftOut(exported, pool.map((q) => q.id))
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
