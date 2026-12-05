// Writes site-logic/calculators/catalog-numbers.json: the rows of Agent E2's capacity catalog that the tools use
// (R-TOOL-002). The tools hold no number of their own; they read this file, which is cut from the export at the pinned
// commit. `--check` fails when the file differs from the export (npm run check:tool-numbers).
import { readFileSync, writeFileSync } from 'node:fs'
import { readExport, field } from './lib/export-reader.mjs'

const OUT = 'site-logic/calculators/catalog-numbers.json'

export function toolNumbers(exp) {
  const rules = field(exp.catalog['thresholds-capacity'], 'sections').rules
  const rows = {}
  for (const r of rules) {
    if (!r.id.startsWith('planning-')) continue
    rows[r.id] = { value: r.value, unit: r.unit ?? '', kb: r.kb ?? '' }
  }
  return { commit: field(exp.manifest, 'commit'), file: 'catalog/thresholds-capacity.yaml, section rules', rows }
}

if (process.argv[1] && process.argv[1].endsWith('gen-tool-numbers.mjs')) {
  const text = JSON.stringify(toolNumbers(readExport()), null, 1) + '\n'
  if (process.argv.includes('--check')) {
    let have = ''
    try { have = readFileSync(OUT, 'utf8') } catch { /* missing */ }
    if (have !== text) { console.error(`${OUT} differs from the export: run node scripts/gen-tool-numbers.mjs`); process.exit(1) }
    console.log(`${OUT} matches the export`)
  } else { writeFileSync(OUT, text); console.log(`wrote ${OUT}`) }
}
