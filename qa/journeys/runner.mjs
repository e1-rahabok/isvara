// The journey runner (R-JOURNEY-010): walks each journey on a site at each width and fails it on
//   - a page that answers 4xx or 5xx on the site's own address,
//   - an error in the browser console (or an uncaught error of the page),
//   - a violation of the script policy (R-PROTECT-009, T-PROTECT-009b), enforced or report-only: the browser's securitypolicyviolation event
//   - a step whose link goes nowhere (no address, or an address that answers 4xx or 5xx).
// A failing journey keeps its Playwright trace and a screenshot in outDir; a passing one keeps none.
//
// A journey is a module that exports `id` and `run(j)`. `j` holds `page`, `base`, `width`, `step(name, fn)`,
// `open(path)` and `follow(locator)`.
import { mkdirSync, readdirSync } from 'node:fs'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { join, dirname } from 'node:path'
import { req } from '../lib/website-modules.mjs'

export const WIDTHS = [1000, 375]

export async function loadJourneys(dir) {
  const files = readdirSync(dir).filter((f) => f.endsWith('.journey.mjs')).sort()
  return Promise.all(files.map((f) => import(pathToFileURL(join(dir, f)).href)))
}

export async function launch() {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  return chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
}

// Returns { results: [{ journey, width, ok, step, page, reason, trace, screenshot }] }.
export async function runJourneys({ base, journeys, widths = WIDTHS, outDir, browser }) {
  const own = new URL(base).origin
  const results = []
  for (const journey of journeys) {
    for (const width of widths) {
      const context = await browser.newContext({ viewport: { width, height: width > 500 ? 900 : 800 } })
      await context.tracing.start({ screenshots: true, snapshots: true })
      // Each violation of the page's policy, reported or enforced, is logged by the page under a marker and fails the journey.
      await context.addInitScript(() => {
        document.addEventListener('securitypolicyviolation', (e) => console.log(`__csp__ ${e.effectiveDirective} ${String(e.blockedURI).split('?')[0]}`))
      })
      const page = await context.newPage()
      const state = { step: '(start)', problems: [] }
      page.on('response', (r) => {
        if (new URL(r.url()).origin === own && r.status() >= 400) state.problems.push({ kind: 'status', page: r.url(), text: `${r.status()} on ${new URL(r.url()).pathname}`, step: state.step })
      })
      page.on('console', (m) => {
        if (m.text().startsWith('__csp__ ')) state.problems.push({ kind: 'csp', page: page.url(), text: `script policy violation: ${m.text().slice(8, 200)}`, step: state.step })
        else if (m.type() === 'error') state.problems.push({ kind: 'console', page: page.url(), text: `console error: ${m.text().slice(0, 200)}`, step: state.step })
      })
      page.on('pageerror', (e) => state.problems.push({ kind: 'console', page: page.url(), text: `page error: ${String(e.message).slice(0, 200)}`, step: state.step }))
      const j = {
        page, base, width,
        async step(name, fn) { state.step = name; return fn() },
        async open(path) {
          const r = await page.goto(`${base}${path}`, { waitUntil: 'load' })
          if (!r || r.status() >= 400) throw new Error(`${path} answers ${r ? r.status() : 'nothing'}`)
        },
        // Click a link and wait for the page it opens; a link with no address, or one that answers 4xx or 5xx, fails the step.
        async follow(locator) {
          const href = await locator.getAttribute('href')
          if (!href || href === '#') throw new Error(`the link "${(await locator.textContent())?.trim()}" goes nowhere`)
          // A link inside the page (a fragment of the same address) opens no new page: click it and check the address moved.
          const here = new URL(page.url())
          const target = new URL(href, here)
          if (target.pathname === here.pathname && target.search === here.search) {
            await locator.click()
            await page.waitForFunction((h) => location.hash === h, target.hash, { timeout: 5000 }).catch(() => { throw new Error(`the link ${href} goes nowhere`) })
            return
          }
          const [response] = await Promise.all([
            page.waitForResponse((r) => r.request().isNavigationRequest() && r.request().frame() === page.mainFrame(), { timeout: 15000 }).catch(() => null),
            locator.click(),
          ])
          await page.waitForLoadState('load')
          if (response && response.status() >= 400) throw new Error(`the link ${href} answers ${response.status()}`)
        },
      }
      let failure = null
      try { await journey.run(j) } catch (e) { failure = { step: state.step, page: new URL(page.url() === 'about:blank' ? base : page.url()).pathname, reason: String(e.message).split('\n')[0] } }
      if (!failure && state.problems.length) {
        const p = state.problems[0]
        failure = { step: p.step, page: new URL(p.page).pathname, reason: p.text }
      }
      const name = `${journey.id}-${width}`
      const result = { journey: journey.id, width, ok: !failure, ...failure }
      if (failure && outDir) {
        mkdirSync(outDir, { recursive: true })
        result.trace = join(outDir, `${name}.trace.zip`)
        result.screenshot = join(outDir, `${name}.png`)
        await page.screenshot({ path: result.screenshot }).catch(() => {})
        await context.tracing.stop({ path: result.trace })
      } else await context.tracing.stop()
      await context.close()
      results.push(result)
    }
  }
  return { results }
}

export const describe = (r) => `${r.ok ? 'PASS' : 'FAIL'} ${r.journey} at ${r.width} px${r.ok ? '' : `: step "${r.step}", page ${r.page}: ${r.reason}`}`

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = process.env.BASE_URL
  if (!base) { console.error('BASE_URL is not set: the address of the preview'); process.exit(2) }
  const outDir = process.env.JOURNEY_OUT || 'journeys-out'
  const browser = await launch()
  try {
    const only = (process.env.JOURNEY_ONLY ?? '').split(',').filter(Boolean)
    const journeys = (await loadJourneys(dirname(fileURLToPath(import.meta.url)))).filter((m) => !only.length || only.includes(m.id))
    const { results } = await runJourneys({ base, journeys, outDir, browser })
    for (const r of results) console.log(describe(r))
    if (results.some((r) => !r.ok)) process.exit(1)
  } finally { await browser.close() }
}
