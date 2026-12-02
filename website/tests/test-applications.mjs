// T-SITE-021a (R-SITE-021): the page /applications.
//   node tests/test-applications.mjs                                  the page's content rendered with and without the hosted copy of Your own vCenter
//   BASE_URL=http://localhost:3000 node tests/test-applications.mjs   also the built page in a browser (CHROME_PATH names a Chrome for Playwright)
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import ts from 'typescript'

const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const require = createRequire(import.meta.url)

// The content component, compiled the way the site compiles it and rendered to HTML. Two renderings: with the copy and without.
const src = readFileSync(new URL('../user-interface/screens/ApplicationsContent.tsx', import.meta.url), 'utf8')
const out = ts.transpileModule(src, { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2020 } }).outputText
const mod = { exports: {} }
new Function('require', 'module', 'exports', out)((id) => require(id), mod, mod.exports)
const { renderToStaticMarkup } = require('react-dom/server')
const React = require('react')
const render = (props) => renderToStaticMarkup(React.createElement(mod.exports.ApplicationsContent, props))
// Reads the visible text of a page: drops script and title elements, then every tag. A scan, not a regular expression, so no tag shape escapes it.
const text = (html) => {
  const low = html.toLowerCase()
  let out = ''
  let i = 0
  while (i < html.length) {
    if (html[i] === '<') {
      const name = /^<\/?([a-z0-9]+)/.exec(low.slice(i, i + 20))?.[1]
      if (low[i + 1] !== '/' && (name === 'script' || name === 'title')) {
        const end = low.indexOf('</' + name, i)
        i = end < 0 ? html.length : html.indexOf('>', end) + 1 || html.length
        out += ' '
        continue
      }
      const close = html.indexOf('>', i)
      i = close < 0 ? html.length : close + 1
      out += ' '
      continue
    }
    out += html[i++]
  }
  return out.replace(/\s+/g, ' ')
}

const LABELS = ['What it is', 'Who it is for', 'Where it runs', 'What it reads', 'How to get it', 'Try it online']
const both = render({ pcmDemo: 'https://pcm.example.test/', vcenter: { hosted: '/applications/your-own-vcenter', source: 'https://github.com/e1-rahabok/isvara/tree/main/fleet-console' } })
const labelsIn = (html) => [...html.matchAll(/data-apps-row="([^"]+)"/g)].map((m) => m[1])
expect(JSON.stringify(labelsIn(both)) === JSON.stringify(LABELS), `021a: the six rows come in order (${labelsIn(both).join(' | ')})`)
const cells = [...both.matchAll(/<tr data-apps-row[^>]*>([\s\S]*?)<\/tr>/g)].map((m) => [...m[1].matchAll(/<td>([\s\S]*?)<\/td>/g)].map((c) => text(c[1]).trim()))
expect(cells.length === 6 && cells.every((r) => r.length === 2 && r.every((c) => c.length > 3)), '021a: every cell of the two columns is filled')
expect(/two web applications that are meant to run in your own private cloud/.test(text(both)), '021a: the opening sentence says there are two web applications meant to run in the private cloud')
{ const seen = text(both); expect(both.includes('<svg') && /Your private cloud/.test(seen) && seen.includes('VCF Operations') && seen.includes('Agent E2') && seen.includes('The vCenters it imitates'), '021a: the drawing shows, as visible text, the boundary, PCM beside VCF Operations and Agent E2, and Your own vCenter beside its vCenters') }
expect(both.includes('href="https://pcm.example.test/"') && both.includes('href="/applications/your-own-vcenter"') && (both.match(/target="_blank"/g) ?? []).length >= 3, '021a: the hosted copies open in a new tab')
// Without the hosted copy of Your own vCenter and without PCM's address.
const alone = render({ pcmDemo: null, vcenter: null })
expect(!alone.includes('/applications/your-own-vcenter') && !/your own vcenter/i.test(text(alone).replace(/The vCenters it imitates/g, '')), '021a: with the vCenter copy absent the page names no Your own vCenter and links to none')
expect(/The hosted copy is not open yet\./.test(text(alone)) && !alone.includes('data-pcm-demo'), '021a: with no PCM address the row says the copy is not open and shows no link')
expect(cells.every((r) => !/\b(demo|tool|calculator|installer|zip)\b/i.test(r.join(' ').replace('RVTools, a free tool that exports', 'RVTools, a free program that exports'))), '021c: no sentence about an application names it a demo, tool, calculator, installer or zip')
{ const seen = text(both); const first = (w) => seen.indexOf(w); expect(first('VMware Cloud Foundation (VCF)') >= 0 && first('VMware Cloud Foundation (VCF)') < first('VCF'), '021c: VCF is explained before its first use'); expect(first('RVTools, a free tool that exports a vSphere inventory to a spreadsheet') >= 0 && first('RVTools, a free tool') <= first('RVTools'), '021c: RVTools is explained where it first appears') }
expect(/PCM \(Private Cloud Manager\)/.test(text(both)), '021c: PCM comes with Private Cloud Manager on its first mention')

