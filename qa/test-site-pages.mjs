// T-SITE-003b (R-SITE-003) and T-SITE-004a (R-SITE-004): What's New and the manual.
//   node ../../qa/test-site-pages.mjs                                  the part that needs no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-site-pages.mjs   also the browser part (CHROME_PATH names a Chrome for Playwright)
// What's New: the list shows each entry newest first, each entry's page opens at /whats-new/<week>, every change links to
// a page that resolves, a correction is marked, and the footer holds the manual. The manual names both deployments
// and the copy into Gitea, and each install link points to a repository's README or installation guide on GitHub.
import { readFileSync } from 'node:fs'
import { newestChanges, sortEntries } from '../build/website/site-logic/weekly-changes/entries.mjs'
import { req } from './lib/website-modules.mjs'

const base = process.env.BASE_URL
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }

// Fixture: week 50 with one added, one changed and one corrected change; week 49 with one added.
const fixture = [
  { week: '2026-w50', from: '2026-12-07', to: '2026-12-13', title: 'Second', summary: 'Second week of the fixture.', changes: [
    { kind: 'added', title: 'A', text: 'a', href: '/a' }, { kind: 'changed', title: 'B', text: 'b', href: '/b' }, { kind: 'corrected', title: 'C', text: 'c', href: '/c' } ] },
  { week: '2026-w49', from: '2026-11-30', to: '2026-12-06', title: 'First', summary: 'First week of the fixture.', changes: [{ kind: 'added', title: 'D', text: 'd', href: '/d' }] },
]
expect(sortEntries(fixture)[0].week === '2026-w50', 'entries are newest first')
const three = newestChanges(fixture, '2026-12-01', 3)
expect(three.length === 3 && three[0].title === 'C' && three[0].correction === true, 'a correction comes first and is marked')
expect(newestChanges(fixture, '2026-12-10', 3).every((r) => r.week === '2026-w50'), 'a visit after week 49 sees only week 50')
expect(newestChanges(fixture, '2027-01-01', 3).length === 0, 'a visit after every entry sees none')
// A fixture that would fail if the order were taken from the file and not from the week: the list is given oldest first.
expect(sortEntries([...fixture].reverse())[0].week === '2026-w50', 'the order comes from the week, not from the file')

const real = JSON.parse(readFileSync(new URL('../build/website/site-logic/weekly-changes/changes.json', import.meta.url), 'utf8'))
for (const e of real) {
  expect(/^\d{4}-w\d{2}$/.test(e.week) && e.from <= e.to, `${e.week}: a week and a span of days that run forward`)
  expect(e.changes.length > 0 && e.changes.every((c) => ['added', 'changed', 'corrected', 'site'].includes(c.kind) && c.title && c.text && c.href.startsWith('/')), `${e.week}: each change has a kind, a title, a text and a site address`)
}

if (!base) {
  if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
  console.log('test:site-pages: the part that needs no server passes; no BASE_URL, so the browser part did not run')
  process.exit(0)
}

