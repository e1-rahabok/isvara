// T-JOURNEY-010b and T-JOURNEY-010c: the journey runner on a fixture site.
//   010b: a planted broken link fails the run, names the journey and the step, and keeps a trace and a screenshot.
//   010c: a planted console error fails the run and names the page.
//   009b (R-PROTECT-009): a script the page's policy does not allow, even in report-only mode, fails the run and names the page and the directive.
// A passing journey keeps no file. Needs a browser (CHROME_PATH or a Chrome channel).
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { launch, runJourneys, describe } from './journeys/runner.mjs'

const pages = {
  '/': '<a id="ok" href="/next">next</a> <a id="broken" href="/missing">missing</a> <a id="nowhere" href="#">nowhere</a>',
  '/next': '<h1>next</h1>',
  '/policy': '<h1>policy</h1><script>window.pwned=1</script>',
  '/style': '<h1>style</h1><svg><style>.a{fill:red}</style></svg>',
  '/lost-script': '<h1>lost</h1><script src="/gone.js"></script>',
  '/noisy': '<h1>noisy</h1><script>console.error("planted error")</script>',
}
const server = createServer((req, res) => {
  if (req.url === '/favicon.ico') { res.writeHead(204); res.end(); return }
  const html = pages[req.url.split('?')[0]]
  if (!html) { res.writeHead(404, { 'content-type': 'text/html' }); res.end('not found'); return }
  res.writeHead(200, { 'content-type': 'text/html', 'content-security-policy-report-only': "default-src 'self'; script-src 'self'; style-src 'self'" }); res.end(`<!doctype html><title>fixture</title>${html}`)
})
await new Promise((r) => server.listen(0, '127.0.0.1', r))
const base = `http://127.0.0.1:${server.address().port}`
const out = mkdtempSync(join(tmpdir(), 'journeys-'))
const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const browser = await launch()
try {
  const journeys = [
    { id: 'good', run: async (j) => { await j.step('open', () => j.open('/')); await j.step('follow next', () => j.follow(j.page.locator('#ok'))) } },
    { id: 'broken-link', run: async (j) => { await j.step('open', () => j.open('/')); await j.step('follow the missing page', () => j.follow(j.page.locator('#broken'))) } },
    { id: 'no-address', run: async (j) => { await j.step('open', () => j.open('/')); await j.step('follow a link with no address', () => j.follow(j.page.locator('#nowhere'))) } },
    { id: 'policy-violation', run: async (j) => { await j.step('open the page with an unallowed script', () => j.open('/policy')) } },
    { id: 'style-violation', run: async (j) => { await j.step('open the page with an unhashed style', () => j.open('/style')) } },
    { id: 'lost-script', run: async (j) => { await j.step('open the page that names a missing script', () => j.open('/lost-script')) } },
    { id: 'console-error', run: async (j) => { await j.step('open the noisy page', () => j.open('/noisy')) } },
  ]
  const { results } = await runJourneys({ base, journeys, widths: [1000], outDir: out, browser })
  const by = Object.fromEntries(results.map((r) => [r.journey, r]))
  expect(by.good?.ok, `a good journey fails: ${by.good && describe(by.good)}`)
  const b = by['broken-link']
  expect(b && !b.ok && b.step === 'follow the missing page' && /\/missing/.test(b.reason) && b.journey === 'broken-link', `010b: a planted broken link is not named by journey and step: ${b && describe(b)}`)
  expect(b?.trace && existsSync(b.trace) && b?.screenshot && existsSync(b.screenshot), '010b: the failing journey keeps no trace or screenshot')
  const n = by['no-address']
  expect(n && !n.ok && /goes nowhere/.test(n.reason), `010b: a link with no address does not fail: ${n && describe(n)}`)
  const c = by['console-error']
  expect(c && !c.ok && c.page === '/noisy' && /planted error/.test(c.reason), `010c: a planted console error does not fail the run and name the page: ${c && describe(c)}`)
  const ls = by['lost-script']
  expect(ls && !ls.ok && ls.page === '/gone.js' && /404/.test(ls.reason), `010d: a page that names a missing script file does not fail the run: ${ls && describe(ls)}`)
  const v = by['policy-violation']
  expect(v && !v.ok && v.page === '/policy' && /script policy violation: script-src-elem/.test(v.reason), `009b: a script the policy does not allow does not fail the run: ${v && describe(v)}`)
  const st = by['style-violation']
  expect(st && !st.ok && st.page === '/style' && /style-src-elem/.test(st.reason), `009f: an inline style the policy does not allow does not fail the run: ${st && describe(st)}`)
  const files = readdirSync(out)
  expect(!files.some((f) => f.startsWith('good-')), '010b: a passing journey keeps a file')
} finally { await browser.close(); server.close(); rmSync(out, { recursive: true, force: true }) }

if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1) }
console.log('test:journeys: T-JOURNEY-010b, T-JOURNEY-010c and the violation check of T-PROTECT-009b pass')
