// Tests T-SITE-022a and T-SITE-022b: no Ask button floats over a page, and nothing sits over a card of the tutorial contents page.
//   BASE_URL=http://localhost:3000 node ../../qa/test-no-floating-ask.mjs     (CHROME_PATH names a Chrome for Playwright)
import { req } from './lib/website-modules.mjs'
const base = process.env.BASE_URL
if (!base) { console.log('test:no-floating-ask: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const PAGES = ['/', '/learn', '/read/part-3/cpu/architecture', '/how-its-built']
const ASK = 'Ask'
try {
  for (const [width, height] of [[1280, 800], [375, 667]]) {
    const page = await browser.newPage({ viewport: { width, height } })
    for (const path of PAGES) {
      await page.goto(base + path, { waitUntil: 'networkidle' })
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await page.waitForTimeout(400)
      // T-SITE-022a: no visible element whose text holds "Ask" has position fixed.
      const fixed = await page.evaluate((src) => {
        const re = new RegExp(src)
        const isFixed = (e) => { for (let n = e; n && n !== document.documentElement; n = n.parentElement) if (getComputedStyle(n).position === 'fixed') return true; return false }
        return [...document.querySelectorAll('button, a, [role="button"]')]
          .filter((e) => e.getClientRects().length && re.test(e.textContent ?? '') && isFixed(e))
          .map((e) => (e.textContent ?? '').trim().slice(0, 30))
      }, ASK)
      expect(fixed.length === 0, `022a at ${width} on ${path}: a fixed Ask element (${fixed.join('|')})`)
    }
    // The header's Ask: a link in the header at wide widths, in the menu under the MENU button below 1,300 pixels.
    const askLinks = () => page.$$eval('header nav a', (l) => l.filter((a) => a.getClientRects().length && a.textContent.replace(/[→↗]$/, '').trim() === 'Ask').map((a) => a.getAttribute('href')))
    const openHeaderAsk = async (from) => {
      await page.goto(base + from, { waitUntil: 'networkidle' })
      if (!(await askLinks()).length) await page.getByRole('button', { name: 'MENU' }).click()
      const found = await askLinks()
      expect(found.length === 1 && found[0] === '/ask', `022a at ${width}: the header or its menu holds one Ask link to /ask (${found.join('|')})`)
      await page.locator('header nav a:visible', { hasText: /^Ask/ }).first().click()
      await page.waitForURL('**/ask', { timeout: 5000 }).catch(() => {})
      expect(new URL(page.url()).pathname === '/ask', `022a at ${width}: the header's Ask opens /ask (${new URL(page.url()).pathname})`)
    }
    await openHeaderAsk('/')
    if (width === 1280) {
      await page.goto(base + '/learn', { waitUntil: 'networkidle' })
      await page.keyboard.press('Control+i')
      await page.waitForURL('**/ask', { timeout: 5000 }).catch(() => {})
      expect(new URL(page.url()).pathname === '/ask', `022a at ${width}: the shortcut opens /ask (${new URL(page.url()).pathname})`)
    }
    await page.close()
  }
  // T-SITE-022b: on the tutorial contents page every card's text is the top element at its centre point.
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  await page.goto(base + '/how-its-built', { waitUntil: 'networkidle' })
  const cards = (await Promise.all((await page.$$('article a')).map(async (a) => ((await a.isVisible()) ? a : null)))).filter(Boolean)
  expect(cards.length > 0, '022b: the contents page holds cards')
  let covered = 0
  for (const c of cards) {
    await c.scrollIntoViewIfNeeded()
    const ok = await c.evaluate((a) => {
      const r = a.getBoundingClientRect()
      const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      return !!top && a.contains(top)
    })
    if (!ok) covered++
  }
  expect(covered === 0, `022b: ${covered} of ${cards.length} cards have an element over their centre`)
  await page.close()
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:no-floating-ask: no Ask button floats at 1,280 and 375 pixels, and no card is covered')