const base = process.env.BASE_URL
if (!base) {
  if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
  console.log('test:applications: the content passes; no BASE_URL, so the browser part did not run')
  process.exit(0)
}
const exe = process.env.CHROME_PATH
const { chromium } = await import('playwright-core')
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
try {
  for (const [w, h] of [[1440, 900], [375, 667]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h } })
    const errors = []
    page.on('console', (m) => { if (m.type() === 'error' && !/_vercel|Failed to load resource/.test(m.text())) errors.push(m.text()) })
    const res = await page.goto(base + '/applications', { waitUntil: 'networkidle' })
    expect(res?.status() === 200, `021a at ${w}: /applications answers 200`)
    const rows = await page.$$eval('[data-apps-row]', (l) => l.map((e) => e.getAttribute('data-apps-row')))
    expect(JSON.stringify(rows) === JSON.stringify(LABELS), `021a at ${w}: the six rows come in order`)
    const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(over <= 0, `021a at ${w}: no sideways scroll (${over} px over)`)
    const svg = await page.locator('[data-apps-drawing] svg').boundingBox()
    expect(svg && svg.width > 250, `021a at ${w}: the drawing shows (${svg?.width})`)
    const spill = await page.$$eval('[data-apps-drawing] svg text', (l) => l.filter((t) => {
      let r = t.previousElementSibling
      while (r && r.tagName !== 'rect') r = r.previousElementSibling
      if (!r) return false
      const q = t.getBBox(), b = { x: q.x, y: q.y, width: q.width, height: q.height }
      const x = +r.getAttribute('x'), y = +r.getAttribute('y'), rw = +r.getAttribute('width'), rh = +r.getAttribute('height')
      return b.x < x || b.y < y || b.x + b.width > x + rw || b.y + b.height > y + rh
    }).map((t) => t.textContent))
    expect(spill.length === 0, `021a at ${w}: every label of the drawing stays inside its box (${spill.join(', ')})`)
    const header = await page.$$eval('header a', (l) => l.map((a) => a.textContent.trim()))
    if (w >= 1440) expect(header.includes('Applications'), '001a: the header has the entry Applications')
    const href = await page.$$eval('header a', (l) => l.filter((a) => a.textContent.trim() === 'Applications').map((a) => a.getAttribute('href')))
    if (w >= 1440) expect(href[0] === '/applications', '001a: Applications opens /applications')
    expect(errors.length === 0, `021a at ${w}: no console error (${errors.join(' ')})`)
    await page.close()
  }
  const hosted = await browser.newPage()
  const r = await hosted.goto(base + '/applications/your-own-vcenter', { waitUntil: 'domcontentloaded' })
  expect(r?.status() === 200, '021a: the hosted copy of Your own vCenter answers 200')
  await hosted.close()
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:applications: /applications passes at 1,440 and 375 pixels')
