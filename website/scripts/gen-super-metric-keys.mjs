// Writes site-logic/calculators/super-metric-keys.json: the VCF Operations metric keys that Agent E2's knowledge files name
// (R-TOOL-004), each with the files that name it. Property keys (summary|...) are strings, which a super metric cannot
// compute, so they are left out. `--check` fails when the file differs from the export (npm run check:super-metric-keys).
import { readFileSync, writeFileSync } from 'node:fs'
import { readExport, field } from './lib/export-reader.mjs'

const OUT = 'site-logic/calculators/super-metric-keys.json'

export function metricKeys(exp) {
  const found = new Map()
  for (const r of exp.records) {
    for (const sec of field(r, 'sections')) {
      for (const m of sec.text.matchAll(/`([a-z]+(?:\|[A-Za-z0-9_]+)+)`/g)) {
        const key = m[1]
        if (key.startsWith('summary|')) continue
        const id = field(r, 'id')
        if (!found.has(key)) found.set(key, new Set())
        found.get(key).add(id)
      }
    }
  }
  const titles = {}
  for (const r of exp.records) {
    const id = field(r, 'id')
    if ([...found.values()].some((ids) => ids.has(id))) titles[id] = field(r, 'title')
  }
  return {
    commit: field(exp.manifest, 'commit'),
    titles,
    keys: [...found].sort(([a], [b]) => a.localeCompare(b)).map(([key, ids]) => ({ key, files: [...ids].sort() })),
  }
}

if (process.argv[1] && process.argv[1].endsWith('gen-super-metric-keys.mjs')) {
  const text = JSON.stringify(metricKeys(readExport()), null, 1) + '\n'
  if (process.argv.includes('--check')) {
    let have = ''
    try { have = readFileSync(OUT, 'utf8') } catch { /* missing */ }
    if (have !== text) { console.error(`${OUT} differs from the export: run node scripts/gen-super-metric-keys.mjs`); process.exit(1) }
    console.log(`${OUT} matches the export`)
  } else { writeFileSync(OUT, text); console.log(`wrote ${OUT}`) }
}
