// Tests of the 2am game's debriefs (R-PRACTICE-007, R-CONTENT-024):
//   T-PRACTICE-007a  every citation of the incidents opens a section of the Book that exists, and none renders as a plain chip
//   T-PRACTICE-007b  every counter said to be the culprit is over that counter's limit in the export's catalog, and every counter
//                    said to be quiet is within it
//   T-PRACTICE-007c  (with BASE_URL) play an incident to its debrief in a browser: each citation is a link, and it opens the Book at its section
// Run: node tests/test-2am-debrief.mjs      BASE_URL=http://localhost:3000 node tests/test-2am-debrief.mjs   (CHROME_PATH names a Chrome)
import { readFileSync } from 'node:fs'
import ts from 'typescript'
import { readExport, field } from '../scripts/lib/export-reader.mjs'
import { CITE_HREF, citeHref } from '../site-logic/practice/twoAmCites.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const notes = []
const src = readFileSync('app/(practice)/2am/incidents.ts', 'utf8')
const js = ts.transpileModule(src, { compilerOptions: { module: 'ESNext', target: 'ES2022' } }).outputText
const { INCIDENTS } = await import(`data:text/javascript;base64,${Buffer.from(js).toString('base64')}`)

// T-PRACTICE-007a
const index = JSON.parse(readFileSync('book/chapter-index.json', 'utf8'))
const sections = new Set(index.map((c) => c.href))
const labels = new Set()
for (const i of INCIDENTS) {
  for (const l of [...i.debrief.matchAll(/<span class="cite">([^<]*)<\/span>/g)].map((m) => m[1]).concat(i.io.filter((x) => x.startsWith('C:')).flatMap((x) => x.slice(2).split('|')))) labels.add(l.replace(/^cited · /, '').trim())
}
expect(labels.size >= 10, `007a: the incidents cite ${labels.size} concepts`)
for (const l of labels) {
  const href = citeHref(l)
  expect(!!href, `007a: the citation "${l}" has no section of the Book, so it would show as a plain chip`)
  expect(!href || sections.has(href), `007a: the citation "${l}" opens ${href}, which is no section of the Book`)
}
for (const [l, href] of Object.entries(CITE_HREF)) expect(sections.has(href) && labels.has(l), `007a: the entry "${l}" is a cited concept with a section of the Book`)
expect(citeHref('cited · Not a concept at all') === undefined, '007a: a fixture citation with no section is not a link (and the loop above fails when an incident cites one)')

// T-PRACTICE-007b. The limits are the first band edge of each VM-level KPI row of the catalog (the peak of 20 seconds): the value
// at which a counter leaves green. A counter said to be the culprit is over it; one said to be quiet is within it.
const cat = readExport().catalog
const rows = field(cat['thresholds-performance'], 'sections').kpi.filter((r) => r.object === 'VirtualMachine' && r.group === 'VM contention')
const limitOf = (key) => {
  const row = rows.find((r) => r.key === key)
  const edges = row?.['20s']
  return edges ? edges[1] : undefined
}
const COUNTERS = [
  { label: 'VM CPU Ready', key: 'CPU Ready', parse: (v) => parseFloat(v) },
  { label: 'Memory latency', key: 'Memory Wait', parse: (v) => parseFloat(v) },
  { label: 'Disk latency', key: 'Disk Latency', parse: (v) => parseFloat(v) },
  { label: 'Dropped TX packets', key: 'Network Dropped Tx', parse: (v) => (/^0\b/.test(v) ? 0 : /^\d+ in \d+/.test(v) ? 1 : NaN) },
]
let checked = 0
for (const c of COUNTERS) expect(limitOf(c.key) !== undefined, `007b: the catalog has the row "${c.key}" of the VMs`)
for (const i of INCIDENTS) {
  for (const k of i.counters) {
    const spec = COUNTERS.find((c) => c.label === k.l)
    if (!spec) continue
    const limit = limitOf(spec.key)
    const value = spec.parse(k.v)
    if (limit === undefined || Number.isNaN(value)) { expect(false, `007b: incident ${i.no}, "${k.l}" ${k.v}: cannot be read against the catalog`); continue }
    checked += 1
    const over = value > limit
    if (k.cls === 'culprit') expect(over, `007b: incident ${i.no}, "${k.l}" ${k.v} is the culprit but is not over the catalog limit ${limit}`)
    if (k.cls === 'noise') expect(!over, `007b: incident ${i.no}, "${k.l}" ${k.v} is said to be quiet but is over the catalog limit ${limit}`)
    // A line the text names is listed, not failed: the catalog row's first edge is for the 20-second peak.
    const stated = /Line is (\d+(?:\.\d+)?)/.exec(k.n)?.[1] ?? /(\d+(?:\.\d+)?) ?(?:ms|%) line/.exec(k.n)?.[1]
    if (stated !== undefined && Number(stated) !== limit) notes.push(`incident ${i.no}, "${k.l}": the text names a line of ${stated}; the catalog row "${spec.key}" (peak of 20 seconds) leaves green above ${limit}`)
  }
}
const labelled = INCIDENTS.flatMap((i) => i.counters).filter((k) => COUNTERS.some((c) => c.label === k.l)).length
expect(checked === labelled && labelled > 0, `007b: ${checked} of ${labelled} counters were read against the catalog`)
// The fixture: a culprit under the limit fails, so the rule compares with the catalog and not with the incident's own words.
expect(!(0.5 > limitOf('CPU Ready')), '007b: a fixture culprit of 0.5% is under the limit, so the rule would fail it')

