// Tests of the daily question (R-PRACTICE-006, and the pool's rules of R-PRACTICE-003):
//   T-PRACTICE-006a  the question of a UTC day is the same in two runs and differs on the next day
//   T-PRACTICE-006c  every question of the pool is well formed, and the pool follows the export (a changed or missing file fails and names the question)
//   T-PRACTICE-006b  (with BASE_URL, stub store) answer it: the result and the share show, a reload keeps the answer and counts it once
//   T-PRACTICE-006d  (with BASE_URL) the tally takes an answer only for today's UTC day, and only a true or false
// Run: node tests/test-daily-question.mjs      BASE_URL=http://localhost:3000 node tests/test-daily-question.mjs   (CHROME_PATH names a Chrome)
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { EXPORT_DIR } from '../scripts/lib/export-reader.mjs'
import { dayDate, questionOfDay, shareLine, utcDay } from '../site-logic/practice/dailyQuestion.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const pool = JSON.parse(readFileSync('book/daily-pool.json', 'utf8'))
const day = (iso) => utcDay(new Date(`${iso}T12:00:00Z`))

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

// T-PRACTICE-006c: every question.
expect(pool.length >= 100, `006c: the pool holds ${pool.length} questions`)
// A wrong option that comes back in many questions can be dropped without reading the saying (the why of R-PRACTICE-006).
const offered = new Map()
for (const q of pool) q.options.forEach((o, i) => { if (i !== q.answer) offered.set(o, (offered.get(o) ?? 0) + 1) })
const [often, times] = [...offered.entries()].sort((x, y) => y[1] - x[1])[0]
expect(times <= Math.ceil(pool.length * 0.05), `006c: a wrong option comes back in ${times} of ${pool.length} questions, over 5 percent ("${often.slice(0, 60)}")`)
expect(pool.every((q) => q.options.every((o) => !/^V(SAN|Center|Sphere|Motion|GPU|Vols)\b/.test(o))), '006c: a product name that starts with v keeps it lower-case')
for (const q of pool) {
  const where = `006c: question "${q.id}"`
  expect(q.options.length === 4 && new Set(q.options.map((o) => o.toLowerCase())).size === 4, `${where} has four different options`)
  expect(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4, `${where} has one right option`)
  expect(!q.options.some((o) => /`|\b[a-z0-9-]+\/[a-z0-9-]+\//.test(o)) && !/`/.test(q.claim), `${where} shows no code name or file path`)
  expect(q.files.some((f) => f.id === q.id), `${where} names its own file`)
}

// The pool follows the export: the real one passes; a fixture with a changed fingerprint, and one with a missing file, fail and name the question.
const real = spawnSync('node', ['scripts/gen-daily-pool.mjs', '--check'], { encoding: 'utf8' })
expect(real.status === 0, `006c: the pool follows the export (${real.stderr.trim()})`)
const copy = mkdtempSync(join(tmpdir(), 'export-'))
cpSync(EXPORT_DIR, copy, { recursive: true })
const recFile = join(copy, 'ai-knowledge/records.json')
const recs = JSON.parse(readFileSync(recFile, 'utf8'))
const target = pool[0].id
const rec = recs.records.find((r) => r.id === target)
rec.fingerprint = `${rec.fingerprint.slice(0, -1)}${rec.fingerprint.endsWith('0') ? '1' : '0'}`
writeFileSync(recFile, JSON.stringify(recs))
const changed = spawnSync('node', ['scripts/gen-daily-pool.mjs', '--check', '--export', copy], { encoding: 'utf8' })
expect(changed.status !== 0 && changed.stderr.includes(`file "${target}" has changed`) && changed.stderr.includes(`question "${target}"`), `006c: a changed file fails and names the question (${changed.status}, ${changed.stderr.slice(0, 200)})`)
recs.records = recs.records.filter((r) => r.id !== target)
writeFileSync(recFile, JSON.stringify(recs))
const missing = spawnSync('node', ['scripts/gen-daily-pool.mjs', '--check', '--export', copy], { encoding: 'utf8' })
expect(missing.status !== 0 && missing.stderr.includes(`file "${target}" no longer exists`), `006c: a missing file fails and names it (${missing.status}, ${missing.stderr.slice(0, 200)})`)

// Pages and the tally of a running build.
const base = process.env.BASE_URL
if (base) {
  const { chromium } = await import('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  try {
    const today = utcDay()
    const todays = questionOfDay(pool, today)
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
    const text = (await page.textContent('main')) ?? ''
    expect(text.includes(todays.claim), '006b: the page asks the question of today')
    expect((await page.$$('[data-option]')).length === 4, '006b: four options')
    expect(!(await page.$('[data-result]')), '006b: no result before an answer')
    const wrongIndex = [0, 1, 2, 3].find((i) => i !== todays.answer)
    await page.click(`[data-option="${wrongIndex}"]`)
    await page.waitForSelector('[data-share]')
    expect(((await page.textContent('[data-result]')) ?? '').includes('Not quite.'), '006b: a wrong answer says so')
    expect(((await page.textContent('[data-result]')) ?? '').includes(todays.options[todays.answer]), '006b: a wrong answer shows the right reading')
    expect(((await page.textContent('[data-share]')) ?? '').includes('7 of 12 visitors'), `006b: the share shows with the answer counted (${await page.textContent('[data-share]')})`)
    expect(await page.getAttribute(`[data-option="${todays.answer}"]`, 'data-state') === 'right', '006b: the right option is marked')
    expect(await page.$eval('[data-result] a', (a) => a.getAttribute('href')) === `/knowledge/${todays.id}`, '006b: the result links to the file that holds the reading')
    expect(store.posts.length === 1 && store.posts[0].day === today && store.posts[0].right === false, '006b: one answer is sent, for today')
    await page.reload({ waitUntil: 'networkidle' })
    expect(!!(await page.$('[data-result]')) && store.posts.length === 1, '006b: a reload keeps the answer and counts it once')
    expect((await page.$$eval('[data-option]', (l) => l.every((b) => b.disabled))), '006b: the options stay closed after an answer')
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(wide <= 0, '006b: no sideways scroll at 1,280 pixels')
    // A new visitor with the right answer: the right count moves too.
    const other = await browser.newContext({ viewport: { width: 375, height: 800 } })
    await other.route('**/api/daily**', stub)
    const p2 = await other.newPage()
    await p2.goto(`${base}/practice/daily`, { waitUntil: 'networkidle' })
    await p2.click(`[data-option="${todays.answer}"]`)
    await p2.waitForSelector('[data-share]')
    expect(((await p2.textContent('[data-result]')) ?? '').startsWith('Right.'), '006b: the right answer says so')
    expect(((await p2.textContent('[data-share]')) ?? '').includes('8 of 13 visitors'), `006b: the right answer moves both counters (${await p2.textContent('[data-share]')})`)
    expect(await p2.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0, '006b: no sideways scroll at 375 pixels')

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
