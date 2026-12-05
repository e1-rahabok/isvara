// Tests of the daily question (R-PRACTICE-006, with the question source of R-PRACTICE-009):
//   T-PRACTICE-006a  the question of a UTC day is the same in two runs and differs on the next day
//   T-PRACTICE-006c  the pool is Agent E2's short Level 4 questions from the export, no copy is kept, and a question counts right only on the exact set
//   T-PRACTICE-006b  (with BASE_URL, stub store) answer it: the result and the share show, a reload keeps the answer and counts it once
//   T-PRACTICE-006e  (with BASE_URL) a fenced block of the question shows as a code block: monospace, spaces kept, no fence marks, no sideways scroll at 375 pixels
//   T-PRACTICE-006d  (with BASE_URL) the tally takes an answer only for today's UTC day, and only a true or false
// Run: node ../../qa/test-daily-question.mjs      BASE_URL=http://localhost:3000 node ../../qa/test-daily-question.mjs   (CHROME_PATH names a Chrome)
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { readExport } from '../build/website/scripts/lib/export-reader.mjs'
import { dailyPool, dayDate, questionOfDay, shareLine, utcDay } from '../build/website/site-logic/practice/dailyQuestion.mjs'
import { isRight, parseQuestion, quizSelection } from '../build/website/site-logic/practice/questions.mjs'
import { req } from './lib/website-modules.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const records = readExport().questions
const pool = dailyPool(records)
const day = (iso) => utcDay(new Date(`${iso}T12:00:00Z`))
const flat = (t) => t.replace(/\s+/g, ' ').trim()
const lines = (t) => t.split(/\r?\n/).filter((l) => !/^\s*```/.test(l)).map((l) => flat(l.replace(/^\s*[-*]\s+/, '').replace(/`/g, ''))).filter(Boolean)

// T-PRACTICE-006a
const a = questionOfDay(pool, day('2026-12-01'))
const b = questionOfDay(pool, day('2026-12-01'))
const c = questionOfDay(pool, day('2026-12-02'))
expect(a.id === b.id, '006a: 2026-12-01 gives the same question in two runs')
expect(a.id !== c.id, '006a: 2026-12-02 gives another question')
expect(questionOfDay(pool, utcDay(new Date('2026-12-01T00:00:00Z'))).id === questionOfDay(pool, utcDay(new Date('2026-12-01T23:59:59Z'))).id, '006a: the whole UTC day gives one question')
expect(questionOfDay(pool, utcDay(new Date('2026-12-02T00:00:00Z'))).id === c.id, '006a: the question changes at 00:00 UTC')
const ids = new Set(Array.from({ length: pool.length }, (_, i) => questionOfDay(pool, i).id))
expect(ids.size === pool.length, '006a: a run of days as long as the pool asks every question once')
let threw = false
try { questionOfDay([], 1) } catch { threw = true }
expect(threw, '006a: an empty pool fails and is never shown as a question')
expect(dayDate(day('2026-12-01')) === '2026-12-01', '006a: the date of a day number')
expect(shareLine({ answered: 12, right: 7 }) === '7 of 12 visitors got it right today (58%).', `006a: the share line (${shareLine({ answered: 12, right: 7 })})`)
expect(shareLine({ answered: 0, right: 0 }) === null, '006a: no answers, no share line')

// T-PRACTICE-006c (and T-PRACTICE-009a for this source): the pool is Agent E2's short Level 4 questions, and no copy of them is kept here.
expect(!existsSync('book/daily-pool.json') && !existsSync('scripts/gen-daily-pool.mjs'), "006c: no pool of the site's own is kept (R-PRACTICE-009)")
expect(pool.length >= 20, `006c: the pool holds ${pool.length} questions`)
expect(pool.length === quizSelection(records).length, "006c: the pool is the quiz's selection and nothing else")
const byId = new Map(records.map((r) => [r.id, r]))
for (const r of pool) {
  const where = `006c: question "${r.id}"`
  expect(byId.get(r.id) === r, `${where} is a question of the export`)
  expect(!r.cites_no_file && r.knowledge.length > 0, `${where} cites a knowledge file`)
  expect(r.scenario_words <= 100 && r.longest_option_words <= 25, `${where} is short (${r.scenario_words} words, longest option ${r.longest_option_words})`)
  const q = parseQuestion(r.text)
  expect(q.options.length === r.options && q.answers.length === r.correct && q.answers.every((l) => q.options.some((o) => o.letter === l)), `${where} has ${r.options} options and ${r.correct} right ones that exist`)
  expect(q.scenario.length > 0 && q.explanation.length > 0, `${where} has a scenario and an explanation`)
}
// Exact match: ticking part of the right set, or the right set and one more, is wrong.
expect(isRight(['A', 'C'], ['C', 'A']) && !isRight(['A', 'C'], ['A']) && !isRight(['A', 'C'], ['A', 'B', 'C']) && !isRight(['A'], []), '006c: a question counts right only on the exact set')