// T-PRACTICE-007c: the pages of a running build.
const base = process.env.BASE_URL
if (base) {
  const { chromium } = await import('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
    const seen = new Set()
    for (let load = 0; load < 12 && seen.size < INCIDENTS.length; load++) {
      await page.goto(`${base}/2am`, { waitUntil: 'networkidle' })
      await page.fill('input[placeholder="your handle"]', 'qa-player')
      await page.click('button:has-text("Take the pager")').catch(() => page.keyboard.press('Enter'))
      for (let step = 0; step < 3; step++) {
        await page.waitForSelector('button.h-tile', { timeout: 15000 })
        const heading = ((await page.textContent('main')) ?? '')
        const incident = INCIDENTS.find((i) => heading.includes(i.h1))
        if (!incident) { expect(false, '007c: an incident was shown that the bank does not hold'); break }
        await page.click('button.h-tile')
        const dx = await page.$$('button.h-border-accent')
        await dx[incident.dx.findIndex((o) => o.ok)].click()
        await page.waitForSelector('text=Right culprit. Now the action.')
        const all = await page.$$('button.h-border-accent')
        await all[incident.dx.length + incident.act.findIndex((o) => o.ok)].click()
        await page.click('button:has-text("Debrief")')
        await page.waitForSelector('[data-cite]')
        const links = await page.$$eval('[data-cite]', (l) => l.map((a) => ({ text: a.textContent, href: a.getAttribute('href') })))
        const wanted = [...incident.debrief.matchAll(/<span class="cite">([^<]*)<\/span>/g)].map((m) => m[1])
        expect(links.length === wanted.length && links.every((l, k) => l.href === citeHref(wanted[k])), `007c: incident ${incident.no}: every citation is a link to its section (${JSON.stringify(links.map((l) => l.href))})`)
        const first = links[0]
        const r = await page.request.get(base + first.href.split('#')[0])
        expect(r.status() === 200, `007c: incident ${incident.no}: ${first.href} opens (${r.status()})`)
        seen.add(incident.no)
        await page.click(step < 2 ? 'button:has-text("Next incident")' : 'button:has-text("Shift report")')
      }
    }
    expect(seen.size >= 3, `007c: ${seen.size} debriefs were opened`)
  } finally {
    await browser.close()
  }
} else console.log('test:2am-debrief: no BASE_URL; the page test is not run')

for (const n of notes) console.log(`NOTE ${n}`)
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log(`test:2am-debrief: ${labels.size} citations resolve, ${checked} counters agree with the catalog` + (base ? ', and the debriefs open in a browser' : ''))
