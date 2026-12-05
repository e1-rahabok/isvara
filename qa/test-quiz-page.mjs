// The quiz in a browser: T-PRACTICE-010a, T-PRACTICE-010b, T-PRACTICE-014a, T-PRACTICE-015a, and T-CONTENT-026b (the question on screen equals its export text).
//   BASE_URL=http://localhost:3000 CHROME_PATH=/opt/pw-browsers/chromium node ../../qa/test-quiz-page.mjs
const { chromium } = req('playwright-core')
import { readExport, field } from '../build/website/scripts/lib/export-reader.mjs'
import { parseQuestion, quizSelection } from '../build/website/site-logic/practice/questions.mjs'
import { buildPool } from '../build/website/site-logic/practice/quizPool.mjs'
import { publishable } from '../build/website/site-logic/practice/quizData.mjs'
import { req } from './lib/website-modules.mjs'

const base = process.env.BASE_URL
if (!base) { console.error('test-quiz-page: set BASE_URL'); process.exit(2) }
const pool = quizSelection(readExport().questions).map((r) => ({ id: field(r, 'id'), ...parseQuestion(field(r, 'text')) }))
// The screen drops the fence lines, the single backticks and the dash of a list item (R-PRACTICE-013), so the comparison does the same.
const shown = (t) => t.replace(/^\s*```.*$/gm, ' ').replace(/`/g, '').replace(/^\s*[-*]\s+/gm, '').replace(/\s+/g, ' ').trim()
const byScenario = new Map(pool.map((q) => [shown(q.scenario), q]))
let fencedSeen = 0
let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }
const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } })
const page = await ctx.newPage()

// The architect's reading: the quiz makes no request to the gateway, Agent E2 or a model, and sends at most the one score record; the header's visits counter belongs to the shell.
const requests = []
const records = []
const STUB = { ok: true, percentile: 40 }
let stubbed = null
await page.route('**/api/quiz/score', async (route) => {
  records.push(JSON.parse(route.request().postData() ?? 'null'))
  await route.fulfill({ json: stubbed ?? { ok: false, percentile: null } })
})
// T-PRACTICE-015a and 015b: a stub that fails every request a quiz may not make. Only the page's own files (document, scripts, styles, images, fonts) go through. Of the
// data requests (fetch, XHR, beacons), only the score record and the shell's visits counter are allowed; any other, same origin or not (the gateway, Agent E2, /api/search),
// is recorded and aborted, and fails the test below.
// Next's link prefetch is let through: it asks for static pages, and the stub below proves a search, the gateway and Agent E2 are not.
const OWN_FILES = new Set(['document', 'script', 'stylesheet', 'image', 'font', 'media'])
await page.route('**/*', async (route) => {
  const r = route.request(); const u = new URL(r.url())
  const own = u.origin === new URL(base).origin
  if (own && (u.pathname === '/api/quiz/score' || u.pathname === '/api/visits')) return route.fallback()
  // Next's prefetch of a page a visible link leads to (a static page of the site, asked with an RSC header) and the site icon are the page's own files too.
  const h = r.headers()
  // Nothing under /api/ is ever a page's own file, whatever its type or headers; the score record and the visits counter were let through above.
  if (own && !u.pathname.startsWith('/api/') && (OWN_FILES.has(r.resourceType()) || h['next-router-prefetch'] || (h['rsc'] && r.method() === 'GET') || u.pathname === '/icon.svg')) return route.continue()
  requests.push(`${r.method()} ${own ? u.pathname : r.url()}`)
  return route.abort()
})

const waitFor = (n) => page.waitForFunction((k) => document.querySelector('[data-testid=progress]')?.textContent?.startsWith(`Question ${k} of`), n)
const current = async () => { const q = byScenario.get(shown(await page.innerText('[data-testid=question]'))); expect(!!q, 'the question on screen must equal a question of the export word for word')
  // T-PRACTICE-013b: a fenced block shows as monospace code with no fence marks, and the page stays inside its width
  expect(!/```/.test(await page.textContent('main')), '013b: no fence mark shows on the page')
  if (q && /^\s*```/m.test(q.scenario)) {
    const block = await page.$eval('[data-testid=question] pre', (el) => ({ ff: getComputedStyle(el).fontFamily, ws: getComputedStyle(el).whiteSpace, text: el.textContent }))
    expect(/mono/i.test(block.ff) && block.ws === 'pre', `013b: the code block is monospace and keeps its spaces (${block.ff}, ${block.ws})`)
    fencedSeen++
  }
  return q }
