// Writes site-logic/calculators/dashboard-files.json: the files of Agent E2's dashboard knowledge that the Dashboard
// Blueprint shows (R-TOOL-005), cut from the export. The tool holds no dashboard text of its own.
// `--check` fails when the file differs from the export (npm run check:dashboard-files).
import { readFileSync, writeFileSync } from 'node:fs'
import { readExport, field } from './lib/export-reader.mjs'

const OUT = 'site-logic/calculators/dashboard-files.json'
export const FILES = [
  'sp5-framework/outputs/it-leaders-dashboards',
  'vcf-operations/dashboards/capacity-summary-dashboard',
  'vcf-operations/dashboards/business-applications',
  'sp5-framework/outputs/noc-live-screen',
  'sp5-framework/outputs/daily-health-check-dashboards',
  'sp5-framework/outputs/performance-dashboards',
  'vcf-operations/dashboards/vm-performance-dashboard',
  'sp5-framework/outputs/capacity-dashboards',
  'sp5-framework/outputs/inventory-and-configuration-dashboards',
  'vcf-operations/dashboards/configuration-dashboards',
  'sp5-framework/outputs/dashboard-design',
  'sp5-framework/outputs/dashboard-colour',
]

export function dashboardFiles(exp) {
  const byId = new Map(exp.records.map((r) => [field(r, 'id'), r]))
  const files = {}
  for (const id of FILES) {
    const r = byId.get(id)
    if (!r) throw new Error(`the export has no file ${id}`)
    files[id] = { title: field(r, 'title'), sections: field(r, 'sections').filter((s) => s.heading !== 'Intro' || s.text.replace(/^#.*\n?/, '').trim()).map((s) => ({ heading: s.heading, text: s.text })) }
  }
  return { commit: field(exp.manifest, 'commit'), known: exp.records.map((r) => field(r, 'id')).sort(), files }
}

if (process.argv[1] && process.argv[1].endsWith('gen-dashboard-files.mjs')) {
  const text = JSON.stringify(dashboardFiles(readExport()), null, 1) + '\n'
  if (process.argv.includes('--check')) {
    let have = ''
    try { have = readFileSync(OUT, 'utf8') } catch { /* missing */ }
    if (have !== text) { console.error(`${OUT} differs from the export: run node scripts/gen-dashboard-files.mjs`); process.exit(1) }
    console.log(`${OUT} matches the export`)
  } else { writeFileSync(OUT, text); console.log(`wrote ${OUT}`) }
}
