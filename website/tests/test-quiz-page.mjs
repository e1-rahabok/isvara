// The quiz in a browser: T-PRACTICE-002b and T-PRACTICE-004a, and the practice page's links (T-PRACTICE-001a, in part).
//   BASE_URL=http://localhost:3000 CHROME_PATH=/opt/pw-browsers/chromium node tests/test-quiz-page.mjs
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL
if (!base) { console.error('test-quiz-page: set BASE_URL'); process.exit(2) }
const pool = JSON.parse(readFileSync('site-logic/practice/quiz-pool.json', 'utf8')).questions
const byText = new Map(pool.map((q) => [q.text, q]))
let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()
const cell = async (t, l) => { const e = await page.$(`[data-testid=cell-${t}-${l}]`); return { n: +(await e.getAttribute('data-n')), right: +(await e.getAttribute('data-right')), bg: await e.evaluate((x) => getComputedStyle(x).backgroundColor) } }

// the practice page links to the quiz and the mastery map
await page.goto(base + '/practice', { waitUntil: 'networkidle' })
const hrefs = await page.$$eval('main a', (as) => as.map((a) => a.getAttribute('href')))
expect(hrefs.includes('/practice/quiz') && hrefs.includes('/practice/mastery'), `001a: /practice must link to the quiz and the mastery map (got ${JSON.stringify(hrefs)})`)

// T-PRACTICE-002b: a round of 5 on CPU; answer the first one wrong; the correction and its link show; the link opens the Book at that section
await page.goto(base + '/practice/quiz', { waitUntil: 'networkidle' })
expect((await page.textContent('main')).includes('stay in this browser'), '004a: the quiz page must say the record stays in the browser')
await page.click('[data-testid=topic-cpu]')
await page.click('[data-testid=start]')
await page.waitForSelector('[data-testid=question]')
expect((await page.textContent('[data-testid=progress]')).includes('Question 1 of 5'), '002b: a round must have 5 questions')
const asked = []
let linkTested = false
for (let i = 0; i < 5; i++) {
  // Wait for the counter to reach this question before reading it: right after "next" the page can still show the one before, and the test would answer by the wrong key.
  await page.waitForFunction((n) => document.querySelector('[data-testid=progress]')?.textContent?.includes(`Question ${n} of 5`), i + 1)
  const text = await page.textContent('[data-testid=question]')
  const q = byText.get(text)
  expect(!!q, `002b: question ${i + 1} must come from the pool`)
  asked.push(q)
  // The first question that has a Book link is answered wrong, so its link can be followed; a question with no link shows none.
  const wrong = !linkTested && q.sources.book.length > 0
  if (wrong) linkTested = true
  const pick = wrong ? ['a', 'b', 'c', 'd'].find((k) => k !== q.correct) : q.correct
  await page.click(`[data-testid=option-${pick}]`)
  await page.click('[data-testid=confirm]')
  await page.waitForSelector('[data-testid=correction]')
  if (wrong) {
    const link = await page.$('[data-testid=book-link]')
    expect(!!link, '002b: a wrong answer must show a link to the Book')
    const href = await link.getAttribute('href')
    expect(/^\/read\/[^/]+\/[^/]+#.+/.test(href), `002b: the link must name a Book page and a section (got ${href})`)
    expect((await page.textContent('[data-testid=correction]')).includes(q.correction), '002b: the correction must show')
    const r = await page.request.get(base + href.split('#')[0])
    expect(r.status() === 200, `002b: the link's page must open (got ${r.status()})`)
  } else expect(!(await page.$('[data-testid=book-link]')), '002b: a right answer shows no Book link')
  await page.click('[data-testid=next]')
}
await page.waitForSelector('[data-testid=round-result]')
expect(linkTested, '002b: the round must hold a question with a Book link')
expect((await page.textContent('[data-testid=round-result]')).includes('4 of 5 right'), '002b: the result must read 4 of 5')
expect(new Set(asked.map((q) => q.id)).size === 5, '002b: a round must hold 5 different questions')
// a second round on the same topic avoids the first while the pool allows
await page.click('[data-testid=start]')
await page.waitForSelector('[data-testid=question]')
const second = []
for (let i = 0; i < 5; i++) { await page.waitForFunction((n) => document.querySelector('[data-testid=progress]')?.textContent?.includes(`Question ${n} of 5`), i + 1); second.push(byText.get(await page.textContent('[data-testid=question]'))?.id); await page.click('[data-testid=option-a]'); await page.click('[data-testid=confirm]'); await page.click('[data-testid=next]') }
expect(second.every((id) => !asked.some((q) => q.id === id)), '002b: a second round must avoid the questions of the first while the pool allows')

// T-PRACTICE-004a: the grid colours both cells, names the weak lens, survives a reload, and clears with the storage
const hist = [
  ...Array.from({ length: 5 }, (_, i) => ({ id: `s${i}`, topics: ['cpu'], lens: 'works', right: true })),
  ...Array.from({ length: 5 }, (_, i) => ({ id: `t${i}`, topics: ['cpu'], lens: 'measured', right: false })),
]
await page.evaluate((h) => localStorage.setItem('isvara:quiz', JSON.stringify({ history: h, seen: {} })), hist)
await page.goto(base + '/practice/mastery', { waitUntil: 'networkidle' })
const w = await cell('cpu', 'works'), m = await cell('cpu', 'measured'), blank = await cell('memory', 'works')
expect(w.n === 5 && w.right === 5 && m.n === 5 && m.right === 0, '004a: the cells must read 5 of 5 and 0 of 5')
expect(w.bg !== m.bg && w.bg !== 'rgba(0, 0, 0, 0)' && m.bg !== 'rgba(0, 0, 0, 0)', `004a: both answered cells must be coloured, and differently (got ${w.bg}, ${m.bg})`)
expect(blank.n === 0 && blank.bg === 'rgba(0, 0, 0, 0)', '004a: a cell with no answer must stay blank')
expect((await page.textContent('[data-testid=summary]')) === 'Strong in how CPU works, weak in how CPU is measured.', '004a: the summary must name the weak lens')
expect((await page.textContent('main')).includes('lives only in this browser'), '004a: the page must say the record lives only in the browser')
await page.reload({ waitUntil: 'networkidle' })
expect((await cell('cpu', 'works')).n === 5, '004a: a reload must keep the record')
await page.click('[data-testid=clear]')
expect((await cell('cpu', 'works')).n === 0 && !(await page.$('[data-testid=summary]')), '004a: clearing must empty the grid')
await page.reload({ waitUntil: 'networkidle' })
expect((await cell('cpu', 'works')).n === 0, '004a: after clearing, a reload must stay empty')

// no sideways scroll at 375 px (R-WS-... rule of every page)
const phone = await browser.newContext({ viewport: { width: 375, height: 800 } })
for (const p of ['/practice/quiz', '/practice/mastery']) {
  const pg = await phone.newPage(); await pg.goto(base + p, { waitUntil: 'networkidle' })
  expect(await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${p}: must not scroll sideways at 375 px`)
  await pg.close()
}
await browser.close()
if (bad) process.exit(1)
console.log('test-quiz-page: ok')
