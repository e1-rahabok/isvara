// Test T-CONTENT-023b, c and d: the page /concept in a browser, at 1,280 and at 375 pixels.
//   BASE_URL=http://localhost:3000 node ../../qa/test-concept-page.mjs     (CHROME_PATH names a Chrome for Playwright)
import { PARTS } from '../build/website/site-logic/concept/concept.mjs'
import { req } from './lib/website-modules.mjs'

const base = process.env.BASE_URL
if (!base) { console.log('test:concept: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
try {
  // T-CONTENT-023b
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.goto(`${base}/concept`, { waitUntil: 'networkidle' })
  const imgs = await page.$$eval('main img', (l) => l.map((i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 })))
  expect(imgs.length >= 2 && imgs.every((i) => i.ok), `023b: every drawing loads (${JSON.stringify(imgs)})`)
  const under = await page.$$eval('main img', (l) => l.map((i) => { let n = i.closest('p')?.nextElementSibling; return n?.tagName === 'DETAILS' && n.textContent.trim().length > 50 }))
  expect(under.length >= 2 && under.every(Boolean), '023b: each drawing has its text under it')
  const text = await page.textContent('main')
  for (const p of PARTS) expect(p.words.some((w) => text.includes(w)), `023b: the page names ${p.name}`)
  const hrefs = await page.$$eval('main a', (l) => l.map((a) => ({ href: a.getAttribute('href'), blank: a.target === '_blank' })))
  for (const h of hrefs.filter((x) => x.href.startsWith('/'))) {
    const r = await page.request.get(base + h.href)
    expect(r.status() === 200, `023b: ${h.href} resolves (${r.status()})`)
  }
  expect(hrefs.filter((h) => h.href === '/how-its-built').length === 1, '023b: the page links to the tutorial once')
  // T-CONTENT-023d: the footer and the menu hold it, the header does not.
  const inFooter = await page.$$eval('footer a', (l) => l.some((a) => a.textContent.trim() === 'The whole concept' && a.getAttribute('href') === '/concept'))
  expect(inFooter, '023d: the footer holds "The whole concept"')
  const inHeader = await page.$$eval('header a, header nav a', (l) => l.some((a) => a.textContent.trim() === 'The whole concept'))
  expect(!inHeader, '023d: the header does not hold it')
  await page.close()

  // T-CONTENT-023c, and the menu of T-CONTENT-023d, at 375 pixels.
  const phone = await browser.newPage({ viewport: { width: 375, height: 800 } })
  await phone.goto(`${base}/concept`, { waitUntil: 'networkidle' })
  const wide = await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(wide <= 0, `023c: the page is no wider than the screen at 375 px (${wide} px over)`)
  for (let i = 0; i < 20 && !(await phone.$('nav.sig-hdr-narrow')); i++) { await phone.click('button[aria-expanded]'); await phone.waitForTimeout(400) }
  const inMenu = await phone.$$eval('nav.sig-hdr-narrow a', (l) => l.some((a) => a.textContent.includes('The whole concept')))
  expect(inMenu, '023d: the menu holds "The whole concept"')
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:concept: /concept passes at 1,280 and 375 pixels')
