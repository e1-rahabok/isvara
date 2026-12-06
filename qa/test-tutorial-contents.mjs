// Test T-CONTENT-022e: the contents page of the tutorial, /how-its-built, in a browser at 1,280 and at 375 pixels.
//   BASE_URL=http://localhost:3000 node ../../qa/test-tutorial-contents.mjs     (CHROME_PATH names a Chrome for Playwright)
import { LOOP, SPECIFY } from '../build/website/site-logic/tutorial/method.mjs'
import { req } from './lib/website-modules.mjs'

const base = process.env.BASE_URL
if (!base) { console.log('test:tutorial-contents: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
try {
  for (const width of [1280, 375]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    await page.goto(`${base}/how-its-built`, { waitUntil: 'networkidle' })
    const steps = [...SPECIFY, ...LOOP]
    const links = await page.$$eval('article a', (l) => l.map((a) => ({ href: a.getAttribute('href'), text: a.textContent })))
    for (const s of steps) {
      expect(links.some((l) => l.href === `/how-its-built/${s.slug}` && l.text.includes(s.name)), `022e at ${width}: the step "${s.name}" links to its chapter`)
    }
    const targets = [...new Set(links.map((l) => l.href).filter((h) => h?.startsWith('/how-its-built/')))]
    for (const h of targets) {
      const r = await page.request.get(base + h)
      expect(r.status() === 200, `022e at ${width}: ${h} opens (${r.status()})`)
    }
    // T-CONTENT-022f: the title and the Powered by section.
    expect(await page.textContent('h1') === 'Spec-driven Development', `022f at ${width}: the page is titled Spec-driven Development`)
    const stackLinks = await page.$$eval('article a[target="_blank"]', (l) => l.map((a) => a.textContent))
    for (const n of ['Next.js', 'Vercel', 'Redis', 'GitHub']) expect(stackLinks.some((t) => t.includes(n)), `022f at ${width}: Powered by lists ${n}`)
    const lists = await page.$$eval('article ol', (l) => l.length)
    expect(lists === 0, `022e at ${width}: the main text holds no ordered list of chapters (${lists} found)`)
    // The first QA on the page, in the text a reader sees, sits inside its definition (the workspace's tutorial rule on abbreviations).
    const text = await page.$eval('article', (el) => el.innerText)
    const first = text.search(/\bQA\b/)
    expect(first >= 0 && /quality assurance \(QA\)|QA \(quality assurance\)/.test(text.slice(Math.max(0, first - 20), first + 25)), `022e at ${width}: the first QA on the page is defined where it first appears`)
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(wide <= 0, `022e at ${width}: the page is no wider than the screen (${wide} px over)`)
    await page.close()
  }
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:tutorial-contents: /how-its-built passes at 1,280 and 375 pixels')