const tick = async (letters) => { for (const l of letters) await page.click(`[data-testid=option-${l}]`) }

await page.goto(base + '/practice/quiz', { waitUntil: 'networkidle' })
// 015b: the stub works: planted requests to the site's own search, the gateway and Agent E2 are caught, and the list is emptied before the round
await page.evaluate(() => Promise.allSettled([fetch('/api/search?q=cpu'), fetch('/api/search?q=cpu&rsc=1', { headers: { rsc: '1' } }), fetch('/api/search?q=cpu&img=1', { headers: { 'next-router-prefetch': '1' } }), new Promise((ok) => { const i = new Image(); i.onload = i.onerror = ok; i.src = '/api/search?q=cpu&as=image' }), fetch('https://ai-gateway.vercel.sh/v1/chat/completions', { method: 'POST', body: '{}' }), fetch('https://agent-e2.example/jobs', { method: 'POST', body: '{}' })]))
expect(requests.filter((r) => r.includes('/api/search')).length === 4 && requests.some((r) => r.includes('/api/search')) && requests.some((r) => r.includes('ai-gateway')) && requests.some((r) => r.includes('agent-e2')), `015b: the stub must catch four searches (plain, with an rsc header, with a prefetch header, as an image), a gateway and an Agent E2 request (got ${JSON.stringify(requests)})`)
requests.length = 0
expect((await page.textContent('.desktop-only main')).includes('stay in this browser'), '014a: the page must say the progress lives in this browser')
await page.click('[data-testid=start]')
await waitFor(1)
const total = +(/of (\d+)/.exec(await page.textContent('[data-testid=progress]'))[1])
const cpuCount = publishable(buildPool()).filter((x) => x.topic === 'vsphere/technology/cpu').length
expect(total === Math.min(10, cpuCount), `002: a round has 10 questions, or all of the topic's when it holds fewer (got ${total}, the topic holds ${cpuCount})`)

// T-PRACTICE-010a: tick a wrong set on question 1; the correct options and the reasons show; the answer is locked and counts wrong
let q = await current()
const letters = q.options.map((o) => o.letter)
const wrong = letters.find((l) => !q.answers.includes(l))
await tick([wrong])
await page.click('[data-testid=confirm]')
await page.waitForSelector('[data-testid=correction]')
expect(await page.$(`[data-testid=why-${wrong}]`) !== null, '010a: the reason why the ticked option is wrong must show')
for (const a of q.answers) expect(await page.$(`[data-testid=why-${a}]`) !== null && (await page.getAttribute(`[data-testid=option-${a}]`, 'data-state')) === 'correct', `010a: correct option ${a} must be marked with its reason`)
expect((await page.textContent('[data-testid=correction]')).includes('Not quite'), '010a: the answer counts as wrong')
const frozen = await page.getAttribute(`[data-testid=option-${letters.find((l) => l !== wrong)}]`, 'disabled')
expect(frozen !== null, '010a: after checking, the options can no longer be changed')
const link = await page.$('[data-testid=source-link]')
expect(!!link, '011: a knowledge file must be listed')
if (link) { const r = await page.request.get(base + (await link.getAttribute('href'))); expect(r.status() === 200, `011: the knowledge file page must open (got ${r.status()})`) }
await page.click('[data-testid=next]')

// T-PRACTICE-010b: tick exactly the correct options on question 2: right
await waitFor(2)
q = await current()
await tick(q.answers)
await page.click('[data-testid=confirm]')
await page.waitForSelector('[data-testid=correction]')
expect((await page.textContent('[data-testid=correction]')).includes('Right'), '010b: exactly the correct options count right')
await page.click('[data-testid=next]')

// one option too many is wrong; one option missing is wrong (exact match)
await waitFor(3)
q = await current()
const extra = letters.length && q.options.map((o) => o.letter).find((l) => !q.answers.includes(l))
await tick([...q.answers, extra])
await page.click('[data-testid=confirm]'); await page.waitForSelector('[data-testid=correction]')
expect((await page.textContent('[data-testid=correction]')).includes('Not quite'), '002: an extra option makes the answer wrong')
await page.click('[data-testid=next]')

// T-PRACTICE-014a: answer up to question 4, reload: question 5 shows, the answers are locked; clearing storage restarts
await waitFor(4)
q = await current()
await tick(q.answers); await page.click('[data-testid=confirm]'); await page.waitForSelector('[data-testid=correction]')
await page.reload({ waitUntil: 'networkidle' })
await waitFor(5)
expect(!!(await current()), '014a: after a reload the round continues at question 5')
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'networkidle' })
expect(!!(await page.$('[data-testid=start]')) && !(await page.$('[data-testid=question]')), '014a: clearing the site storage starts over')

