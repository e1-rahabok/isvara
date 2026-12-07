// T-TOOL-009a (R-TOOL-009) and T-TOOL-003a (R-TOOL-003) for failover capacity and the super metric builder:
// the copied Markdown holds the result's numbers, the print report holds the tool's title and the cited section,
// and every citation resolves to a Book page or a file of the export.
// Run: npm run test:tool-exports
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const ts = req('typescript')
import { readExport } from '../build/website/scripts/lib/export-reader.mjs'
import { req } from './lib/website-modules.mjs'

const ROOT = process.cwd()
const OUT = path.join(ROOT, '.tmp', 'test-tool-exports')
fs.mkdirSync(OUT, { recursive: true })
const compile = (name, fix = (s) => s) => {
  const src = fs.readFileSync(path.join(ROOT, 'site-logic/calculators', `${name}.ts`), 'utf8')
  const js = fix(ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText)
  fs.writeFileSync(path.join(OUT, `${name}.mjs`), js)
}
compile('format')
fs.writeFileSync(path.join(OUT, 'notOfficial.mjs'), ts.transpileModule(fs.readFileSync(path.join(ROOT, 'site-logic/common/notOfficial.ts'), 'utf8'), { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText)
const NO = (await import(pathToFileURL(path.join(OUT, 'notOfficial.mjs')).href)).NOT_OFFICIAL
compile('failoverCapacity', (s) => s.replace("'./format'", "'./format.mjs'").replace("'../common/notOfficial'", "'./notOfficial.mjs'"))
const keys = fs.readFileSync(path.join(ROOT, 'site-logic/calculators/super-metric-keys.json'), 'utf8')
compile('superMetric', (s) => s.replace(/import keyFile from '\.\/super-metric-keys\.json';?/, `const keyFile = ${keys};`))
fs.writeFileSync(path.join(OUT, 'catalog-numbers.json'), fs.readFileSync(path.join(ROOT, 'site-logic/calculators/catalog-numbers.json'), 'utf8'))
compile('capacityPlanner', (x) => x.replace(/import catalogNumbers from '\.\/catalog-numbers\.json';?/, `const catalogNumbers = ${fs.readFileSync(path.join(ROOT, 'site-logic/calculators/catalog-numbers.json'), 'utf8')};`))
const E = await import(pathToFileURL(path.join(OUT, 'format.mjs')).href)
const F = await import(pathToFileURL(path.join(OUT, 'failoverCapacity.mjs')).href)
const S = await import(pathToFileURL(path.join(OUT, 'superMetric.mjs')).href)
const C = await import(pathToFileURL(path.join(OUT, 'capacityPlanner.mjs')).href)
const exp = readExport()
const ids = new Set(exp.records.map((r) => r.id))
const pages = JSON.parse(fs.readFileSync(path.join(ROOT, 'book/chapter-index.json'), 'utf8'))
// The address of every heading of the Book: a section's page, or a page with `#<heading>` (R-CONTENT-031).
const anchors = new Set(pages.map((e) => e.href))

let failed = 0
const check = (name, ok, detail = '') => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${ok ? '' : ' ' + detail}`); if (!ok) failed++ }

// Failover capacity: 8 hosts tolerating 1, at 55% CPU and 70% memory.
const input = { hosts: 8, ftt: 1, coresPerHost: 32, ghzPerCore: 2.4, ramPerHost: 512, cpuUtil: 55, ramUtil: 70 }
const m = F.computeFailover(input)
const md = F.failoverMarkdown(m, 55, 70)
const pdf = F.failoverPdf(m, 55, 70)
check('failover Markdown holds the hosts and the verdict', md.includes('8 hosts, N+1') && md.includes(m.verdict.word))
check('failover Markdown holds the cluster totals', md.includes(`| ${E.fmt.num(m.cpuTotal, 0)} GHz`) && md.includes(`| ${E.fmt.num(m.ramTotal, 0)} GB`))
check('failover Markdown holds the stay-below figure', md.includes(`${Math.floor(m.maxGreenUtil)}%`))
check('failover print report holds the tool title', pdf.title === 'Failover Capacity' && pdf.html.includes('Failover capacity'))
check('failover print report holds the cited Book section', F.READS.every((r) => pdf.html.includes(r.href)))
check('failover print report holds the HA reserve sentence and the verdict label', pdf.html.includes('HA reserve:') && pdf.html.includes('Verdict:'))
check('failover grades, so the Markdown and the print report carry the not-official line (R-SITE-018)', md.includes(NO) && pdf.note === NO)
check('a different cluster changes the Markdown', F.failoverMarkdown(F.computeFailover({ ...input, hosts: 4 }), 55, 70) !== md)
check('every failover citation is a heading of the Book', F.READS.every((r) => anchors.has(r.href)), F.READS.filter((r) => !anchors.has(r.href)).map((r) => r.href).join(', '))

// Super metric builder: every key's citation is a file of the export.
const p = S.PATTERNS[0]
const metric = S.METRICS[0]
const cites = S.metricCitations(metric.key)
const code = S.codeString(p, S.OBJECTS[0].key, metric.key, 95, 10)
const smd = S.superMetricMarkdown(code, p.name, metric.label, S.OBJECTS[0].plural, cites)
const spdf = S.superMetricPdf(code, p.name, metric.label, S.OBJECTS[0].plural, cites)
check('super metric Markdown holds the formula', smd.includes(code))
check('super metric Markdown links the knowledge files of the key', cites.length > 0 && cites.every((c) => smd.includes(c.href)))
check('super metric print report holds the tool title and the formula', spdf.title === 'Super Metric Builder' && spdf.html.includes('The formula'))
const unresolved = S.METRICS.flatMap((x) => S.metricCitations(x.key)).filter((c) => !ids.has(c.href.replace('/knowledge/', '')))
check('every super metric citation is a file of the export', unresolved.length === 0, unresolved.map((c) => c.href).join(', '))
const title = new Map(exp.records.map((r) => [r.id, r.title]))
const badLabel = S.METRICS.flatMap((x) => S.metricCitations(x.key)).filter((c) => c.label !== title.get(c.href.replace('/knowledge/', '')))
check('every citation is labelled with the title of its file', badLabel.length === 0, badLabel.map((c) => c.label).join(', '))
const same = S.METRICS.filter((x) => { const l = S.metricCitations(x.key).map((c) => c.label); return new Set(l).size !== l.length })
check('the chips of one key read differently', same.length === 0, same.map((x) => x.key).join(', '))
check('a custom key adds no citation', S.metricCitations(S.CUSTOM).length === 0)
// Capacity planner (T-TOOL-009a): the Markdown holds the result's numbers and the cited file; the planner shows no score or verdict, so it carries no not-official line (R-SITE-018).
const cm = C.computeCapacity(C.DEFAULTS)
const cmd = C.capacityMarkdown(C.DEFAULTS, cm)
check('capacity Markdown holds the host and the mix', cmd.includes(`${C.DEFAULTS.cores} cores`) && cmd.includes(`${C.DEFAULTS.counts[0]} Gold`))
check('capacity Markdown holds the consumption of every model', C.consumptionRows(cm).every((r) => cmd.includes(`${(r.cpu * 100).toFixed(1)}%`)))
check('capacity Markdown names the cited file', cmd.includes(C.KNOWLEDGE.id) && ids.has(C.KNOWLEDGE.id))
check('a different host changes the capacity Markdown', C.capacityMarkdown({ ...C.DEFAULTS, cores: C.DEFAULTS.cores * 2 }, C.computeCapacity({ ...C.DEFAULTS, cores: C.DEFAULTS.cores * 2 })) !== cmd)
if (failed) { console.error(`${failed} check(s) failed`); process.exit(1) }
console.log('tool exports: all checks passed')
