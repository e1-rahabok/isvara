// Tests T-TOOL-010a to T-TOOL-010e: the Advanced troubleshooting page is an infographic that opens a box on a click.
//   BASE_URL=http://localhost:3000 node ../../qa/test-advanced-troubleshooting.mjs     (CHROME_PATH names a Chrome for Playwright)
import { readFileSync } from 'node:fs'
import { req } from './lib/website-modules.mjs'
const base = process.env.BASE_URL
if (!base) { console.log('test:advanced-troubleshooting: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const PATH = '/tools/advanced-troubleshooting'
// The notes of the old walk, as kept in talkNotes.ts: { title: "...", note: "..." } pairs under each box.
const src = readFileSync(new URL('../build/website/user-interface/tools/advanced-troubleshooting/talkNotes.ts', import.meta.url), 'utf8')
const notes = {}
let cur = null
for (const line of src.split('\n')) {
  const k = line.match(/^ {2}'([a-z-]+)': \[$/)
  if (k) { cur = k[1]; notes[cur] = []; continue }
  const n = line.match(/note: (".*") \},$/)
  if (cur && n) notes[cur].push(JSON.parse(n[1]))
}
expect(Object.keys(notes).length === 15, `010e: the notes file names 15 boxes (${Object.keys(notes).length})`)
expect(Object.values(notes).flat().length === 42, `010e: the notes file holds the 42 notes of the old walk (${Object.values(notes).flat().length})`)
try {
  for (const theme of ['dark', 'light']) {
    for (const [width, height] of [[1280, 800], [375, 667]]) {
      const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme })
      await ctx.addInitScript((t) => { try { localStorage.setItem('iops:theme', t) } catch {} }, theme)
      const page = await ctx.newPage()
      const at = `${theme} ${width}`
      await page.goto(base + PATH, { waitUntil: 'networkidle' })
      const boxes = page.locator('button[aria-expanded][aria-controls^="detail-"]')
      // 010a: fifteen boxes, all closed; none of the presentation controls.
      expect(await boxes.count() === 15, `010a at ${at}: fifteen box buttons (${await boxes.count()})`)
      expect(await page.locator('button[aria-expanded="true"]').count() === 0, `010a at ${at}: every box starts closed`)
      const body = await page.locator('main:not(.desktop-invite)').innerText()
      for (const word of ['PRESENT', 'BEATS', 'OPS MATURITY', '00:00']) expect(!body.includes(word), `010a at ${at}: the page shows "${word}"`)
      for (const name of ['Present', 'Beats', 'Map']) expect(await page.getByRole('button', { name, exact: true }).count() === 0, `010a at ${at}: a "${name}" button`)
      const framed = await page.evaluate(() => [...document.querySelectorAll('main:not(.desktop-invite) div')].some((e) => { const c = getComputedStyle(e); return c.borderRadius === '16px' && c.overflow === 'hidden' && e.getBoundingClientRect().height > 400 }))
      expect(!framed, `010a at ${at}: an outer rounded frame`)
      // 010b: a click opens a box, a second box closes the first, Enter works.
      await boxes.nth(1).click()
      expect(await boxes.nth(1).getAttribute('aria-expanded') === 'true', `010b at ${at}: a click opens the box`)
      expect(await page.locator('button[aria-expanded="true"]').count() === 1, `010b at ${at}: one box is open`)
      await boxes.nth(2).click()
      expect(await boxes.nth(1).getAttribute('aria-expanded') === 'false' && await boxes.nth(2).getAttribute('aria-expanded') === 'true', `010b at ${at}: opening a second box closes the first`)
      await boxes.nth(2).click()
      expect(await boxes.nth(2).getAttribute('aria-expanded') === 'false', `010b at ${at}: a second click closes the box`)
      await boxes.nth(3).focus(); await page.keyboard.press('Enter')
      expect(await boxes.nth(3).getAttribute('aria-expanded') === 'true', `010b at ${at}: Enter opens the box`)
      // 010d and 010e: with each box open in turn, no sideways scroll, and its notes show.
      const ids = await boxes.evaluateAll((b) => b.map((x) => x.id.replace(/^box-/, '')))
      for (const id of ids) {
        await page.locator(`#box-${id}`).click()
        const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(wide <= 0, `010d at ${at}: sideways scroll of ${wide}px with ${id} open`)
        const text = await page.locator(`#detail-${id}`).innerText()
        for (const n of notes[id] ?? []) expect(text.replace(/\s+/g, ' ').includes(n.replace(/\s+/g, ' ')), `010e at ${at}: ${id} lacks the note "${n.slice(0, 40)}"`)
        expect(/from the talk/i.test(text), `010e at ${at}: ${id} lacks "From the talk"`)
        await page.locator(`#box-${id}`).click()
      }
      // 010c: #b2 opens the premise box; #<name> opens that box.
      for (const [hash, id] of [['#b2', 'premise'], ['#b7', 'availability'], ['#alerts', 'alerts']]) {
        await page.goto(base + PATH + hash, { waitUntil: 'networkidle' })
        await page.waitForTimeout(200)
        expect(await page.locator(`#box-${id}`).getAttribute('aria-expanded') === 'true', `010c at ${at}: ${hash} opens ${id}`)
      }
      await ctx.close()
    }
  }
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('ok   Advanced troubleshooting: 15 boxes, open on a click, no presentation controls, no sideways scroll, notes kept (T-TOOL-010a to 010e)')