// finish a round: right answers all the way; the result says so and says the percentile has too few rounds
await page.click('[data-testid=start]')
for (let i = 1; i <= total; i++) {
  await waitFor(i); const c = await current()
  await tick(c.answers); await page.click('[data-testid=confirm]'); await page.waitForSelector('[data-testid=correction]'); await page.click('[data-testid=next]')
}
await page.waitForSelector('[data-testid=round-result]')
expect((await page.textContent('[data-testid=round-result]')).includes(`${total} of ${total} right`), '002: the result reads all right')
expect((await page.textContent('[data-testid=percentile]')).includes('Too few'), '005: with no stored rounds the result says too few')
expect(records.length === 1 && Object.keys(records[0]).sort().join() === 'score,topic' && records[0].score === total && records[0].topic === 'vsphere/technology/cpu', `015a: exactly one score record with the topic and the score and nothing else (got ${JSON.stringify(records)})`)
expect((await page.textContent('[data-testid=share-card]')).includes(`${total} of ${total}`), '005: the share card shows the score')
expect(!(await page.$('a[href*=board]')), '005: no board of scores')
expect(requests.length === 0, `015a, 015b: a played round must make no request but the score record and the visits counter (got ${JSON.stringify(requests)})`)

// T-PRACTICE-005b: with a stub store holding 40%, a finished round shows the percentile
stubbed = STUB
await page.evaluate(() => localStorage.clear())
await page.reload({ waitUntil: 'networkidle' })
await page.click('[data-testid=start]')
for (let i = 1; i <= total; i++) { await waitFor(i); const c = await current(); await tick(c.answers); await page.click('[data-testid=confirm]'); await page.waitForSelector('[data-testid=correction]'); await page.click('[data-testid=next]') }
await page.waitForSelector('[data-testid=round-result]')
await page.waitForFunction(() => document.querySelector('[data-testid=percentile]')?.textContent?.includes('40%'))
expect((await page.textContent('[data-testid=share-card]')).includes('40%'), '005b: the share card shows the percentile')
expect(!(await page.$('[data-testid=desktop-invitation]:not([hidden])')) || !(await page.isVisible('[data-testid=desktop-invitation]')), '008b: no invitation at 1,280 px')

// T-PRACTICE-002b (chooser): the topics show with their question counts; a topic under 3 questions offers no round; the counts are the pool's own
{
  const per = {}
  for (const q of publishable(buildPool())) per[q.topic] = (per[q.topic] ?? 0) + 1
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'networkidle' })
  for (const [t, n] of Object.entries(per)) {
    const box = await page.$(`[data-testid="topic-${t}"]`)
    expect(n >= 3 ? !!box : !box, `002b: topic ${t} (${n} questions) must ${n >= 3 ? '' : 'not '}offer a round`)
    if (box && n >= 3) expect((await box.textContent()).includes(`${n} questions`), `002b: topic ${t} must show its ${n} questions`)
  }
  expect(!!(await page.$('[data-testid=small-topics]')), '002b: the topics with fewer than 3 questions are listed as having no round')
}

