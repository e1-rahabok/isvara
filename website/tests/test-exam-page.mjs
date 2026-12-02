// The exam in a browser: T-EXAM-001a, T-EXAM-003b, T-EXAM-004a, T-EXAM-005a, T-EXAM-005b, T-EXAM-006b, T-EXAM-007a, T-EXAM-007b, T-EXAM-013a, T-EXAM-014b, T-EXAM-015a, T-EXAM-016a.
//   BASE_URL=http://localhost:3000 CHROME_PATH=/opt/pw-browsers/chromium node tests/test-exam-page.mjs
// The record on finishing is answered by a stub in every test (page.route), so no store is needed and nothing is counted on a real site.
import { readFileSync, mkdirSync } from 'node:fs'
import { chromium } from 'playwright-core'

const base = process.env.BASE_URL
if (!base) { console.error('test-exam-page: set BASE_URL'); process.exit(2) }
const exam = JSON.parse(readFileSync('site-logic/practice/exam.json', 'utf8'))
const SHOTS = process.env.SHOTS_DIR || 'node_modules/.cache/exam-shots'
mkdirSync(SHOTS, { recursive: true })
let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const STUB = { ok: true, tooFew: false, n: 100, percent: 78 }

async function open(opts = {}) {
  const ctx = await browser.newContext({ viewport: opts.viewport ?? { width: 1280, height: 900 }, ...(opts.colorScheme ? { colorScheme: opts.colorScheme } : {}) })
  const page = await ctx.newPage()
  const posts = []
  await page.route('**/api/exam/score', async (route) => {
    posts.push(route.request().postData())
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(opts.stub ?? STUB) })
  })
  return { ctx, page, posts }
}
const goExam = async (page) => { await page.goto(base + '/exam', { waitUntil: 'networkidle' }); await page.waitForSelector('[data-testid=question]') }
const progress = (page) => page.textContent('[data-testid=progress]')
const right = (i) => exam.questions[i].correct
const wrongOf = (i) => ['a', 'b', 'c', 'd'].find((k) => k !== right(i))
async function answer(page, i, how) {
  if (how === 'skip') await page.click('[data-testid=skip]')
  else { await page.click(`[data-testid=option-${how === 'right' ? right(i) : wrongOf(i)}]`); await page.click('[data-testid=confirm]') }
}
const next = (page) => page.click('[data-testid=next]')

// T-EXAM-001a, T-EXAM-015a (first question)
{
  const { ctx, page } = await open()
  await page.goto(base + '/practice', { waitUntil: 'networkidle' })
  const hrefs = await page.$$eval('main a', (as) => as.map((a) => a.getAttribute('href')))
  const iExam = hrefs.indexOf('/exam'), i2am = hrefs.indexOf('/2am')
  expect(iExam >= 0 && i2am >= 0 && Math.abs(iExam - i2am) === 1, `001a: /practice must list /exam next to /2am (got ${JSON.stringify(hrefs)})`)
  await page.click('main a[href="/exam"]')
  await page.waitForSelector('[data-testid=question]')
  expect((await progress(page)).includes('Question 1 of 10'), '001a: following the link must show "Question 1 of 10"')
  expect((await page.textContent('main')).includes('Not a Broadcom or VMware certification.'), '015a: the sentence must show on the first question')
  expect((await page.textContent('main')).includes(exam.set), '002: the page must show the date of the set')
  expect((await page.textContent('main')).includes('stay in this browser and go when its data is cleared'), '016a: the page must say the progress lives in this browser')
  await ctx.close()
}

// T-EXAM-007b: the page shows the text of the data file (the file is the only source of the questions)
{
  const html = await (await fetch(base + '/exam')).text()
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;')
  expect(html.includes(esc(exam.questions[0].text)), '007b: /exam must show the text of question 1 as the data file holds it')
}

// T-EXAM-003b: skip all 10, finish
{
  const { ctx, page, posts } = await open()
  await goExam(page)
  for (let i = 0; i < 10; i++) { await answer(page, i, 'skip'); await next(page) }
  await page.waitForSelector('[data-testid=result-total]')
  expect((await page.textContent('[data-testid=result-total]')).trim() === '0 of 30', '003b: ten skips must show "0 of 30"')
  const c = await page.textContent('[data-testid=result-counts]')
  expect(/0 correct, 0 wrong, 10 unanswered/.test(c), `003b: the result must count 0 correct, 0 wrong, 10 unanswered (got "${c}")`)
  expect((await page.textContent('main')).includes('Not a Broadcom or VMware certification.'), '015a: the sentence must show on the result')
  expect(posts.length === 1 && JSON.parse(posts[0]).total === 0, '003b: one record with total 0 must be sent')
  await ctx.close()
}

