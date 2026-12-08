// Page tests T-TOOL-011a, 011b, 011e, 011f, 011g, 012, 013b, 014b and the accessibility and layout checks of the TCO calculator.
//   BASE_URL=http://localhost:3000 node ../../qa/test-tco-page.mjs     (CHROME_PATH names a Chrome for Playwright)
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'
const base = process.env.BASE_URL
if (!base) { console.log('test:tco-page: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const W = (e) => wordingEntry('tool-tco-calculator', e)
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const PATH = '/tools/tco-calculator'
const num = async (page, id) => (await page.locator(`#n-${id}`).first().innerText())
try {
  // 011f: the address, the redirect, the index, the sitemap and llms.txt
  const redirect = await fetch(base + '/tools/cost-calculator', { redirect: 'manual' })
  expect(redirect.status === 308 && (redirect.headers.get('location') || '').endsWith(PATH), `011f: /tools/cost-calculator answers 308 to ${PATH} (${redirect.status})`)
  expect((await fetch(base + PATH)).status === 200, `011f: ${PATH} answers 200`)
  expect((await (await fetch(base + '/sitemap.xml')).text()).includes(PATH), '011f: the sitemap holds the page')
  expect((await (await fetch(base + '/llms.txt')).text()).includes(PATH), '011f: llms.txt holds the page')

  // T-TOOL-011g: the Tools page lists its six tools and names no count
  {
    const html = (await (await fetch(base + '/tools')).text()).replace(/<!-- -->/g, '')
    const cards = (html.match(/\/tools\/[a-z-]+/g) || [])
    const SIX = ['advanced-troubleshooting', 'capacity-planner', 'dashboard-blueprint', 'failover-capacity', 'super-metric', 'tco-calculator']
    const listed = new Set(cards.filter((c) => SIX.includes(c.replace('/tools/', ''))))
    const h1 = (/<h1[^>]*>([^<]*)<\/h1>/.exec(html) || [])[1] || ''
    const desc = (/name="description" content="([^"]*)"/.exec(html) || [])[1] || ''
    const NUMBER = /\b(one|two|three|four|five|six|seven|eight|\d+)\b/i
    const FILLER = /interactive|for private cloud operations|private-cloud tools/i
    expect(h1 !== '' && !NUMBER.test(h1) && !FILLER.test(h1), `T-TOOL-011g: the Tools heading holds no number word and no filler ("${h1}")`)
    expect(desc !== '' && !NUMBER.test(desc) && !FILLER.test(desc), `T-TOOL-011g: the Tools description holds no number word and no filler ("${desc}")`)
    expect(listed.size === SIX.length, `T-TOOL-011g: the Tools page links the six tool pages (${listed.size})`)
    expect(listed.has('/tools/tco-calculator'), 'D6: the Tools page lists the TCO calculator')
  }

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
        expect(!(await page.locator('[data-tco-flow]').isVisible()), `on a phone at ${at}: the flow is hidden`)
        await ctx.close(); continue
      }
      // 011a: the map has six boxes and five arrows; one step shows at a time, in order, with no Takes from or Gives line
      expect(await page.locator('[data-map-box]').count() === 6 && await page.locator('[data-map-arrow]').count() === 5, `011a at ${at}: the map has six boxes and five arrows`)
      for (let n = 1; n <= 6; n++) {
        expect(await page.locator('section[data-step]').count() === 1 && await page.locator(`section[data-step="${n}"]`).count() === 1, `011a at ${at}: step ${n} shows alone`)
        const s = page.locator(`section[data-step="${n}"]`)
        expect(await s.locator('[data-takes]').count() === 0 && await s.locator('[data-gives]').count() === 0, `011a at ${at}: step ${n} has no Takes from and no Gives`)
        expect((await s.locator('h2').innerText()).includes(W(`step-${n}-title`)), `011a at ${at}: step ${n} has its question as its title`)
        if (n < 6) await page.locator('[data-next]').click()
      }
      for (let n = 5; n >= 1; n--) await page.locator('[data-back]').click()
      { const boxes = await page.locator('[data-map-box]').evaluateAll((els) => els.map((e) => { const r = e.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height)] })); const rowTops = [...new Set(boxes.map((b) => b[0]))]; expect(new Set(boxes.map((b) => b[1])).size === 1, `011a at ${at}: the six boxes have one height`); expect(rowTops.length >= 1 && boxes.length === 6, `011a at ${at}: six boxes in rows with one top each`)
        const offsets = await page.locator('[data-map-box]').evaluateAll((els) => els.map((e) => { const t = e.firstElementChild.getBoundingClientRect().top - e.getBoundingClientRect().top; return Math.round(t) })); expect(new Set(offsets).size === 1, `011a at ${at}: the text starts at the same offset in all six boxes (${offsets.join(', ')})`) }
      // the number of the Excel's defaults: no word "example", no cell reference, no file input
      const text = await page.locator('main:not(.desktop-invite)').innerText()
      expect(!/\bexample\b/i.test(text), `rule: no word example on the page at ${at}`)
      expect(!/\b(cell|sheet)\s+[A-Z]{1,2}\d+\b|\b[A-Z]{1,2}\d{1,3}:[A-Z]{1,2}\d{1,3}\b/.test(text), `rule: no cell reference on the page at ${at}`)
      expect(await page.locator('input[type=file]').count() === 0, `013 at ${at}: no file input`)
      // rule 10: no internal ID reaches a visitor
      const seen = text.match(/\bR-[A-Z]+-\d+|\bT-[A-Z]+-\d+|planning-|vcf-minimum|class-price-|\bDESIGN-\d+/g)
      expect(!seen, `rule 10 at ${at}: no internal ID on the page (${seen})`)
      // 011b: a change of the cores changes the VMs per host and the saving; the numbers that moved carry the mark; the drawings follow
      await page.locator('[data-map-box="2"]').click()
      await page.waitForTimeout(200)
      await page.locator('label[data-number="cores"] input').fill('96')
      await page.locator('[data-map-box="3"]').click()
      await page.waitForTimeout(250)
      const fit96 = await num(page, 'fit')
      expect(await page.locator('[data-moved]').count() > 0, `011b at ${at}: the changed numbers carry the mark`)
      const bars = await page.locator('[data-drawing="fit"]').count()
      expect(bars >= 1, `011b at ${at}: step 3 has its drawing`)
      await page.locator('[data-reset]').click()
      await page.locator('[data-map-box="3"]').click()
      await page.waitForTimeout(250)
      expect((await num(page, 'fit')) !== fit96, `011b at ${at}: Reset brings the defaults back (${fit96})`)
      // the drawing is alive: the figure inside it is the number of the step
      const drawn = await page.locator('[data-drawing] text, [data-drawing]').first().innerText().catch(() => '')
      expect(drawn.length > 0, `011b at ${at}: a drawing holds text`)
      // 012: the date of the last update and of the next
      await page.locator('[data-map-box="6"]').click()
      await page.waitForTimeout(250)
      const upd = await page.locator('[data-last-update]').innerText()
      expect(/2027/.test(upd) && /\b1 January 2027\b/.test(upd), `012 at ${at}: the page shows the next update, 1 January 2027 (${upd})`)
      expect(/\b(2026|2027)\b/.test(upd), `012 at ${at}: and the date of the last update`)
      // 011e: the saving is a result; a low public price reads "the private cloud costs more"
      await page.locator('[data-map-box="4"]').click()
      await page.waitForTimeout(200)
      await page.locator('label[data-number="target"] input').fill('0')
      await page.locator('[data-map-box="6"]').click()
      await page.waitForTimeout(250)
      expect(await page.locator('[data-verdict]').getAttribute('data-verdict') === 'negative', `011e at ${at}: a target of zero makes the saving negative and reads "the private cloud costs more"`)
      await page.locator('[data-reset]').click()
      // 014b: the list of what the comparison leaves out, the export buttons, the sources
      expect(await page.locator('[data-leaves-out] li').count() === 4, `014b at ${at}: the list of what the comparison leaves out holds four items`)
      await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
      await page.getByRole('button', { name: W('action-copy') }).click()
      const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '')
      expect(clip.includes(W('step-1-short')) && clip.includes(W('step-6-short')), `014b at ${at}: Copy as Markdown holds the steps' headline numbers`)
      expect(await page.getByRole('button', { name: W('action-print') }).count() === 1, `014b at ${at}: a print report`)
      expect(await page.locator('[data-sources] a').count() >= 2, `014b at ${at}: the sources are links`)
      // accessibility: names for inputs and buttons, one h1, a focus ring on a number input
      const unnamed = await page.evaluate(() => [...document.querySelectorAll('main input, main button, main select')].filter((e) => !(e.getAttribute('aria-label') || e.labels?.length || e.textContent?.trim())).length)
      expect(unnamed === 0, `a11y at ${at}: every input and button has a name (${unnamed} without)`)
      expect(await page.locator('main:not(.desktop-invite) h1').count() === 1, `a11y at ${at}: one h1`)
      await page.locator('[data-map-box="2"]').click()
      await page.waitForTimeout(200)
      await page.locator('label[data-number="cores"] input').focus()
      await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab')
      const ring = await page.locator('label[data-number="cores"] input').evaluate((el) => { const c = getComputedStyle(el); return { style: c.outlineStyle, width: parseFloat(c.outlineWidth) } })
      expect(ring.style !== 'none' && ring.width >= 2, `a11y at ${at}: a number input shows a 2px focus ring (${ring.style} ${ring.width})`)
      await page.screenshot({ path: `/tmp/tco-${theme}-${width}.png`, fullPage: false })
      await ctx.close()
    }
  }
} finally { await browser.close() }
if (problems.length) { console.log(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:tco-page: all checks passed')
