// Tests of the TCO calculator's maths and wording (R-TOOL-011 to R-TOOL-014; T-TOOL-011c, 011e, 012a, 012b, 012c, 014a).
// The module is transpiled and run on the catalog's rows. Run from build/website: npm run test:tco
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { req } from './lib/website-modules.mjs'
import { parseWording } from '../build/website/site-logic/wording/parse.mjs'
const ts = req('typescript')

const ROOT = process.cwd()
const OUT = path.join(ROOT, '.tmp', 'test-tco')
fs.mkdirSync(OUT, { recursive: true })
const read = (f) => fs.readFileSync(path.join(ROOT, 'site-logic/calculators', f), 'utf8')
const js = (src) => ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
fs.writeFileSync(path.join(OUT, 'capacityPlanner.mjs'), js(read('capacityPlanner.ts')).replace(/import catalogNumbers from '\.\/catalog-numbers\.json';?/, `const catalogNumbers = ${read('catalog-numbers.json')};`))
fs.writeFileSync(path.join(OUT, 'tcoEstate.mjs'), js(read('tcoEstate.ts')))
fs.writeFileSync(path.join(OUT, 'tcoCalculator.mjs'), js(read('tcoCalculator.ts'))
  .replace(/import examples from '\.\/tco-examples\.json';?/, `const examples = ${read('tco-examples.json')};`)
  .replace("'./capacityPlanner'", "'./capacityPlanner.mjs'").replace("'./tcoEstate'", "'./tcoEstate.mjs'"))
const T = await import(pathToFileURL(path.join(OUT, 'tcoCalculator.mjs')).href)
const source = read('tcoCalculator.ts')
const examples = JSON.parse(read('tco-examples.json'))

