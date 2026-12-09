// Page tests T-TOOL-015a to T-TOOL-015e of the capacity planner: the map of five steps, the steps in order, the three models side by side,
// the example mixes, the summary at the bottom, the one-line title, the metal colours, and what the page no longer shows.
//   BASE_URL=http://localhost:3000 node ../../qa/test-capacity-page.mjs     (CHROME_PATH names a Chrome for Playwright)
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'
const base = process.env.BASE_URL
if (!base) { console.log('test:capacity-page: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const W = (e) => wordingEntry('tool-capacity-planner', e)
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const PATH = '/tools/capacity-planner'
const fitNumber = (page) => page.locator('[data-fit-number]').innerText()
try {
  for (const theme of ['dark', 'light']) {
    for (const [width, height] of [[1280, 900], [800, 700], [375, 667]]) {
      const at = `${theme} ${width}`
      const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme })
      await ctx.addInitScript((t) => { try { localStorage.setItem('iops:theme', t) } catch {} }, theme)
      const page = await ctx.newPage()
      await page.goto(base + PATH, { waitUntil: 'networkidle' })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `layout at ${at}: no sideways scroll`)
      if (width === 375) {
        expect(await page.locator('[data-testid="desktop-invitation"]').isVisible(), `on a phone at ${at}: the invitation to the desktop shows`)
        await ctx.close(); continue
      }
      const main = page.locator('main:not(.desktop-invite)')
      // T-TOOL-015f: the title is on one line across the page, with no trail above it and no sentence under it
      const h1 = main.locator('h1')
      expect((await h1.innerText()) === W('page-title'), `015f at ${at}: the title reads "${W('page-title')}"`)
      const hb = await h1.boundingBox()
      expect(hb.height < parseFloat(await h1.evaluate((e) => getComputedStyle(e).fontSize)) * 1.6, `015f at ${at}: the title is on one line (${Math.round(hb.height)}px high)`)
      expect(await main.locator('a[href="/tools"]').count() === 0, `015f at ${at}: no trail above the title`)
      // T-TOOL-015a: the map has five boxes and the steps stand in order, the summary last
      expect(await page.locator('[data-map-box]').count() === 5, `015a at ${at}: the map has five boxes`)
      const order = await page.locator('[data-step]').evaluateAll((els) => els.map((e) => [Number(e.getAttribute('data-step')), e.getBoundingClientRect().top + window.scrollY]))
      expect(order.length === 5 && order.every((o, i) => o[0] === i + 1 && (i === 0 || o[1] > order[i - 1][1])), `015a at ${at}: five steps in order, the summary last`)
      for (let n = 1; n <= 5; n++) {
        expect((await page.locator(`[data-step="${n}"] h2, [data-step="${n}"] > section > div:first-child`).first().innerText()).includes(W(`step-${n}-name`)), `015a at ${at}: step ${n} is named ${W(`step-${n}-name`)}`)
      }
      // T-TOOL-015d: what the page no longer shows
      const text = await main.innerText()
      for (const gone of ['Takes from', 'Gives', 'If the host ran one class', 'Reset to the catalog numbers', 'Ask about this plan', 'Copy as Markdown', 'Print report', 'Sources of the numbers', 'In the guide']) expect(!text.includes(gone), `015d at ${at}: the page no longer shows "${gone}"`)
      expect(await page.locator('[data-flow-line]').count() === 0, `015d at ${at}: no Takes from or Gives line`)
      expect(text.includes(W('reference-title')) && await page.locator('section').filter({ hasText: W('reference-title') }).count() >= 1, `015d at ${at}: one card named ${W('reference-title')}`)
      // T-TOOL-015b: step 1 draws the VM and the host of each class; step 3 draws the three models side by side
      expect(await page.locator('[data-class-card]').count() === 3 && await page.locator('[data-class-card] [data-card-vm]').count() === 3 && await page.locator('[data-class-card] [data-card-host]').count() === 3, `015b at ${at}: three class cards, each with a VM and a host`)
      const cols = await page.locator('[data-models="usable"] [data-model-column]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
      if (width >= 1000) expect(cols.length === 3 && cols.every((t) => Math.abs(t - cols[0]) < 2), `015b at ${at}: step 3 shows the three models side by side (${cols})`)
      // QA fix: the Bronze reservation shows as 12.5%, the three cards share one row at 1,280 and 1,024, and no commit hash shows
      expect((await page.locator('[data-class-card="Bronze"]').innerText()).includes('12.5%'), `015b at ${at}: the Bronze card shows 12.5% reserved`)
      const tops = await page.locator('[data-class-card]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
      if (width >= 1000) expect(tops.every((t) => Math.abs(t - tops[0]) < 2), `015b at ${at}: the three class cards share one row (${tops})`)
      expect(!/\\b[0-9a-f]{7}\\b/.test(text), `015d at ${at}: no commit hash on the page`)
      // a class's overcommit changes the host side of its card and the allocation figures of step 3
      const before = await page.locator('[data-models="usable"] [data-model-column]').first().innerText()
      await page.getByLabel('Silver CPU overcommit').fill('4')
      const after = await page.locator('[data-models="usable"] [data-model-column]').first().innerText()
      expect(before !== after && (await page.locator('[data-class-card="Silver"]').innerText()).includes('4:1'), `015b at ${at}: the Silver overcommit changes the allocation model and the Silver card`)
      await page.getByLabel('Silver CPU overcommit').fill('2')
      // T-TOOL-015c: the example mixes are editable and the summary follows
      await page.locator('[data-preset="silver"]').click()
      const counts = await Promise.all(['Gold', 'Silver', 'Bronze'].map((c) => page.getByLabel(`${c} VMs`).inputValue()))
      expect(counts.join() === '2,18,3', `015c at ${at}: Mostly Silver sets the counts to 2, 18 and 3 (${counts})`)
      const silverFit = await fitNumber(page)
      await page.getByLabel('Silver VMs').fill('1')
      expect((await fitNumber(page)) !== silverFit, `015c at ${at}: editing a count of the example mix changes the summary (${silverFit})`)
      await page.locator('[data-preset="silver"]').click()
      expect((await fitNumber(page)) === silverFit, `015c at ${at}: the same example gives the same number again`)
      const map5 = await page.locator('[data-map-box="5"]').innerText()
      expect(map5.includes(silverFit), `015c at ${at}: the box of step 5 shows the same number as the summary (${silverFit})`)
      await page.getByLabel('Physical memory').fill('1536')
      expect((await page.locator('[data-map-box="2"]').innerText()).replace(/,/g, '').includes('1536'), `015c at ${at}: the box of step 2 follows the memory`)
      // T-TOOL-015e: the classes wear gold, silver and bronze
      const colours = await page.evaluate(() => ['--gold', '--silver', '--bronze'].map((v) => getComputedStyle(document.querySelector('.sig')).getPropertyValue(v).trim()))
      expect(colours.every((c) => /^#[0-9a-f]{6}$/i.test(c)) && new Set(colours).size === 3, `015e at ${at}: three metal colours are set (${colours})`)
      const gold = parseInt(colours[0].slice(1), 16), bronze = parseInt(colours[2].slice(1), 16), silver = parseInt(colours[1].slice(1), 16)
      const rgb = (n) => [n >> 16, (n >> 8) & 255, n & 255]
      expect(rgb(gold)[0] > rgb(gold)[2] + 60 && rgb(bronze)[0] > rgb(bronze)[2] + 60 && Math.abs(rgb(silver)[0] - rgb(silver)[2]) < 30, `015e at ${at}: gold and bronze are warm and silver is grey`)
      // names for inputs, one h1
      const unnamed = await page.evaluate(() => [...document.querySelectorAll('main input, main button')].filter((e) => !(e.getAttribute('aria-label') || e.labels?.length || e.textContent.trim())).length)
      expect(unnamed === 0, `a11y at ${at}: every input and button has a name (${unnamed} without)`)
      expect(await main.locator('h1').count() === 1, `a11y at ${at}: one h1`)
      const seen = text.match(/\bR-[A-Z]+-\d+|\bT-[A-Z]+-\d+|planning-|\bDESIGN-\d+/g)
      expect(!seen, `rule 10 at ${at}: no internal ID on the page (${seen})`)
      await page.screenshot({ path: `/tmp/capacity-${theme}-${width}.png`, fullPage: true })
      await ctx.close()
    }
  }
} finally { await browser.close() }
if (problems.length) { console.log(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:capacity-page: all checks passed')