// Pages and the tally of a running build.
// The page for one question: `todays` is the record the page at `base` must show. `label` names the run in a failure.
async function pageTest(browser, base, todays, label) {
    const expect = (ok, what) => { if (!ok) problems.push(`${what} [${label}]`) }
    const today = utcDay()
    const tq = parseQuestion(todays.text)
    // The stub store keeps the two counters of today, as the real one does.
    const store = { answered: 11, right: 7, posts: [] }
    const stub = async (route) => {
      const req = route.request()
      if (req.method() === 'POST') {
        const body = JSON.parse(req.postData() ?? '{}')
        store.posts.push(body)
        store.answered += 1
        if (body.right) store.right += 1
      }
      await route.fulfill({ json: { ok: true, answered: store.answered, right: store.right } })
    }
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
    await ctx.route('**/api/daily**', stub)
    const page = await ctx.newPage()
    await page.goto(`${base}/practice/daily`, { waitUntil: 'networkidle' })
    const text = flat((await page.textContent('main')) ?? '')
    expect(lines(tq.scenario).every((l) => text.includes(l)), '006b: the page shows the scenario and the question word for word')
    expect(tq.options.every((o) => text.includes(flat(o.text.replace(/`/g, "")))), '006b: the page shows every option word for word')
    expect((await page.$$('[data-option]')).length === tq.options.length, `006b: ${tq.options.length} options`)
    expect(!(await page.$('[data-result]')), '006b: no result before an answer')
    expect(await page.$eval('[data-check]', (el) => el.disabled), '006b: nothing can be checked before an option is ticked')
    // A wrong answer: the right set with one right option left out, or one wrong option when only one is right.
    const partial = tq.answers.slice(1)
    const wrongPick = partial.length ? partial : [tq.options.find((o) => !tq.answers.includes(o.letter)).letter]
    for (const l of wrongPick) await page.click(`[data-option="${l}"]`)
    await page.click('[data-check]')
    // The share shows at once from the first read of the tally; wait until it holds the answer just counted.
    await page.waitForFunction(() => /7 of 12 visitors/.test(document.querySelector('[data-share]')?.textContent ?? ''), null, { timeout: 15000 }).catch(() => {})
    const result = flat((await page.textContent('[data-result]')) ?? '')
    expect(result.includes('Not quite.'), '006b: a part of the right set is not right (exact match)')
    expect(result.includes(`The right options: ${tq.answers.join(', ')}.`), '006b: a wrong answer shows the right options')
    expect(flat((await page.textContent('[data-share]')) ?? '').includes('7 of 12 visitors'), `006b: the share shows with the answer counted (${await page.textContent('[data-share]')})`)
    expect(lines(tq.explanation).every((l) => result.includes(l)), '006b: the explanation shows word for word')
    for (const l of tq.answers) expect((await page.getAttribute(`[data-option="${l}"]`, 'data-state')) === 'right', `006b: option ${l} is marked right`)
    const link = await page.$eval('[data-result] a', (el) => el.getAttribute('href'))
    expect(link === `/knowledge/${todays.knowledge[0].id}`, `006b: the result links to the knowledge file the question rests on (${link})`)
    expect(store.posts.length === 1 && store.posts[0].day === today && store.posts[0].right === false, '006b: one answer is sent, for today')
    await page.reload({ waitUntil: 'networkidle' })
    expect(!!(await page.$('[data-result]')) && store.posts.length === 1, '006b: a reload keeps the answer and counts it once')
    expect(await page.$$eval('[data-option]', (l) => l.every((el) => el.disabled)), '006b: the options stay closed after an answer')
    const fenced = /^\s*```/m.test(tq.scenario)
    expect(!/```/.test(text), '006e: no fence marks show on the page')
    if (fenced) {
      const block = await page.$eval('[data-scenario] pre', (el) => ({ ff: getComputedStyle(el).fontFamily, ws: getComputedStyle(el).whiteSpace, text: el.textContent }))
      expect(/mono/i.test(block.ff), `006e: the code block is monospace (${block.ff})`)
      expect(block.ws === 'pre', `006e: the code block keeps its whitespace (${block.ws})`)
      const want = tq.scenario.split(/\r?\n/).slice(1 + tq.scenario.split(/\r?\n/).findIndex((l) => /^\s*```/.test(l))).filter((l) => !/^\s*```/.test(l))
      expect(block.text.split('\n')[0] === want[0] && block.text.split('\n').length >= 2, '006e: the code block holds its lines as written')
    }
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(wide <= 0, '006b: no sideways scroll at 1,280 pixels')
    // A new visitor with exactly the right set: the right count moves too.
    const other = await browser.newContext({ viewport: { width: 375, height: 800 } })
    await other.route('**/api/daily**', stub)
    const p2 = await other.newPage()
    await p2.goto(`${base}/practice/daily`, { waitUntil: 'networkidle' })
    for (const l of tq.answers) await p2.click(`[data-option="${l}"]`)
    await p2.click('[data-check]')
    await p2.waitForFunction(() => /8 of 13 visitors/.test(document.querySelector('[data-share]')?.textContent ?? ''), null, { timeout: 15000 }).catch(() => {})
    expect(((await p2.textContent('[data-result]')) ?? '').startsWith('Right.'), '006b: exactly the right set says right')
    expect(flat((await p2.textContent('[data-share]')) ?? '').includes('8 of 13 visitors'), `006b: the right answer moves both counters (${await p2.textContent('[data-share]')})`)
    expect((await p2.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)) <= 0, '006b: no sideways scroll at 375 pixels')
    expect(!fenced || (await p2.$eval('[data-scenario] pre', (el) => el.getBoundingClientRect().right <= 375)), '006e: the code block stays inside the 375 pixel screen')

}

const base = process.env.BASE_URL
if (base) {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  try {
    const today = utcDay()
    await pageTest(browser, base, questionOfDay(pool, utcDay()), 'today')
    // A second build serves a question with several right options, whatever the day's question is (the exact-match rule needs one every day).
    const multi = pool.find((r) => r.correct > 1)
    const port = 4600
    const env = { ...process.env, DAILY_QUESTION_ID: multi.id, BOTID_DEVELOPMENT: '1', VERCEL_ENV: 'preview' }
    const srv = spawn('npx', ['next', 'start', '-p', String(port)], { env, stdio: 'ignore' })
    try {
      for (let i = 0; i < 60; i++) { if (await fetch(`http://127.0.0.1:${port}/robots.txt`).then((r) => r.ok).catch(() => false)) break; await new Promise((r) => setTimeout(r, 1000)) }
      await pageTest(browser, `http://127.0.0.1:${port}`, multi, 'several right options')
    } finally { srv.kill() }
    // A third build serves a question with a fenced block, so T-PRACTICE-006e runs whatever the day's question is.
    const fencedQ = pool.find((r) => /^\s*```/m.test(parseQuestion(r.text).scenario))
    expect(!!fencedQ, '006e: the pool holds a question with a fenced block')
    const srv2 = spawn('npx', ['next', 'start', '-p', String(port + 1)], { env: { ...env, DAILY_QUESTION_ID: fencedQ.id }, stdio: 'ignore' })
    try {
      for (let i = 0; i < 60; i++) { if (await fetch(`http://127.0.0.1:${port + 1}/robots.txt`).then((r) => r.ok).catch(() => false)) break; await new Promise((r) => setTimeout(r, 1000)) }
      await pageTest(browser, `http://127.0.0.1:${port + 1}`, fencedQ, 'fenced block')
    } finally { srv2.kill() }

    // T-PRACTICE-006d: the tally itself, with no stub.
    const post = (body) => fetch(`${base}/api/daily`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })
    expect((await post({ day: today - 1, right: true })).status === 400, '006d: yesterday takes no answer')
    expect((await post({ day: today + 1, right: true })).status === 400, '006d: tomorrow takes no answer')
    expect((await post({ day: today, right: 'yes' })).status === 400, '006d: only true or false is an answer')
    expect((await fetch(`${base}/api/daily?day=abc`)).status === 400, '006d: a day that is no number is refused')
    const ok = await post({ day: today, right: true })
    expect(ok.status === 200, '006d: today takes an answer (with no store the reply is {ok:false}, never an error)')
  } finally {
    await browser.close()
  }
} else console.log('test:daily: no BASE_URL; the page and tally tests are not run')

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:daily: the day rule and the pool pass' + (base ? ', and the page and tally pass' : ''))
