// T-DEPLOY-005n (R-DEPLOY-005): the two workbooks have one copy, in the store. No .xlsx file is committed under build/website/ except
// the technical note's own spreadsheet that the export supplies (book/notes), and no script or route names site-logic/calculators/workbooks.
// Run: node ../../qa/check-workbooks-in-store.mjs   (from build/website/)
import { execFileSync } from 'node:child_process'

const git = (...args) => { try { return execFileSync('git', args, { encoding: 'utf8' }) } catch { return '' } }
let bad = 0

// 1. Every committed workbook under build/website/. The note's spreadsheet is the export's file (R-CONTENT-025), not a copy of either workbook.
const EXPORT_OWNED = new Set(['build/website/book/notes/Capacity Planning Stage.xlsx'])
const workbooks = git('ls-files', '--full-name', '--', '..').split('\n').filter((f) => /\.xlsx$/i.test(f) && f.startsWith('build/website/') && !EXPORT_OWNED.has(f))
for (const f of workbooks) { bad++; console.error(`FAIL 005n: a workbook is committed: ${f}`) }

// 2. No script, route or other committed file names the old folder (this check is the only place that may).
const hits = git('grep', '-n', '-I', 'site-logic/calculators/workbooks', '--', '.', '../../qa', ':!../../qa/check-workbooks-in-store.mjs').trim()
if (hits) { bad++; console.error(`FAIL 005n: the old workbook folder is named:\n${hits}`) }

if (bad) process.exit(1)
console.log('check:workbooks-in-store: no workbook is committed under build/website/ and nothing names site-logic/calculators/workbooks')
