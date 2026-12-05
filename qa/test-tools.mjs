// Tests of the tools' maths (R-TOOL-002, T-TOOL-002a). The planner's module is transpiled and run; its numbers must equal
// Agent E2's planning calculator (harness/capacity_calculator.py) and move with the catalog rows. Run: npm run test:tools
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { req } from './lib/website-modules.mjs'
const ts = req('typescript')

const ROOT = process.cwd()
const OUT = path.join(ROOT, '.tmp', 'test-tools')
const SRC = 'site-logic/calculators/capacityPlanner.ts'
const source = fs.readFileSync(path.join(ROOT, SRC), 'utf8')
let js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
js = js.replace(/import catalogNumbers from '\.\/catalog-numbers\.json';?/, `const catalogNumbers = JSON.parse(${JSON.stringify(fs.readFileSync(path.join(ROOT, 'site-logic/calculators/catalog-numbers.json'), 'utf8'))});`)
fs.mkdirSync(OUT, { recursive: true })
fs.writeFileSync(path.join(OUT, 'capacityPlanner.mjs'), js)
const P = await import(pathToFileURL(path.join(OUT, 'capacityPlanner.mjs')).href)

let failed = 0
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' ' + detail}`); if (!ok) failed++ }
const near = (a, b, tol = 0.006) => Math.abs(a - b) <= tol

// The defaults are the catalog's rows
const d = P.DEFAULTS
check('defaults: CPU overcommit 1, 2, 3', d.cpuOC.join() === '1,2,3', String(d.cpuOC))
check('defaults: memory overcommit 1, 1.2, 1.4', d.memOC.join() === '1,1.2,1.4', String(d.memOC))
check('defaults: expected CPU peak 0.35, 0.5, 0.65 (one per class)', d.cpuPeak.join() === '0.35,0.5,0.65', String(d.cpuPeak))
check('defaults: hypervisor 14 threads and 64 GB', d.hypCpu === 14 && d.hypMem === 64)

// The same host as Agent E2's calculator, class by class (reference values from capacity_calculator.vms_per_host)
const ref = { Gold: [7.12, 'allocCpu'], Silver: [25.88, 'utilMem'], Bronze: [43.85, 'utilCpu'] }
for (const c of P.fitPerClass(d)) check(`${c.name} VMs per host equal Agent E2's calculator`, near(c.exact, ref[c.name][0]) && c.key === ref[c.name][1], `${c.exact} ${c.key}`)
check('the answer is rounded down: Silver 25.88 gives 25', P.fitPerClass(d)[1].fit === 25)

// Planned consumption of a mix, equal to capacity_calculator.consumption (6 Gold, 4 Silver, 2 Bronze)
const m = P.computeCapacity(d)
const want = { allocCpu: 1.006, allocMem: 0.729, resCpu: 0.95, resMem: 0.648, utilCpu: 0.481, utilMem: 0.657 }
for (const [k, v] of Object.entries(want)) check(`planned consumption ${k} = ${v}`, near(m.cons[k], v, 0.0006), String(m.cons[k]))
check('the hypervisor is counted once: utilisation CPU has no overhead part', m.parts.utilCpu.overhead === 0)
const ha = P.computeCapacity({ ...d, hosts: 5, haHosts: 1 })
check('HA hosts are added on top: 5 hosts with 1 for HA gives 25.1% allocation CPU', near(ha.cons.allocCpu, 0.251, 0.0006), String(ha.cons.allocCpu))

// T-TOOL-002a: a catalog row that changes the overcommit changes the result; the module has no ratio of its own
const rows = JSON.parse(JSON.stringify(P.CATALOG_ROWS))
rows['planning-silver-cpu-overcommit'].value = 3
const d3 = P.planningDefaults(rows)
check('a catalog row with Silver overcommit 3 reaches the defaults', d3.cpuOC[1] === 3)
check('and changes the planned consumption', P.computeCapacity(d3).cons.allocCpu !== m.cons.allocCpu)
check('and the Silver fit', P.fitPerClass(d3)[1].exact > P.fitPerClass(d)[1].exact || P.fitPerClass(d3)[1].key !== 'allocCpu')
let threw = false
try { const r = JSON.parse(JSON.stringify(rows)); delete r['planning-gold-vcpu']; P.planningDefaults(r) } catch { threw = true }
check('a missing catalog row is an error, not a default of the tool', threw)
const literals = source.replace(/\/\/.*$/gm, '').match(/\b(0\.35|0\.65|0\.125|1\.4)\b/g)
check('the module holds no catalog number as a literal', !literals, String(literals))

if (failed) { console.error(`${failed} check(s) failed`); process.exit(1) }
console.log('tools: all checks passed')
