// T-SITE-001a, T-SITE-008a, T-SITE-008b, T-SITE-008c (R-SITE-001, R-SITE-008) and T-PRACTICE-001a (R-PRACTICE-001): the header and menu, the phone menu, the invitation, and Practice.
//   BASE_URL=http://localhost:3000 CHROME_PATH=/opt/pw-browsers/chromium node ../../qa/test-menu.mjs
// With no BASE_URL the test runs nothing. It reads the build only through the browser, and asks the disk which pages exist, so a link to a page that is not built is a failure.
import { existsSync } from 'node:fs'
import { INVITATIONS } from '../build/website/site-logic/common/invitations.mjs'
import { req } from './lib/website-modules.mjs'

const base = process.env.BASE_URL
if (!base) { console.log('test:menu: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const built = (a) => existsSync(new URL(`../build/website/app/${['(about)', '(asking)', '(practice)', '(reading)', '(tools)', ''].map((g) => `${g}${g ? '/' : ''}${a.replace(/^\//, '')}/page.tsx`).find((f) => existsSync(new URL(`../build/website/app/${f}`, import.meta.url))) ?? 'none/page.tsx'}`, import.meta.url))
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const texts = (page, sel) => page.$$eval(sel, (l) => l.map((a) => [a.textContent.trim(), a.getAttribute('href')]))
const visible = async (page, sel) => page.$$eval(sel, (l) => l.filter((e) => e.getClientRects().length).map((a) => [a.textContent.replace(/[→↗]$/, '').trim(), a.getAttribute('href')]))
try {
  // T-SITE-001a, at 1,440 pixels: the entries in order, each a link.
  const wide = await browser.newPage({ viewport: { width: 1440, height: 900 } })
  await wide.goto(base + '/', { waitUntil: 'networkidle' })
  const head = (await visible(wide, 'header nav a')).map(([t]) => t)
  expect(head.join('|') === "Read|Ask|Applications|Practice|Tools|Downloads", `001a: the header's entries (${head.join('|')})`)
  const hrefs = Object.fromEntries(await visible(wide, 'header nav a'))
  expect(hrefs.Read === '/learn' && hrefs.Ask === '/ask' && hrefs.Applications === '/applications' && hrefs.Practice === '/practice' && hrefs.Tools === '/tools' && hrefs.Downloads === '/download', '001a: each entry opens its page')
  expect(await wide.locator('header button:visible').count() >= 2, '001a: the header keeps search and the theme switch')
  // No sideways scroll at 1,300 pixels, where the wide header first shows, and at 1,340.
  for (const w of [1300, 1340]) {
    await wide.setViewportSize({ width: w, height: 900 })
    await wide.goto(base + '/', { waitUntil: 'networkidle' })
    const over = await wide.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(over <= 0, `001a: no sideways scroll at ${w} pixels (${over} px)`)
  }
  await wide.setViewportSize({ width: 1440, height: 900 })
  // T-SITE-001a, at 1,000 pixels: the menu holds them all, then the rest.
  const mid = await browser.newPage({ viewport: { width: 1000, height: 800 } })
  await mid.goto(base + '/', { waitUntil: 'networkidle' })
  await mid.getByRole('button', { name: 'MENU' }).click()
  const menu = (await visible(mid, 'header nav[aria-label="Menu"] a')).map(([t]) => t)
  const want = ['Read', 'Ask', 'Applications', 'Practice', 'Tools', 'Downloads', "What's New", 'Write to us', 'Manual', 'The whole concept', 'MCP']
  expect(want.every((t, i) => menu[i] === t), `001a: at 1,000 pixels the menu holds the entries in order (${menu.join('|')})`)
  // The footer.
  const foot = (await texts(wide, 'footer a')).map(([t, h]) => `${t}|${h}`)
  expect(foot.join(' ') === 'Downloads|/download Manual|/manual Spec-driven Development|/how-its-built Write to us|/team#write-to-us Team|/team', `001a: the footer holds the five links, in order, and no more (${foot.join(' ')})`)
  const seps = await wide.evaluate(() => [...document.querySelectorAll('footer .sig-foot-links > a')].map((el) => parseFloat(getComputedStyle(el).borderLeftWidth)))
  expect(seps.length === 5 && seps[0] === 0 && seps.slice(1).every((w) => w >= 1), `001a: a thin line stands between the footer links, none before the first (${seps.join(' ')})`)
  expect((await wide.textContent('footer')).includes('Powered by') === false, '001a: the footer holds no Powered by button')
  // T-SITE-001c: the links that keep MCP and the safety page reachable.
  await wide.goto(base + '/tools', { waitUntil: 'networkidle' })
  expect(await wide.locator('main a[href="/mcp"]').count() === 1, '001c: /tools links to /mcp')
  await wide.goto(base + '/ask', { waitUntil: 'networkidle' })
  expect(await wide.locator('a[href="/safety"]').count() === (built('safety') ? 1 : 0), '001c: /ask links to /safety exactly when it is built')
  // The header lights the entry of the page: a tool lights Tools.
  await wide.goto(base + '/tools/capacity-planner', { waitUntil: 'domcontentloaded' })
  expect(await wide.locator('header nav a[aria-current="page"]').textContent() === 'Tools', '001a: a tool lights Tools')
  await wide.close(); await mid.close()

  // T-SITE-008a, at 375 pixels: the phone menu, and the invitation on each page of the list.
  const ph = await browser.newContext({ viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, permissions: ['clipboard-read', 'clipboard-write'] })
  const p = await ph.newPage()
  await p.goto(base + '/', { waitUntil: 'networkidle' })
  await p.getByRole('button', { name: 'MENU' }).click()
  const pm = (await visible(p, 'header nav[aria-label="Menu"] a')).map(([t]) => t)
  expect(pm.join('|') === "Learn|Ask|What's New|Spec-driven Development|Tools|Practice|Write to us|Manual|Downloads", `008a: the phone menu (${pm.join('|')})`)
  expect((await p.textContent('header nav[aria-label="Menu"]')).includes('Best on a desktop'), '008a: the phone menu names "Best on a desktop"')
  for (const inv of INVITATIONS) {
    if (inv.path === '/practice/week' && !built('/practice/week')) continue
    const r = await p.goto(base + inv.path, { waitUntil: 'networkidle' })
    expect(r?.status() === 200, `008a: ${inv.path} answers 200`)
    const card = p.locator('[data-testid="desktop-invitation"]')
    expect(await card.isVisible(), `008a: ${inv.path} shows the invitation at 375 pixels`)
    expect(await p.locator('main:visible').count() === 1, `008a: ${inv.path} shows nothing but the invitation (${await p.locator('main:visible').count()} main parts)`)
    const over = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(over <= 0, `008a: ${inv.path} has no sideways scroll (${over} px)`)
    expect((await card.textContent()).includes(inv.what.slice(0, 40)), `008a: ${inv.path} says what the page does`)
    const img = await card.locator('img').evaluate((i) => i.complete && i.naturalWidth > 0)
    expect(img, `008a: ${inv.path} shows its screenshot`)
    // Every link of the invitation resolves (T-SITE-008c).
    for (const [t, h] of await texts(p, '[data-testid="desktop-invitation"] a')) expect((await p.request.get(base + h)).status() === 200, `008c: the link ${t} of ${inv.path} resolves`)
    const links = (await texts(p, '[data-testid="desktop-invitation"] a')).map(([t]) => t)
    expect(links.includes("What's New") === built('whats-new'), `008c: the What's New link shows only when its page is built (${links.join('|')})`)
  }
  // Copy link copies the page's own address.
  await p.goto(base + '/tools/capacity-planner', { waitUntil: 'networkidle' })
  await p.click('[data-testid="invite-copy"]')
  const copied = await p.evaluate(() => navigator.clipboard.readText())
  expect(copied === base + '/tools/capacity-planner', `008a: Copy link copies the page's address (${copied})`)
  // The pages of the phone set show no invitation.
  for (const a of ['/', '/ask', '/learn', '/whats-new', '/concept', '/how-its-built']) {
    await p.goto(base + a, { waitUntil: 'domcontentloaded' })
    expect(await p.locator('[data-testid="desktop-invitation"]').count() === 0, `008a: ${a} shows no invitation`)
  }
  await ph.close()

  // T-SITE-008b, at 1,280 pixels: no page shows the invitation.
  const d = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  for (const inv of INVITATIONS) {
    if (inv.path === '/practice/week' && !built('/practice/week')) continue
    await d.goto(base + inv.path, { waitUntil: 'domcontentloaded' })
    expect(!(await d.locator('[data-testid="desktop-invitation"]').isVisible()), `008b: ${inv.path} shows no invitation at 1,280 pixels`)
  }
  // T-PRACTICE-001a: from the home page, Practice opens /practice with a link for each round that is built.
  await d.setViewportSize({ width: 1440, height: 900 })
  await d.goto(base + '/', { waitUntil: 'networkidle' })
  await d.click('header nav a:text-is("Practice")')
  await d.waitForURL('**/practice')
  const rounds = (await texts(d, 'main:not([data-testid="desktop-invitation"]) a')).filter(([, h]) => /^\/(practice\/|2am)/.test(h))
  const wantRounds = ['/practice/quiz', '/practice/mastery', '/practice/week', '/2am']
  expect(rounds.map(([, h]) => h).join() === wantRounds.join(), `001a (practice): the rounds (${rounds.map(([, h]) => h).join()})`)
  for (const [, h] of rounds) expect((await d.request.get(base + h)).status() === 200, `001a (practice): ${h} resolves`)
  await d.close()
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((x) => `FAIL ${x}`).join('\n')); process.exit(1) }
console.log('test:menu: the header, the menu, the phone invitation and Practice pass')
