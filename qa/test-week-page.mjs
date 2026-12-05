// The quiz of the week in a browser: T-PRACTICE-008c, T-PRACTICE-008b, and the invitation at 375 pixels of T-PRACTICE-013a.
//   BASE_URL=http://localhost:3000 CHROME_PATH=/opt/pw-browsers/chromium node ../../qa/test-week-page.mjs
import { req } from './lib/website-modules.mjs'
const { chromium } = req('playwright-core')

const base = process.env.BASE_URL
if (!base) { console.error('test-week-page: set BASE_URL'); process.exit(2) }
let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--no-sandbox'] })

async function open(ctx, stub, waitFor = '[data-testid="question"]') {
  const page = await ctx.newPage()
  const records = []
  await page.route('**/api/quiz/score', async (route) => { records.push(JSON.parse(route.request().postData() ?? 'null')); await route.fulfill({ json: stub ?? { ok: false, percentile: null } }) })
  await page.goto(`${base}/practice/week`, { waitUntil: 'networkidle' })
  await page.waitForSelector(waitFor)
  return { page, records }
}
// The five questions in order, read by answering each with its first option and moving on.
async function fiveOf(page) {
  const out = []
  for (let i = 0; i < 5; i++) {
    out.push(await page.textContent('[data-testid="question"]'))
    expect(!/```/.test(await page.textContent('main')), '013b: no fence mark shows on the page')
    expect(await page.$$eval('[data-testid="question"] pre', (l) => l.every((el) => /mono/i.test(getComputedStyle(el).fontFamily) && getComputedStyle(el).whiteSpace === 'pre')), '013b: a code block of the question is monospace and keeps its spaces')
    await page.click('[data-testid="option-A"]')
    await page.click('[data-testid="confirm"]')
    await page.waitForSelector('[data-testid="correction"]')
    await page.click('[data-testid="next"]')
  }
  return out
}

// T-PRACTICE-008c: the same five, in the same order, on two loads and for a second visitor with empty storage.
const ctx1 = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const one = await open(ctx1, { ok: true, percentile: 40 })
const progress = await one.page.textContent('[data-testid="progress"]')
expect(/Question 1 of 5/.test(progress ?? ''), `008c: progress reads "${progress}"`)
const first = await fiveOf(one.page)
expect(new Set(first).size === 5, '008c: five different questions')
// T-PRACTICE-008b: after the fifth answer, the score, the reasons, the share card and (with a stub store of 20 rounds) the percentile.
expect(await one.page.isVisible('[data-testid="round-result"]'), '008b: the result shows')
expect(/\d of 5 right/.test((await one.page.textContent('[data-testid="round-result"]')) ?? ''), '008b: the score shows')
expect(await one.page.isVisible('[data-testid="share-card"]'), '008b: the share card shows')
expect(/40%/.test((await one.page.textContent('[data-testid="percentile"]')) ?? ''), '008b: the percentile shows from the stub')
expect(one.records.length === 1 && one.records[0].score >= 0 && /^week-\d{4}-w\d{2}$/.test(one.records[0].topic) && Object.keys(one.records[0]).length === 2, `008b: one score record with a topic and a score and nothing else: ${JSON.stringify(one.records)}`)
await one.page.reload({ waitUntil: 'networkidle' })
expect(await one.page.isVisible('[data-testid="round-result"]'), '008c: a reload keeps the result in this browser')
const again = await open(ctx1, undefined, '[data-testid="round-result"]')
await again.page.evaluate(() => localStorage.clear())
await again.page.reload({ waitUntil: 'networkidle' })
await again.page.waitForSelector('[data-testid="question"]')
const second = await fiveOf(again.page)
expect(JSON.stringify(second) === JSON.stringify(first), '008c: the same five in the same order after clearing storage')
const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const other = await open(ctx2)
expect(JSON.stringify(await fiveOf(other.page)) === JSON.stringify(first), '008c: a second visitor with empty storage gets the same five')

// T-PRACTICE-013a: the invitation on a phone.
const phone = await browser.newContext({ viewport: { width: 375, height: 800 } })
const p = await phone.newPage()
await p.goto(`${base}/practice/week`, { waitUntil: 'networkidle' })
expect(await p.isVisible('[data-testid="desktop-invitation"]'), '013a: the invitation shows at 375 pixels')
expect(!(await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)), '013a: no sideways scroll at 375 pixels')

await browser.close()
if (bad) process.exit(1)
console.log('quiz of the week page: all checks passed')
