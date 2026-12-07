// Page tests T-TOOL-011a, 011b, 011f, 013b, 014b and the accessibility and layout checks of the TCO calculator.
//   BASE_URL=http://localhost:3000 node ../../qa/test-tco-page.mjs     (CHROME_PATH names a Chrome for Playwright)
import { writeFileSync, mkdtempSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'
const base = process.env.BASE_URL
if (!base) { console.log('test:tco-page: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const W = (e) => wordingEntry('tool-tco-calculator', e)
const { chromium } = req('playwright-core')
const XLSX = req('xlsx')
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
    for (const [width, height] of [[1280, 900], [375, 667]]) {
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
      // 011a: the map has six boxes and five arrows; six steps in order, each with Takes from, inputs and Gives
      expect(await page.locator('[data-map-box]').count() === 6 && await page.locator('[data-map-arrow]').count() === 5, `011a at ${at}: the map has six boxes and five arrows`)
      const steps = page.locator('section[data-step]')
      expect(await steps.count() === 6, `011a at ${at}: six steps`)
      for (let n = 1; n <= 6; n++) {
        const s = page.locator(`section[data-step="${n}"]`)
        expect(await s.locator('[data-takes]').count() === 1 && await s.locator('[data-gives]').count() === 1 , `011a at ${at}: step ${n} has Takes from and Gives`)
        expect(await s.locator('button[aria-expanded="true"]').count() === 1, `011 at ${at}: step ${n} is open on first load`)
        expect((await s.locator('h2').innerText()).includes(W(`step-${n}-title`)), `011a at ${at}: step ${n} has its question as its title`)
      }
      expect((await page.locator('section[data-step="1"] [data-takes]').innerText()).includes(W('takes-from-nothing')), `011a at ${at}: step 1 takes nothing`)
      // the worked example (T-TOOL-014c) and the formula with the values filled in
      expect((await num(page, 'fit-silver')).includes('51'), `014c at ${at}: 51 VMs for a Silver host`)
      expect((await page.locator('[data-formula="fit-silver"]').innerText()).includes('704') , `011 at ${at}: the formula of the Silver fit holds the usable memory`)
      expect((await num(page, 'total')).replace(/\D/g, '').includes('3795000'), `014c at ${at}: the total is 3,795,000`)
      expect((await num(page, 'hosts')).includes('23'), `014c at ${at}: 23 hosts`)
      // 011b: more spare hosts change hosts, total and saving, mark them as moved; a Takes from link marks its source
      const before = [await num(page, 'hosts'), await num(page, 'total'), await num(page, 'saving-total')]
      await page.locator('#n-spare input').fill('2')
      await page.waitForTimeout(250)
      const after = [await num(page, 'hosts'), await num(page, 'total'), await num(page, 'saving-total')]
      expect(before.every((b, i) => b !== after[i]), `011b at ${at}: the spare hosts change the hosts to buy, the total and the saving`)
      expect(await page.locator('[data-moved]').count() > 0, `011b at ${at}: the changed numbers carry the mark`)
      expect(await page.locator('[data-last-changed]').count() === 1, `011b at ${at}: the map shows the last step that changed`)
      await page.locator('section[data-step="5"] [data-takes] a').first().click()
      await page.waitForTimeout(300)
      expect(await page.locator('.tco-hl').count() === 1, `011b at ${at}: a Takes from link marks its source number`)
      await page.locator('[data-reset]').click()
      // examples are marked and have a source
      const exampleFields = page.locator('label[data-number="licence"]')
      expect((await exampleFields.innerText()).includes(W('example-mark')), `012 at ${at}: an example default carries the word example`)
      expect((await exampleFields.innerText()).includes('Workbook'), `012 at ${at}: and its source`)
      // QA D1: the workbook note holds the figures of both sides
      const note = await page.locator('main:not(.desktop-invite)').innerText()
      for (const f of ['169,000', '3,887,000', '165,000', '3,795,000', '44', '51']) expect(note.includes(f), `014c at ${at}: the workbook note holds ${f}`)
      expect(/US\$165,000 over 5 years/.test(note) && /US\$169,000 over 5 years/.test(note) && /US\$3,795,000 over 5 years/.test(note), `014c at ${at}: the workbook note says the host cost is over 5 years, not a year`)
      // QA D2: no internal ID, row name or requirement number reaches a visitor
      const seen = note.match(/\bR-[A-Z]+-\d+|\bT-[A-Z]+-\d+|planning-|vcf-minimum|class-price-|\bDESIGN-\d+/g)
      expect(!seen, `rule 10 at ${at}: no internal ID on the page (${seen})`)
      // QA D3: the Comes from lines and the example mark reach 4.5:1 on their background
      const ratios = await page.evaluate((words) => {
        const lum = (c) => { const v = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2] }
        const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number)
        const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = rgb(getComputedStyle(e).backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] > 0.9)) return c } return [255, 255, 255] }
        const out = []
        for (const el of document.querySelectorAll('main:not(.desktop-invite) label[data-number] span')) {
          const own = [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('')
          if (!words.some((w) => own.trim().startsWith(w))) continue
          const a = lum(rgb(getComputedStyle(el).color)), b = lum(bgOf(el)); out.push((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05))
        }
        return out
      }, [W('source-label'), W('example-mark')])
      expect(ratios.length > 2 && ratios.every((r) => r >= 4.5), `a11y at ${at}: Comes from lines and the example mark reach 4.5:1 (${ratios.map((r) => r.toFixed(2))})`)
      // QA D4: a number input shows a focus ring on the keyboard
      await page.keyboard.press('Tab')
      await page.locator('label[data-number="licence"] input').focus()
      await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab')
      const ring = await page.locator('label[data-number="licence"] input').evaluate((el) => { const c = getComputedStyle(el); return { style: c.outlineStyle, width: parseFloat(c.outlineWidth) } })
      expect(ring.style !== 'none' && ring.width >= 2, `a11y at ${at}: a number input shows a 2px focus ring (${ring.style} ${ring.width})`)
      // the saving is a result: no input holds it
      expect(await page.locator('section[data-step="6"] input[type=number]').count() === 4, `011e at ${at}: step 6 has the four inputs and none holds a saving`)
      await page.locator('#n-public-price input').fill('100')
      await page.waitForTimeout(250)
      expect((await page.locator('[data-verdict]').innerText()).includes(W('step-6-negative')), `011e at ${at}: a public price below the cost reads "the private cloud costs more"`)
      await page.locator('[data-reset]').click()
      // 014b: the eight items, the export buttons, the sources
      expect(await page.locator('[data-leaves-out] li').count() === 8, `014b at ${at}: the list of what the comparison leaves out holds eight items`)
      await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
      await page.getByRole('button', { name: W('action-copy') }).click()
      const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '')
      expect(clip.includes(W('step-1-short')) && clip.includes(W('step-6-short')), `014b at ${at}: Copy as Markdown holds the steps' headline numbers`)
      expect(await page.getByRole('button', { name: W('action-print') }).count() === 1, `014b at ${at}: a print report`)
      expect(await page.locator('[data-sources] a').count() >= 5, `014b at ${at}: the sources are links`)
      // accessibility: names for inputs and buttons, one h1, table headers, the keyboard opens a step
      const unnamed = await page.evaluate(() => [...document.querySelectorAll('main input, main button, main select')].filter((e) => !(e.getAttribute('aria-label') || e.labels?.length || e.textContent?.trim())).length)
      expect(unnamed === 0, `a11y at ${at}: every input and button has a name (${unnamed} without)`)
      expect(await page.locator('main:not(.desktop-invite) h1').count() === 1, `a11y at ${at}: one h1`)
      const btn = page.locator('section[data-step="3"] h2 button')
      await btn.focus(); await page.keyboard.press('Enter')
      expect(await btn.getAttribute('aria-expanded') === 'false', `a11y at ${at}: Enter closes a step`)
      await page.keyboard.press('Enter')
      // 013b: with the network blocked after load, an export fills steps 1 and 2 and no request carries it
      const dir = mkdtempSync(join(tmpdir(), 'tco-'))
      const wb = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['VM', 'Powerstate', 'Template', 'CPUs', 'Memory', 'Provisioned MiB', 'Cluster', 'Host'], ['secret-vm-name', 'poweredOn', 'False', 8, 32768, 1048576, 'silver-01', 'h1'], ['other-vm', 'poweredOn', 'False', 8, 32768, 1048576, 'silver-01', 'h1']]), 'vInfo')
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Host', 'Cluster', '# CPU', 'Cores per CPU', '# Cores', '# Memory'], ['h1', 'silver-01', 2, 24, 48, 524288]]), 'vHost')
      const file = join(dir, 'export.xlsx'); XLSX.writeFile(wb, file)
      const sent = []
      page.on('request', (r) => { sent.push((r.url() + (r.postData() || ''))) })
      await page.locator('[data-drop-input]').setInputFiles(file)
      await page.waitForFunction(() => document.querySelector('[data-drop-status]')?.textContent?.includes('2'), null, { timeout: 15000 }).catch(() => {})
      expect(await page.locator('#n-vms input').inputValue() === '2' && await page.locator('#n-cores input').inputValue() === '48', `013b at ${at}: the export fills step 1 and step 2`)
      expect((await page.locator('#n-vms').innerText()).includes(W('read-mark')), `013b at ${at}: a value read from the export carries its mark`)
      expect(!sent.some((u) => u.includes('secret-vm-name')) && !page.url().includes('secret'), `013b at ${at}: no request and no address carries a VM name`)
      await ctx.close()
    }
  }
} finally { await browser.close() }
if (problems.length) { console.log(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:tco-page: all checks passed')