// T-PRACTICE-004a: answer the 5 CPU questions on how it works right and the 5 on how it is measured wrong; the mastery map colours both cells and names the weak lens;
// a reload keeps it; clearing the storage clears it
{
  const cpu = '[data-testid="topic-vsphere/technology/cpu"]'
  // the CPU round holds up to 10 published CPU questions; the how-it-works ones are answered right, the others wrong
  const published = publishable(buildPool()).filter((x) => x.topic === 'vsphere/technology/cpu')
  const lensOfId = new Map(published.map((x) => [x.id, x.lens]))
  const want = {}
  await page.goto(base + '/practice/quiz', { waitUntil: 'networkidle' })
  await page.click(`${cpu} [data-testid=start]`)
  const n = +(/of (\d+)/.exec(await page.textContent('[data-testid=progress]'))[1])
  expect(n === Math.min(10, published.length), `004a: the CPU round holds ${Math.min(10, published.length)} of the ${published.length} published CPU questions (got ${n})`)
  for (let i = 1; i <= n; i++) {
    await waitFor(i); const c = await current()
    const lens = lensOfId.get(c.id) ?? null
    const right = lens === 'works'
    if (lens) { want[lens] = want[lens] ?? { answered: 0, right: 0 }; want[lens].answered++; if (right) want[lens].right++ }
    await tick(right ? c.answers : [c.options.map((o) => o.letter).find((l) => !c.answers.includes(l))])
    await page.click('[data-testid=confirm]'); await page.waitForSelector('[data-testid=correction]'); await page.click('[data-testid=next]')
  }
  await page.waitForSelector('[data-testid=round-result]')
  await page.goto(base + '/practice/mastery', { waitUntil: 'networkidle' })
  const row = '[data-testid="row-vsphere/technology/cpu"]'
  for (const l of ['measured', 'works', 'fails', 'managed']) {
    const w = want[l] ?? { answered: 0, right: 0 }
    expect((await page.getAttribute(`${row} [data-testid=cell-${l}]`, 'data-answered')) === String(w.answered) && (await page.getAttribute(`${row} [data-testid=cell-${l}]`, 'data-right')) === String(w.right), `004a: the ${l} cell shows ${w.right} right of ${w.answered}`)
  }
  const say = async () => (await page.textContent('[data-testid=sentence]')).trim()
  expect((await say()) === 'Strong in how CPU works, weak in how CPU is measured.', `004a: the page names the weak lens (got ${await say()})`)
  await page.reload({ waitUntil: 'networkidle' })
  expect((await say()).startsWith('Strong in how CPU works'), '004a: a reload keeps the map')
  expect((await page.textContent('main')).includes('only in this browser'), '004a: the page says the record lives only in the browser')
  await page.evaluate(() => localStorage.clear()); await page.reload({ waitUntil: 'networkidle' })
  expect(!(await say()).startsWith('Strong'), '004a: clearing the site storage clears the map')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '004a: the map has no sideways scroll at 1,280 px')
}

// T-PRACTICE-013a (desktop part): the quiz in both themes, with one question answered; the screenshots are kept in SHOTS_DIR for review, and the two themes differ
{
  const { mkdirSync } = await import('node:fs'); const { tmpdir } = await import('node:os')
  const dir = process.env.SHOTS_DIR || `${tmpdir()}/quiz-shots`; mkdirSync(dir, { recursive: true })
  const bg = {}
  for (const theme of ['dark', 'light']) {
    await page.goto(base + '/practice/quiz', { waitUntil: 'networkidle' })
    await page.evaluate((t) => { localStorage.clear(); localStorage.setItem('iops:theme', t) }, theme)
    await page.reload({ waitUntil: 'networkidle' })
    await page.screenshot({ path: `${dir}/quiz-${theme}-topics.png` })
    await page.click('[data-testid=start]'); await waitFor(1)
    const c = await current(); await tick(c.answers); await page.click('[data-testid=confirm]'); await page.waitForSelector('[data-testid=correction]')
    await page.screenshot({ path: `${dir}/quiz-${theme}-answered.png` })
    bg[theme] = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    await page.goto(base + '/practice/mastery', { waitUntil: 'networkidle' })
    await page.screenshot({ path: `${dir}/mastery-${theme}.png` })
  }
  expect(bg.dark !== bg.light, `013a: the two themes must differ (got ${JSON.stringify(bg)})`)
  console.log(`screenshots in ${dir}`)
  await page.evaluate(() => localStorage.clear())
}

// T-PRACTICE-013a (part): at 375 px the invitation shows alone, with Copy link of the page's own address
const phone = await browser.newContext({ viewport: { width: 375, height: 800 }, permissions: ['clipboard-read', 'clipboard-write'] })
const pg = await phone.newPage(); await pg.goto(base + '/practice/quiz', { waitUntil: 'networkidle' })
expect(await pg.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '/practice/quiz must not scroll sideways at 375 px')
expect(await pg.isVisible('[data-testid=desktop-invitation]') && !(await pg.isVisible('[data-testid=start]')), '013a: at 375 px the invitation shows and the quiz does not')
await pg.click('[data-testid=invite-copy]')
expect((await pg.evaluate(() => navigator.clipboard.readText())) === base + '/practice/quiz', '008a: Copy link copies the page\'s own address')
const links = await pg.$$eval('[data-testid=desktop-invitation] a', (as) => as.map((a) => a.getAttribute('href')))
expect(links.length >= 3, '008a: the invitation links to the phone set')
{
  const m = await phone.newPage(); await m.goto(base + '/practice/mastery', { waitUntil: 'networkidle' })
  expect(await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), '/practice/mastery must not scroll sideways at 375 px')
}
await browser.close()
console.log(`013b: ${fencedSeen} question(s) with a fenced block seen in this run`)
if (bad) process.exit(1)
console.log('test-quiz-page: ok')