// T-EXAM-004a: skip question 4
{
  const { ctx, page } = await open()
  await goExam(page)
  for (let i = 0; i < 3; i++) { await answer(page, i, 'right'); await next(page) }
  expect((await progress(page)).includes('Question 4 of 10'), '004a: question 4 must be on screen')
  await answer(page, 3, 'skip')
  expect(await page.isVisible('[data-testid=reasoning]'), '004a: skipping must show the reasoning')
  const dis = await page.$$eval('[data-testid^=option-]', (bs) => bs.map((b) => b.disabled))
  expect(dis.length === 4 && dis.every(Boolean), '004a: no option can be chosen after Skip')
  await next(page)
  expect((await progress(page)).includes('Question 5 of 10'), '004a: Next must open question 5')
  for (let i = 4; i < 10; i++) { await answer(page, i, 'right'); await next(page) }
  await page.waitForSelector('[data-testid=result-total]')
  const c = await page.textContent('[data-testid=result-counts]')
  expect(/9 correct, 0 wrong, 1 unanswered/.test(c), `004a: question 4 must count as unanswered (got "${c}")`)
  expect((await page.textContent('[data-testid=result-total]')).trim() === '27 of 30', '004a: 9 correct and 1 skipped must score 27')
  await ctx.close()
}

// T-EXAM-005a, T-EXAM-005b, T-EXAM-006b
{
  const { ctx, page } = await open()
  await goExam(page)
  // 005b: right on question 1 (followed by the source link, 006b, in a second page below)
  await answer(page, 0, 'right')
  const t1 = await page.textContent('[data-testid=reasoning]')
  expect(t1.includes('Correct') && t1.includes(exam.questions[0].options.find((o) => o.id === right(0)).why.slice(0, 30)), '005b: a right answer must show "Correct" and its explanation')
  // 006b: the first source link opens a section of the Book or a knowledge file
  const first = await page.$eval('[data-testid=reasoning] ul a', (a) => a.getAttribute('href'))
  const res = await page.request.get(base + first)
  expect(res.status() === 200, `006b: the first source link ${first} must open (got ${res.status()})`)
  const files = await page.$$eval('[data-testid=reasoning] ul a', (as) => as.map((a) => a.getAttribute('href')))
  expect(files.some((h) => h.startsWith('/read/')) && files.some((h) => h.startsWith('/knowledge/')), '006b/R-EXAM-006: the reasoning must link a section of the Book and a knowledge file')
  for (const h of files) expect((await page.request.get(base + h)).status() === 200, `006b: ${h} must open`)
  await next(page)
  // 005a: wrong on question 2
  expect((await progress(page)).includes('Question 2 of 10'), '005a: question 2 must be on screen')
  await answer(page, 1, 'wrong')
  const r2 = await page.textContent('[data-testid=reasoning]')
  const q2 = exam.questions[1]
  expect(r2.includes('Wrong') && r2.includes(q2.options.find((o) => o.id === right(1)).why.slice(0, 30)) && r2.includes(q2.options.find((o) => o.id === wrongOf(1)).why.slice(0, 30)), '005a: a wrong answer must show the correct option\'s explanation and the chosen option\'s')
  expect((await page.getAttribute(`[data-testid=option-${right(1)}]`, 'aria-pressed')) === 'false' && (await page.textContent(`[data-testid=option-${right(1)}]`)).includes('correct'), '005a: the correct option must be marked')
  const third = ['a', 'b', 'c', 'd'].find((k) => k !== right(1) && k !== wrongOf(1))
  await page.click(`[data-testid=option-${third}]`, { force: true, timeout: 1000 }).catch(() => {})
  expect((await page.getAttribute(`[data-testid=option-${wrongOf(1)}]`, 'aria-pressed')) === 'true' && (await page.getAttribute(`[data-testid=option-${third}]`, 'aria-pressed')) === 'false', '005a: clicking another option after confirming must change nothing')
  await next(page)
  for (let i = 2; i < 10; i++) { await answer(page, i, 'skip'); await next(page) }
  await page.waitForSelector('[data-testid=result-counts]')
  const c = await page.textContent('[data-testid=result-counts]')
  expect(/1 correct, 1 wrong, 8 unanswered/.test(c), `005a: question 2 must count as wrong (got "${c}")`)
  expect((await page.textContent('[data-testid=result-total]')).trim() === '2 of 30', '005a: 1 right and 1 wrong must score 3 − 1 = 2')
  await ctx.close()
}