let failed = 0
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' ' + detail}`); if (!ok) failed++ }

// ---- the worked example of R-TOOL-014 (T-TOOL-014c): the figures the QA thread works by hand
const ex = T.exampleInput()
const r = T.computeTco(ex)
check('the example has no problem', r.problems.length === 0, String(r.problems))
check('51 VMs for each Silver host', r.classes[1].fit === 51, String(r.classes[1].fit))
check('20 hosts for the load, 3 clusters, 3 spare hosts, 23 hosts', r.loadHosts === 20 && r.clusters === 3 && r.spareHosts === 3 && r.hosts === 23, `${r.loadHosts} ${r.clusters} ${r.spareHosts} ${r.hosts}`)
check('US$165,000 for a host over 5 years', r.hostCost === 165000, String(r.hostCost))
check('the total is US$3,795,000', r.total === 3795000, String(r.total))

// ---- T-TOOL-014a: the saving is a result, with a range around it
check('the saving over 5 years is positive', r.saving > 0, String(r.saving))
check('the range: low below the base case, high above it', r.range.low < r.saving && r.saving < r.range.high, JSON.stringify(r.range))
const cheap = T.computeTco({ ...ex, publicPrice: 100 })
check('with a public price below the private cost the saving is negative', cheap.saving < 0 && cheap.nums['saving-total'].value < 0)

// ---- T-TOOL-011e: no input is a saving or a target
check('no input of the module is named saving or target', !Object.keys(ex).some((k) => /saving|target/i.test(k)), Object.keys(ex).join())

// ---- T-TOOL-012c: the licence rule
const lic = (cores, sockets) => T.computeTco({ ...ex, cores, sockets }).licensedCores
check('64 cores in 2 sockets are 64 licensed cores', lic(64, 2) === 64, String(lic(64, 2)))
check('8 cores in 1 socket are 16 licensed cores', lic(8, 1) === 16, String(lic(8, 1)))

// ---- T-TOOL-012a: the rows come from the catalog; the module has no number of its own
const rows = JSON.parse(JSON.stringify(T.CATALOG_ROWS))
rows['planning-hypervisor-threads'].value = 12
const base12 = { ...T.PLANNER_BASE, hypCpu: 12 }
check('a catalog change of the hypervisor threads reaches the VMs per host', T.computeTco(ex, rows, undefined, base12).classes[0].fitExact !== r.classes[0].fitExact)
rows['class-price-bronze'].value = 0.5
check('a catalog change of a class price reaches the guideline', T.computeTco(ex, rows).classes[2].guideline === 0.5)
let threw = false
try { const m = JSON.parse(JSON.stringify(T.CATALOG_ROWS)); delete m['vcf-minimum-cores-per-cpu']; T.computeTco(ex, m) } catch { threw = true }
check('a missing catalog row is an error, not a default of the tool', threw)
const code = source.replace(/\/\/.*$/gm, '')
check('the module holds no class price step, licence minimum or overhead as a literal', !/\b(0\.33|0\.35|0\.65)\b/.test(code) && !/\b16\b/.test(code.replace(/\d+\.\d+/g, '')), '')

// ---- T-TOOL-012b: every example default names a source
const values = Object.entries(examples.values)
check('every example default names its source', values.length > 20 && values.every(([, v]) => typeof v.source === 'string' && v.source.length > 10), '')
const page = fs.readFileSync(path.join(ROOT, 'user-interface/tools/TcoCalculator.tsx'), 'utf8')
check('the page shows the example mark and the source beside an example', /example-mark/.test(page) && /EXAMPLES\[k as ExampleKey\]\.source/.test(page))

// ---- T-TOOL-011c: each number's formula text holds each of its values; a planted change changes the text
const entries = new Map(parseWording(fs.readFileSync(path.join(ROOT, 'wording/tool-tco-calculator.md'), 'utf8')).entries.map((e) => [e.name, e.value]))
const render = (f) => entries.get(f.entry).replace(/\{([a-zA-Z0-9]+)\}/g, (_m, k) => String(f.values[k]))
const holders = (f) => [...entries.get(f.entry).matchAll(/\{([a-zA-Z0-9]+)\}/g)].map((m) => m[1])
let bad = []
for (const n of Object.values(r.nums)) {
  if (!entries.has(n.formula.entry)) { bad.push(`${n.id}: no entry ${n.formula.entry}`); continue }
  const keys = Object.keys(n.formula.values), want = holders(n.formula)
  if (keys.some((k) => !want.includes(k)) || want.some((k) => !keys.includes(k))) bad.push(`${n.id}: placeholders ${want} differ from values ${keys}`)
  const text = render(n.formula)
  for (const v of Object.values(n.formula.values)) if (!text.includes(String(v))) bad.push(`${n.id}: text lacks ${v}`)
}
check('for every number the formula text holds each of its values', bad.length === 0, bad.slice(0, 4).join(' | '))
const planted = T.computeTco({ ...ex, hardware: 41000 })
check('a planted change of one input changes the formula text', render(planted.nums['host-cost'].formula) !== render(r.nums['host-cost'].formula))

// ---- the order note and the HA flow (T-TOOL-011b is a page test; here the arithmetic)
const ha = T.computeTco({ ...ex, spareHosts: 2 })
check('more spare hosts in a cluster change the hosts to buy and the total', ha.hosts !== r.hosts && ha.total !== r.total, `${ha.hosts} ${ha.total}`)
const mix = T.computeTco({ ...ex, goldShare: 20, silverShare: 50, bronzeShare: 30 })
check('a mix of classes adds up to the VMs', mix.classes.reduce((a, c) => a + c.count, 0) === 1000)
check('a host too small for the VM is a problem, not a number', T.computeTco({ ...ex, memoryHostGB: 8 }).problems.length > 0 || !T.usable(T.computeTco({ ...ex, memoryHostGB: 8 })))

// ---- rule 10: the sources the page shows hold no internal ID (QA D2)
import { readFileSync as _rf } from 'node:fs'
const _ex = JSON.parse(_rf(new URL('../build/website/site-logic/calculators/tco-examples.json', import.meta.url), 'utf8'))
const _ids = Object.entries(_ex).filter(([k, v]) => k !== '_' && /\b[RTD][A-Z-]*-\d+|planning-|vcf-minimum|class-price-/.test(v.source ?? '')).map(([k]) => k)
check('no example source holds an internal ID', _ids.length === 0, _ids.join())


if (failed) { console.error(`${failed} check(s) failed`); process.exit(1) }
console.log('tco: all checks passed')
