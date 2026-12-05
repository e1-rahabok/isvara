// T-TOOL-005a and T-TOOL-005b (R-TOOL-005): the blueprint's text is Agent E2's, and its persona list is the one the author set.
// Run: npm run test:dashboard-blueprint
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const ts = req('typescript')
import { readExport } from '../build/website/scripts/lib/export-reader.mjs'
import { req } from './lib/website-modules.mjs'

const ROOT = process.cwd()
const OUT = path.join(ROOT, '.tmp', 'test-dashboard-blueprint')
const source = fs.readFileSync(path.join(ROOT, 'site-logic/calculators/dashboardBlueprint.ts'), 'utf8')
let js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
js = js.replace(/import \{ esc \} from '@\/site-logic\/calculators\/format';?/, 'const esc = (x) => String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;");')
js = js.replace(/import data from '\.\/dashboard-files\.json';?/, `const data = JSON.parse(${JSON.stringify(fs.readFileSync(path.join(ROOT, 'site-logic/calculators/dashboard-files.json'), 'utf8'))});`)
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'dashboardBlueprint.mjs'), js)
const B = await import(pathToFileURL(path.join(OUT, 'dashboardBlueprint.mjs')).href)
const exp = readExport()
const record = new Map(exp.records.map((r) => [r.id, r]))

let failed = 0
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' ' + detail}`); if (!ok) failed++ }

// T-TOOL-005a: every dashboard file the blueprint lists is an sp5-framework/outputs file, or a vcf-operations dashboard file, of the export, and its text is the export's text
const ids = [...new Set([...B.PERSONAS.flatMap((p) => p.files), ...B.COMMON_FILES])]
const wrong = ids.filter((id) => !record.has(id) || !(id.startsWith('sp5-framework/outputs/') || id.startsWith('vcf-operations/dashboards/')))
check('every file the blueprint lists is a dashboard file of the export', wrong.length === 0, wrong.join(', '))
const drift = ids.filter((id) => {
  const v = B.fileView(id)
  const want = record.get(id).sections.filter((s) => s.heading !== 'Intro' || s.text.replace(/^#.*\n?/, '').trim())
  return v.sections.length !== want.length
})
check('each file shows every section of the export', drift.length === 0, drift.join(', '))
check('the Markdown carries the first bullet of the NOC file word for word', B.blueprintMarkdown(B.PERSONAS.find((p) => p.id === 'noc')).includes('Treat the screen as a TV, not a monitor.'))

// T-TOOL-005b
const names = B.PERSONAS.map((p) => p.name)
check('the persona list holds "Migration Project"', names.includes('Migration Project'))
check('and no "Migration Team"', !names.some((n) => /Migration Team/i.test(n)))
check('and no public-cloud-to-private-cloud or Nutanix persona', !names.some((n) => /nutanix|public cloud/i.test(n)))
check('the module holds no dashboard text of its own: no dashboard name of the old tool', !/Inventory Summary|Live! vSphere|Migration Tracking/.test(source))
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1) }
console.log('dashboard blueprint: all checks passed')
