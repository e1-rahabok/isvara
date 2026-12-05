// T-TOOL-004a (R-TOOL-004): every key and preset in the super metric builder's list is found in a file of the export.
// Run: npm run test:super-metric
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const ts = req('typescript')
import { readExport } from '../build/website/scripts/lib/export-reader.mjs'
import { req } from './lib/website-modules.mjs'

const ROOT = process.cwd()
const OUT = path.join(ROOT, '.tmp', 'test-super-metric')
const source = fs.readFileSync(path.join(ROOT, 'site-logic/calculators/superMetric.ts'), 'utf8')
let js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
js = js.replace(/import keyFile from '\.\/super-metric-keys\.json';?/, `const keyFile = JSON.parse(${JSON.stringify(fs.readFileSync(path.join(ROOT, 'site-logic/calculators/super-metric-keys.json'), 'utf8'))});`)
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'superMetric.mjs'), js)
const S = await import(pathToFileURL(path.join(OUT, 'superMetric.mjs')).href)
const exp = readExport()
const text = new Map(exp.records.map((r) => [r.id, r.sections.map((s) => s.text).join('\n')]))

let failed = 0
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' ' + detail}`); if (!ok) failed++ }

check('the list holds keys', S.METRICS.length >= 10, String(S.METRICS.length))
const missing = S.METRICS.filter((m) => !m.files.length || !m.files.every((f) => text.get(f)?.includes('`' + m.key + '`'))).map((m) => m.key)
check('every key is named in the file it cites', missing.length === 0, missing.join(', '))
const bad = S.PRESETS.filter((p) => !S.METRICS.some((m) => m.key === p.key)).map((p) => p.name)
check('every preset uses a key of the list', bad.length === 0, bad.join(', '))
check('no property key (a string) is offered', S.METRICS.every((m) => !m.key.startsWith('summary|')))
check('a key no file names can still be typed', S.resolveMetric(S.CUSTOM, 'cpu|costop_summation').key === 'cpu|costop_summation')
check('the old book keys that no file names are gone from the list', !S.METRICS.some((m) => m.key === 'cpu|readyPct'))
check('the average is no longer taught as the KPI breadth', !/cluster KPI scores the average/.test(source))
check('no pattern uses a key that no file names (the percentage pattern is gone)', !S.PATTERNS.some((p) => p.id === 'pct') && !source.includes('running_vms'))
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1) }
console.log('super metric: all checks passed')
