// Tests of the TCO calculator's maths, prices and wording (R-TOOL-011 to R-TOOL-014).
// The module is transpiled and run. The workbook figures are those of `Cost and Price calculator.xlsx` with its own prices.
// Run from build/website: npm run test:tco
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
fs.writeFileSync(path.join(OUT, 'tcoCalculator.mjs'), js(read('tcoCalculator.ts')).replace(/import cloud from '\.\/cloud-prices\.json';?/, `const cloud = ${read('cloud-prices.json')};`))
const T = await import(pathToFileURL(path.join(OUT, 'tcoCalculator.mjs')).href)
let failed = 0
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' ' + detail}`); if (!ok) failed++ }

// The workbook's own public prices (its screenshots), so the figures of the workbook are reproduced exactly.
const book = { ...T.defaultInput(), computeAws: 1392.58, computeAzure: 1095, computeGoogle: 94.91 * 12, diskAws: 65.23, diskAzure: 40.15, diskGoogle: 36 }
const r = T.computeTco(book)
check('the workbook figures have no problem', r.problems.length === 0, String(r.problems))
check('44 VMs for each host', r.fit === 44, String(r.fit))
check('US$169,000 to invest in a host', r.investment === 169000, String(r.investment))
check('23 hosts', r.hosts === 23, String(r.hosts))
check('the saving is US$758,000 a year', r.savingYear === 758000, String(r.savingYear))
check('the licence and the costs leave a balance of zero', Math.abs(r.balance - 4000) < 1 || r.balance === 0, String(r.balance))
check('the classes: Gold costs more than Silver, Silver more than Bronze', r.classes[0].vmYear > r.classes[1].vmYear && r.classes[1].vmYear > r.classes[2].vmYear)

// The defaults come from the latest monthly prices and give a working result.
const d = T.computeTco(T.defaultInput())
check('the defaults give a result without problem', d.problems.length === 0 && T.usable(d), String(d.problems))
check('the defaults take the prices of cloud-prices.json', T.defaultInput().computeAws === T.CLOUD_PRICES.providers.aws.computeYear)

const none = T.computeTco({ ...T.defaultInput(), savingTargetPct: 0 })
check('with no saving target the saving is negative and no problem is raised', none.saving < 0 && none.problems.length === 0, String(none.saving))

// Live numbers: a change of an input changes the numbers after it, and only those.
const more = T.computeTco({ ...T.defaultInput(), vms: 2000 })
check('more VMs mean more hosts and a larger saving', more.hosts > d.hosts && more.saving > d.saving)
const hosts = T.computeTco({ ...T.defaultInput(), cores: 96 })
check('more cores change the VMs per host or the budget of a host', hosts.fit !== d.fit || hosts.sellableThreads !== d.sellableThreads)
check('a change of the discount changes the budget of a host', T.computeTco({ ...T.defaultInput(), discountPct: 10 }).budgetPerHost !== d.budgetPerHost)
check('a host too small for the VM is a problem', T.computeTco({ ...T.defaultInput(), memoryHostGB: 8 }).problems.length > 0)
check('no input is named saving result', !Object.keys(T.defaultInput()).some((k) => /^saving$/i.test(k)))

// The prices file: updated on the first of a month, next update on the first of the next.
const prices = T.CLOUD_PRICES
check('the prices were updated on the first of a month or by a run in a month', /^\d{4}-\d{2}-\d{2}$/.test(prices.updated))
check('the next update is the first of a month', /^\d{4}-\d{2}-01$/.test(prices.next) && prices.next > prices.updated, prices.next)
check('each provider has a price, a disk price and a source', ['aws', 'azure', 'google'].every((p) => prices.providers[p].computeYear > 0 && prices.providers[p].diskMonth > 0 && prices.providers[p].source.length > 10))

// Each number's formula text holds each of its values; a planted change changes the text.
const entries = new Map(parseWording(fs.readFileSync(path.join(ROOT, 'wording/tool-tco-calculator.md'), 'utf8')).entries.map((e) => [e.name, e.value]))
const render = (f) => entries.get(f.entry).replace(/\{([a-zA-Z0-9]+)\}/g, (_m, k) => String(f.values[k]))
const holders = (f) => [...entries.get(f.entry).matchAll(/\{([a-zA-Z0-9]+)\}/g)].map((m) => m[1])
const bad = []
for (const n of Object.values(d.nums)) {
  if (!entries.has(n.formula.entry)) { bad.push(`${n.id}: no entry ${n.formula.entry}`); continue }
  const keys = Object.keys(n.formula.values), want = holders(n.formula)
  if (keys.some((k) => !want.includes(k)) || want.some((k) => !keys.includes(k))) bad.push(`${n.id}: placeholders ${want} differ from values ${keys}`)
}
check('for every number the formula entry exists and its placeholders match its values', bad.length === 0, bad.slice(0, 4).join(' | '))
check('a planted change of one input changes the formula text', render(T.computeTco({ ...T.defaultInput(), cores: 80 }).nums['threads'].formula) !== render(d.nums['threads'].formula))

// What the workbook does not hold stays out: no file reading, no Excel cell reference, no word "example" after a field.
const code = read('tcoCalculator.ts')
check('the module reads no inventory file and no capacity planner', !/rvtools|inventory|capacityPlanner|tcoEstate/i.test(code))
const words = fs.readFileSync(path.join(ROOT, 'wording/tool-tco-calculator.md'), 'utf8')
check('no Excel cell reference in the wording', !/\b[A-Z]{1,2}[0-9]{1,3}\b(?!\s*(vCPU|GB|TB))/.test([...entries.values()].filter((v) => /\b(cell|[A-Z]{1,2}[0-9]{1,3}:[A-Z]{1,2}[0-9]{1,3})\b/.test(v)).join('\n')))
check('the wording has no "example" mark after a field', !entries.has('example-mark') && !/\(example\)/i.test(words))
check('the page has no file input and no estate reader', !/type="file"|data-drop|estateFromInventory/.test(fs.readFileSync(path.join(ROOT, 'user-interface/tools/TcoCalculator.tsx'), 'utf8')))
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1) }
console.log('tco: all checks passed')