const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
try {
  const list = sortEntries(real)
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  await page.goto(`${base}/whats-new`, { waitUntil: 'networkidle' })
  const weeks = await page.$$eval('main section[id]', (l) => l.map((s) => s.id))
  expect(weeks.join() === list.map((e) => e.week).join(), `003b: the list shows the entries newest first (${weeks.join()})`)
  for (const e of list) {
    expect((await page.request.get(`${base}/whats-new/${e.week}`)).status() === 200, `003b: /whats-new/${e.week} answers 200`)
    for (const c of e.changes) {
      const rc = await page.request.get(base + c.href.split('#')[0])
      expect(rc.status() === 200, `003b: ${c.href} resolves (${rc.status()})`)
    }
  }
  expect((await page.request.get(`${base}/whats-new/2020-w01`)).status() === 404, '003b: an unknown week answers 404')
  const text = await page.textContent('main')
  for (const e of list) for (const c of e.changes.filter((x) => x.kind === 'corrected')) expect(text.includes('Correction') && text.includes(c.title), `003b: the correction "${c.title}" is marked`)
  await page.goto(`${base}/whats-new/${list[0].week}`, { waitUntil: 'networkidle' })
  expect((await page.$$('main h1')).length === 1, '003b: an entry page holds one title')
  const foot = await page.$$eval('footer a', (l) => l.map((a) => `${a.textContent.trim()}|${a.getAttribute('href')}`))
  expect(foot.includes('Manual|/manual') && !foot.includes("What's New|/whats-new"), "003b: the footer holds Manual; What's New is in the compact menu")

  await page.goto(`${base}/manual`, { waitUntil: 'networkidle' })
  // The manual's own main part: below 768 pixels the page shows an invitation (R-SITE-008) in a main part of its own.
  const m = (await page.textContent('main:not([data-testid="desktop-invitation"])')).toLowerCase()
  const heads = await page.$$eval('main:not([data-testid="desktop-invitation"]) h2', (h) => h.map((x) => x.textContent.trim()))
  expect(heads.indexOf('Basic Deployment') >= 0 && heads.indexOf('Full Deployment') > heads.indexOf('Basic Deployment'), `004a: Basic Deployment and Full Deployment are second-level headings, in order (${heads.join(' | ')})`)
  const old = ['two ways to deploy', 'the pak alone', 'the whole product'].filter((w) => m.includes(w))
  expect(old.length === 0, `004a: the old headings are gone (${old.join(', ')})`)
  const gitea = await page.$$eval('main a', (l) => l.map((a) => a.getAttribute('href')))
  expect(gitea.includes('https://about.gitea.com/products/gitea/'), '004a: Gitea links to its product page')
  const full = m.slice(m.indexOf('full deployment', m.indexOf('on this page') + 20))
  expect(full.indexOf('local git server with gitea') >= 0, '004a: Full Deployment begins with the Git server')
  const lic = m.indexOf('no licence'), step = m.indexOf('new migration')
  expect(lic >= 0 && m.includes("author's written permission") && m.includes('write to us') && step > lic, '004b: the missing licence, the permission and Write to us come before the first copy step')
  expect(m.includes('pull mirror') && m.includes('this repository will be a mirror'), '004a: the copy into Gitea is explained')
  expect(m.includes('fork of a public repository') && m.includes('always public'), '004a: the page says a fork of a public repository is public')
  expect(gitea.includes('https://github.com/e1-rahabok/agent-e2/blob/main/benchmark/models.md'), '004c: the page links to Agent E2 models.md')
  for (const name of ['gemma 4 31b', 'qwen3.8 27b', 'muse-glimmer 30b']) expect(m.includes(name), `004c: the model ${name} is named`)
  expect(m.includes('default: gemma 4 31b') && m.includes('alternative, muse-glimmer') && m.includes('alternative, qwen3.8'), '004c: the default model and the two alternatives are named')
  expect(m.includes('proxy_pass http://127.0.0.1:8080') && m.includes('set the policy before you create an instance') && m.includes('gitea:28.4.0'), '004c: the nginx file, the policy step and the Gitea tag are on the page')
  expect(!/git clone https:\/\/github\.com/.test(m) && /git clone https:\/\/<gitea-address>/.test(m), '004c: the clone steps read from the Gitea server, not from github.com')
  const ids = await page.$$eval('main h2[id], main h3[id]', (h) => h.map((x) => x.id))
  const hrefs = await page.$$eval('main a[href^="#"]', (l) => l.map((a) => a.getAttribute('href').slice(1)))
  expect(new Set(ids).size === ids.length && hrefs.length >= 9 && hrefs.every((h) => ids.includes(h)), `004e: every contents link reaches a heading with a unique id (${hrefs.filter((h) => !ids.includes(h)).join(',')})`)
  const t0 = Date.now(); const res = await page.request.get(`${base}/manual`); const html = await res.text(); const ms = Date.now() - t0
  console.log(`manual: ${html.length} bytes of HTML, answered in ${ms} ms`)
  expect(html.length < 150 * 1024 && ms < 1000, `004d: /manual is ${html.length} bytes and answered in ${ms} ms (limits 153600 bytes, 1000 ms)`)
  const installs = await page.$$eval('main table', (ts) => [...ts[ts.length - 1].querySelectorAll('tbody tr')].map((r) => r.querySelectorAll('td')[2]?.querySelector('a')?.getAttribute('href') ?? ''))
  const okLink = /^https:\/\/github\.com\/e1-rahabok\/[^/]+(\/blob\/main\/(docs\/installation-guide\/installation\.md|deploy\/README\.md)(#[a-z0-9-]+)?|#readme)$/
  expect(installs.length === 4 && installs.every((h) => okLink.test(h)), `004a: each install link points to a README or installation guide (${installs.join(' ')})`)
  // The same test fails on a page whose install link points elsewhere: the pattern refuses a link to a source file.
  expect(!okLink.test('https://github.com/e1-rahabok/agent-e2/blob/main/harness/knowledge_loader.py'), '004a: the link pattern refuses a source file')

  const phone = await browser.newPage({ viewport: { width: 375, height: 800 } })
  for (const path of ['/manual', '/whats-new']) {
    await phone.goto(`${base}${path}`, { waitUntil: 'networkidle' })
    const over = await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(over <= 0, `${path} at 375 pixels is no wider than the screen (${over} px over)`)
  }
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log("test:site-pages: What's New and the manual pass")