// T-EXAM-007a, T-EXAM-014b, T-EXAM-015a (card): the whole exam, all right, with the network recorded
{
  const { ctx, page, posts } = await open()
  const seen = []
  await goExam(page)
  page.on('request', (r) => { const u = new URL(r.url()); if (u.origin === new URL(base).origin && !u.pathname.startsWith('/_next/') && !u.searchParams.has('_rsc') && r.resourceType() !== 'websocket') seen.push(`${r.method()} ${u.pathname}`) })
  for (let i = 0; i < 10; i++) { await answer(page, i, 'right'); await next(page) }
  await page.waitForSelector('[data-testid=share-card]')
  await page.waitForFunction(() => document.querySelector('[data-testid=result-percentile]')?.textContent?.includes('78%'))
  expect(seen.length === 1 && seen[0] === 'POST /api/exam/score', `007a: the only request after the page loads must be the one record (got ${JSON.stringify(seen)})`)
  expect(posts.length === 1 && JSON.stringify(Object.keys(JSON.parse(posts[0])).sort()) === '["set","total"]' && JSON.parse(posts[0]).total === 30 && JSON.parse(posts[0]).set === exam.set, `007a: the record must hold the date and the total 30 and nothing else (got ${posts[0]})`)
  const src = decodeURIComponent((await page.getAttribute('[data-testid=share-card]', 'src')).replace(/^data:image\/svg\+xml;charset=utf-8,/, ''))
  for (const need of ['>30<', 'out of 30', exam.set, '78%', 'Not a Broadcom or VMware certification.']) expect(src.includes(need), `014b/015a: the share card must hold "${need}"`)
  expect(!/font-size="26"/.test(src), '014b: the card must hold no name unless one is typed')
  await page.fill('[data-testid=card-name]', 'Sam')
  const src2 = decodeURIComponent((await page.getAttribute('[data-testid=share-card]', 'src')).replace(/^data:image\/svg\+xml;charset=utf-8,/, ''))
  expect(src2.includes('>Sam<'), '014b: a typed name must appear on the card')
  // reload: the finished exam shows again and sends no second record
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid=result-total]')
  expect(posts.length === 1, `007a: a reload of a finished exam must not send a second record (got ${posts.length})`)
  await ctx.close()
}

// 014: with too few finished exams, the result says so
{
  const { ctx, page } = await open({ stub: { ok: true, tooFew: true, n: 3 } })
  await goExam(page)
  for (let i = 0; i < 10; i++) { await answer(page, i, 'skip'); await next(page) }
  await page.waitForSelector('[data-testid=result-percentile]')
  await page.waitForTimeout(300)
  expect((await page.textContent('[data-testid=result-percentile]')).includes('Too few have taken this set to compare'), '014: with fewer than 20 the result must say too few have taken the set')
  await ctx.close()
}

// T-EXAM-016a: answer 4, reload, then clear the storage
{
  const { ctx, page } = await open()
  await goExam(page)
  for (let i = 0; i < 4; i++) { await answer(page, i, 'right'); await next(page) }
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForFunction(() => document.querySelector('[data-testid=progress]')?.textContent?.includes('Question 5 of 10'))
  // answers 1 to 4 locked: go back by reviewing is not offered, so read the stored answers
  const stored = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith('isvara:exam:')).map((k) => JSON.parse(localStorage.getItem(k)).answers))
  expect(stored.length === 1 && Object.keys(stored[0]).length === 4, `016a: four answers must be kept (got ${JSON.stringify(stored)})`)
  await page.evaluate(() => localStorage.clear())
  await page.reload({ waitUntil: 'networkidle' })
  await page.waitForSelector('[data-testid=progress]')
  expect((await progress(page)).includes('Question 1 of 10'), '016a: after clearing the storage, question 1 must show')
  await ctx.close()
}

// T-EXAM-013a: both themes at desktop width with one question answered, and the invitation at 375 pixels (screenshots kept)
for (const theme of ['dark', 'light']) {
  const { ctx, page } = await open({ colorScheme: theme })
  await page.addInitScript((t) => { try { localStorage.setItem('iops:theme', t) } catch {} }, theme)
  await goExam(page)
  await answer(page, 0, 'right')
  await page.screenshot({ path: `${SHOTS}/exam-${theme}.png` })
  expect(await page.isVisible('[data-testid=question]'), `013a: the exam must show in the ${theme} theme`)
  await ctx.close()
}
{
  const { ctx, page } = await open({ viewport: { width: 375, height: 800 } })
  await page.goto(base + '/exam', { waitUntil: 'networkidle' })
  expect(await page.isVisible('text=The exam is built for a desktop') && !(await page.isVisible('[data-testid=question]')), '013a: at 375 pixels the invitation must show, not the questions')
  const wide = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)
  expect(!wide, '013a: at 375 pixels the page must not scroll sideways')
  await page.screenshot({ path: `${SHOTS}/exam-375.png` })
  await ctx.close()
}

await browser.close()
if (bad) { console.error(`test-exam-page: ${bad} failure(s)`); process.exit(1) }
console.log('test-exam-page: ok')
