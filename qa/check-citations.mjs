// T-CONTENT-024a (R-CONTENT-024): every citation of the code to a knowledge file resolves to a file of the export.
//   node ../../qa/check-citations.mjs
// The /read/ citations are checked by check-read-links.mjs (npm run check-links). Here: /knowledge/<id>. A fixture citation to neither fails.
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { extname, join } from 'node:path'
import { field, readExport } from '../build/website/scripts/lib/export-reader.mjs'
import { knowledgeCitations } from '../build/website/site-logic/book-reading/knowledgeFile.mjs'

export function problemsOf(files, ids) {
  const out = []
  for (const [file, text] of files) for (const c of knowledgeCitations(text)) if (!ids.has(c.id)) out.push(`${file}:${c.line}: /knowledge/${c.id} is no file of the export`)
  return out
}

const fails = []
{
  const ids = new Set(['guest-os/guest-os-alerts'])
  const ok = problemsOf([['a.ts', 'see /knowledge/guest-os/guest-os-alerts here']], ids)
  const bad = problemsOf([['b.ts', 'see /knowledge/no/such-file here']], ids)
  if (ok.length) fails.push(`fixture: a citation to a file of the export fails: ${ok}`)
  if (bad.length !== 1 || !bad[0].includes('no/such-file')) fails.push(`fixture: a citation to no file passes or is not named: ${bad}`)
}
const ids = new Set(readExport().records.map((r) => field(r, 'id')))
const files = []
const walk = (dir) => {
  for (const f of readdirSync(dir)) {
    if (['node_modules', '.next', '.tmp-page-text'].includes(f)) continue
    const p = join(dir, f)
    if (statSync(p).isDirectory()) walk(p)
    else if (['.ts', '.tsx', '.mjs', '.json'].includes(extname(p)) && !p.includes('check-citations') && !p.includes('knowledgeFile')) files.push([p, readFileSync(p, 'utf8')])
  }
}
for (const d of ['app', 'user-interface', 'site-logic']) walk(d)
fails.push(...problemsOf(files, ids))
if (fails.length) { console.error(fails.join('\n')); process.exit(1) }
console.log(`check:citations: ${files.length} files, every /knowledge/ citation is a file of the export`)
