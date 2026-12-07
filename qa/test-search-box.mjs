// The search box of the site (R-SEARCH-005 to R-SEARCH-012): the page tests, in a real browser against a running build.
//   BASE_URL=http://localhost:3000 node ../../qa/test-search-box.mjs
// Without BASE_URL only the checks of the code run (T-SEARCH-008c).
// Each result of the box is `[role=option]` with `data-kind` (its group), `data-href` (its address) and `data-idx`; a group heading is `[id^=sb-head-]`.
import { readFileSync } from 'node:fs'
import { req } from './lib/website-modules.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const site = new URL('../build/website/', import.meta.url)
const read = (p) => readFileSync(new URL(p, site), 'utf8')

// T-SEARCH-008c: no suggestion text comes from a model call; the search route and the box import no model client.
{
  const files = ['user-interface/frame/Palette.tsx', 'app/api/search/route.ts', 'site-logic/book-reading/search.ts', 'site-logic/book-reading/searchEngine.mjs', 'site-logic/book-reading/entries.mjs']
  const model = /@ai-sdk|from ['"]ai['"]|openai|anthropic|gemini|generateText|streamText|gateway|answering\//i
  for (const f of files) {
    const text = read(f)
    expect(!model.test(text.replace(/\/\/.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '')), `T-SEARCH-008c: ${f} imports or names a model client`)
  }
  const box = read('user-interface/frame/Palette.tsx')
  const calls = [...box.matchAll(/fetch\(([^)]*)/g)].map((m) => m[1])
  expect(calls.length === 1 && /\/api\/search\?q=/.test(calls[0]), 'T-SEARCH-009b: the box sends no request but /api/search?q= (found: ' + calls.join(' | ') + ')')
}

const base = process.env.BASE_URL
if (base) {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  const field = '[role=dialog] [role=combobox]'
  const option = '[role=dialog] [role=option]'
  const settled = () => !/searching/.test(document.querySelector('[data-notes]')?.textContent ?? '')
  const heads = (page) => page.$$eval('[role=dialog] [id^=sb-head-]', (h) => h.map((x) => x.textContent))
  const options = (page) => page.$$eval('[role=dialog] [role=option]', (o) => o.map((x) => ({ kind: x.dataset.kind, href: x.dataset.href ?? '', text: x.textContent ?? '', on: x.getAttribute('aria-selected') === 'true', id: x.id })))
  const answered = async (page) => { await page.waitForFunction(settled, null, { timeout: 15000 }); await page.waitForTimeout(150); await page.waitForFunction(settled, null, { timeout: 15000 }) }
  const typeQuery = async (page, q) => { await page.fill(field, q); await page.waitForTimeout(250); await answered(page) }
  const makePage = async (context, stub = true) => {
    const page = await context.newPage()
    page.asked = []
    if (stub) await page.route(/\/api\/(?!search)[a-z-]+/, (route) => { page.asked.push(route.request().url()); route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }) })
    return page
  }
  const open = async (page, url = '/') => {
    await page.goto(`${base}${url}`, { waitUntil: 'networkidle' })
    for (let i = 0; i < 20 && !(await page.$(field)); i++) { await page.keyboard.press('Control+k'); await page.waitForTimeout(500) }
    await page.waitForSelector(field)
  }
  const luminance = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const rgbOf = (css) => (css.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
  const contrast = (a, b) => { const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05) }
  try {
    const context = await browser.newContext({ viewport: { width: 1100, height: 900 } })
    const page = await makePage(context)
    await open(page)

    // T-SEARCH-012a: the closed section "How to search" lists six examples; a click on one fills the field and lists results.
    expect((await page.$$('[data-example]')).length === 0, 'T-SEARCH-012a: the section "How to search" is closed, and its examples are not in the page')
    await page.click('text=How to search')
    expect(await page.$$eval('[data-example]', (b) => b.map((x) => x.dataset.example).join('|')) === 'cpu -memory|"ready time"|cpu OR ballooning|cpu*|part:3 memory|type:tool', 'T-SEARCH-012a: the six examples are cpu -memory, "ready time", cpu OR ballooning, cpu*, part:3 memory and type:tool')
    await page.click('[data-example="cpu -memory"]')
    await answered(page)
    expect((await page.inputValue(field)) === 'cpu -memory' && (await options(page)).some((o) => o.kind === 'book'), 'T-SEARCH-012a: a click on cpu -memory fills the field and lists results')

    // T-SEARCH-004c: `type:tool capacity` lists only tools, the Capacity planner first.
    await typeQuery(page, 'type:tool capacity')
    let o = await options(page)
    const results = o.filter((x) => x.kind !== 'none')
    expect(results.length > 0 && results.every((x) => x.kind === 'tools'), 'T-SEARCH-004c: every result of "type:tool capacity" is in the group Tools (' + results.map((x) => x.kind).join(',') + ')')
    expect(/capacity planner/i.test(results[0]?.text ?? ''), 'T-SEARCH-004c: the Capacity planner is the first result')

    // T-SEARCH-005b: groups in order, each result opens its address, "Show all" shows the rest.
    await typeQuery(page, 'capacity')
    const h = await heads(page)
    expect(h.includes('Book') && h.includes('Tools') && h.indexOf('Book') < h.indexOf('Tools'), 'T-SEARCH-005b: the headings Book and Tools appear in that order (' + h.join(',') + ')')
    o = await options(page)
    const addresses = [...new Set(o.filter((x) => x.href && x.kind !== 'none' && x.kind !== 'goto').map((x) => x.href.split('#')[0]))]
    let bad = 0
    for (const a of addresses) { const r = await page.request.get(`${base}${a}`); if (r.status() >= 400) bad++ }
    expect(addresses.length > 0 && bad === 0, `T-SEARCH-005b: each result opens its address (${addresses.length} addresses, ${bad} fail)`)
    let more = null
    for (const q of ['capacity', 'memory', 'cpu']) {
      await typeQuery(page, q)
      more = (await options(page)).find((x) => /^\s*Show all \d+/.test(x.text))
      if (more) break
    }
    if (more) {
      const group = more.kind
      const before = (await options(page)).filter((x) => x.kind === group && !/Show all/.test(x.text)).length
      await page.evaluate((g) => [...document.querySelectorAll(`[role=dialog] [role=option][data-kind=${g}]`)].find((o) => /^\s*Show all \d+/.test(o.textContent ?? ''))?.click(), group)
      const after = (await options(page)).filter((x) => x.kind === group).length
      expect(before === 5 && after > 5 && after <= 20, `T-SEARCH-005b: "Show all" on a group of more than 5 shows the rest (${before} then ${after})`)
    } else expect(false, 'T-SEARCH-005b: no query among capacity, memory and cpu has a group of more than 5 results to show all of')
    await typeQuery(page, 'capacity')
    const first = (await options(page)).find((x) => x.kind === 'tools')
    await page.click(`${option}[data-href="${first.href}"]`)
    await page.waitForURL((u) => u.pathname + u.hash === first.href || u.pathname === first.href.split('#')[0])

    // T-SEARCH-006b: the marked text of the first result is the words that match.
    await open(page)
    await typeQuery(page, 'cpu* "ready time"')
    const firstResult = (await page.$$(`${option}:not([data-kind=goto]):not([data-kind=none])`))[0]
    const marked = await firstResult.$$eval('mark', (m) => m.map((x) => x.textContent?.toLowerCase()))
    expect(marked.length > 0 && marked.every((m) => /^cpu\w*$|^ready time$/.test(m ?? '')), 'T-SEARCH-006b: the marked text is cpu words or the phrase (' + marked.join(' | ') + ')')
    expect(/ready time/i.test((await firstResult.textContent()) ?? ''), 'T-SEARCH-006b: the first result holds the phrase ready time')

    // T-SEARCH-006c: the contrast of a mark is at least 4.5 to 1 in the light and the dark theme.
    for (const theme of ['light', 'dark']) {
      await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme)
      const [fg, bg] = await page.$eval('mark.sb-mark', (m) => { const s = getComputedStyle(m); return [s.color, s.backgroundColor] })
      const ratio = contrast(rgbOf(fg), rgbOf(bg))
      expect(ratio >= 4.5, `T-SEARCH-006c: the mark has contrast ${ratio.toFixed(2)} in the ${theme} theme`)
    }

    // T-SEARCH-007b: the keys move the highlighted row as written.
    await page.evaluate(() => document.documentElement.removeAttribute('data-theme'))
    await typeQuery(page, 'capacity')
    const rowsNow = async () => options(page)
    const activeOf = async () => { const r = await rowsNow(); return { i: r.findIndex((x) => x.on), r } }
    const described = async () => page.$eval(field, (f) => f.getAttribute('aria-activedescendant'))
    let { i, r } = await activeOf()
    expect(i === 0, 'T-SEARCH-007b: the first row is highlighted after a search')
    await page.keyboard.press('ArrowUp'); ({ i, r } = await activeOf())
    expect(i === r.length - 1, 'T-SEARCH-007b: ↑ on the first row wraps to the last')
    await page.keyboard.press('ArrowDown'); ({ i } = await activeOf())
    expect(i === 0, 'T-SEARCH-007b: ↓ on the last row wraps to the first')
    await page.keyboard.press('End'); ({ i, r } = await activeOf())
    expect(i === r.length - 1, 'T-SEARCH-007b: End jumps to the last row')
    await page.keyboard.press('Home'); ({ i } = await activeOf())
    expect(i === 0, 'T-SEARCH-007b: Home jumps to the first row')
    await page.keyboard.press('PageDown'); ({ i, r } = await activeOf())
    expect(i > 0 && r[i].kind !== r[0].kind && r[i - 1].kind !== r[i].kind, 'T-SEARCH-007b: Page down jumps to the first row of the next group')
    await page.keyboard.press('PageUp'); ({ i } = await activeOf())
    expect(i === 0, 'T-SEARCH-007b: Page up jumps back to the first row of the previous group')
    ;({ i, r } = await activeOf())
    expect((await described()) === r[i].id, 'T-SEARCH-007b: the highlighted row id is the field\'s aria-activedescendant')
    expect(await page.$eval(field, (f) => document.activeElement === f), 'T-SEARCH-007b: the field keeps focus while the highlighted row moves')
    const target = r[i].href
    const popup = context.waitForEvent('page', { timeout: 8000 }).catch(() => null)
    await page.keyboard.press('Control+Enter')
    const tab = await popup
    expect(!!tab && new URL(tab.url()).pathname === target.split('#')[0] || (!!tab && tab.url().includes(target.split('#')[0])), 'T-SEARCH-007b: Ctrl+Enter opens the row in a second tab')
    await tab?.close()
    await page.keyboard.press('Enter')
    await page.waitForURL((u) => u.pathname === target.split('#')[0])

    // T-SEARCH-007c: the live region, the roles and an accessibility scan.
    await open(page)
    await typeQuery(page, 'capacity')
    const spoken = await page.$eval('[role=dialog] [role=status]', (s) => s.textContent)
    expect(/^\d+ results? in \d+ groups?$/.test(spoken ?? ''), `T-SEARCH-007c: the live region says the number of results (${spoken})`)
    expect((await page.$('[role=dialog] [role=combobox]')) && (await page.$('[role=dialog] [role=listbox]')), 'T-SEARCH-007c: the field is a combobox and the list is a listbox')
    await page.addScriptTag({ path: req.resolve('axe-core/axe.min.js') })
    const violations = await page.evaluate(async () => (await window.axe.run('[role=dialog]')).violations.filter((v) => v.impact === 'serious' || v.impact === 'critical').map((v) => `${v.id}: ${v.nodes.slice(0, 2).map((n) => n.html.slice(0, 90)).join(' ; ')}`))
    expect(violations.length === 0, 'T-SEARCH-007c: the open box has serious accessibility violations: ' + violations.join(' || '))

    // T-SEARCH-007a: the shortcuts.
    await open(page)
    await page.keyboard.press('Escape')
    await page.waitForSelector(field, { state: 'detached' })
    await page.evaluate(() => { const a = document.querySelector('a[href]'); a?.focus(); window.__opener = a?.getAttribute('href') })
    await page.keyboard.press('Control+k'); await page.waitForSelector(field)
    await page.keyboard.press('Escape'); await page.waitForSelector(field, { state: 'detached' })
    expect(await page.evaluate(() => document.activeElement?.getAttribute('href') === window.__opener), 'T-SEARCH-007a: Esc closes the box and the focus returns to the opener')
    await page.keyboard.press('Meta+k'); await page.waitForSelector(field, { timeout: 5000 }).catch(() => {})
    expect(!!(await page.$(field)), 'T-SEARCH-007a: ⌘K opens the box')
    await page.keyboard.press('Escape'); await page.waitForSelector(field, { state: 'detached' })
    await page.evaluate(() => (document.activeElement instanceof HTMLElement) && document.activeElement.blur())
    await page.keyboard.press('/'); await page.waitForSelector(field, { timeout: 5000 }).catch(() => {})
    expect(!!(await page.$(field)) && (await page.inputValue(field)) === '', 'T-SEARCH-007a: / opens the box from the page body, and the slash is not typed into it')
    await page.keyboard.press('Escape'); await page.waitForSelector(field, { state: 'detached' })
    await page.evaluate(() => { const i = document.createElement('input'); i.id = 'plain-field'; document.body.append(i); i.focus() })
    await page.keyboard.press('/')
    expect(!(await page.$(field)) && (await page.inputValue('#plain-field')) === '/', 'T-SEARCH-007a: / inside a text field does not open the box')

    // T-SEARCH-007d: the box traps the focus in every state: Tab and Shift+Tab loop inside it.
    {
      const inside = () => page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))
      const loops = async (label) => {
        let ok = true
        for (let i = 0; i < 14; i++) { await page.keyboard.press('Tab'); if (!(await inside())) ok = false }
        for (let i = 0; i < 14; i++) { await page.keyboard.press('Shift+Tab'); if (!(await inside())) ok = false }
        expect(ok, `T-SEARCH-007d: Tab and Shift+Tab stay inside the box (${label})`)
      }
      await open(page)
      await loops('empty field')
      await page.click('text=How to search'); await loops('empty field, help open')
      await typeQuery(page, 'cpu -cpu'); await loops('no result')
      await typeQuery(page, 'capacity'); await loops('results')
    }

    // T-SEARCH-008d: every glossary suggestion of the box has an address, and its row opens the term.
    {
      for (const q of ['cpu -cpu', 'contention -contention', 'drs -drs', 'memory -memory', 'host -host']) {
        const res = await (await fetch(`${base}/api/search?q=${encodeURIComponent(q)}`)).json()
        const bad = (res.suggestions ?? []).filter((x) => x.kind === 'glossary' && !(typeof x.href === 'string' && x.href.startsWith('/')))
        expect(bad.length === 0, `T-SEARCH-008d: every glossary suggestion of "${q}" has an address (${bad.map((x) => x.term).join(', ')})`)
      }
      await open(page)
      await typeQuery(page, 'cpu -cpu')
      const rows = await options(page)
      for (const g of rows.filter((x) => /^\s*Try\s*Glossary:/.test(x.text))) expect(g.href.startsWith('/'), `T-SEARCH-008d: the row "${g.text.trim()}" has an address`)
    }

    // T-SEARCH-008b: a query with no result says why and offers a way on.
    await open(page)
    await typeQuery(page, 'cpu -cpu')
    expect(((await page.textContent('[data-notes]')) ?? '').includes('No result for cpu -cpu'), 'T-SEARCH-008b: the line "No result for cpu -cpu" shows')
    o = await options(page)
    expect(/^\s*Try\s*Without -cpu: \d+ results?/.test(o[0]?.text ?? ''), 'T-SEARCH-008b: the suggestion row "Without -cpu" leads (' + (o[0]?.text ?? '') + ')')
    await page.keyboard.press('Enter')
    await page.waitForFunction((f) => document.querySelector(f)?.value === 'cpu', field)
    await answered(page)
    expect((await options(page)).some((x) => x.kind === 'book'), 'T-SEARCH-008b: Enter on the suggestion runs cpu and lists results')

    // T-SEARCH-009a: the Ask row.
    await typeQuery(page, 'balloon')
    o = await options(page)
    expect(/^\s*Ask\s*Ask Agent E2: balloon/.test(o[o.length - 1].text), 'T-SEARCH-009a: the last row of "balloon" is the Ask row')
    await typeQuery(page, 'why is my vm slow?')
    o = await options(page)
    const askAt = o.findIndex((x) => /Ask Agent E2: why is my vm slow\?/.test(x.text))
    const firstHit = o.findIndex((x) => ['book', 'tools', 'tutorial', 'apps'].includes(x.kind))
    expect(askAt >= 0 && (firstHit < 0 || askAt < firstHit), 'T-SEARCH-009a: for a question the Ask row comes before the results')
    for (let k = 0; k < askAt; k++) await page.keyboard.press('ArrowDown')
    await page.keyboard.press('Enter')
    await page.waitForURL(/\/ask/)
    await page.waitForTimeout(800)
    expect(new URL(page.url()).pathname === '/ask' && /why is my vm slow\?/i.test(await page.textContent('body')), 'T-SEARCH-009a: Enter on it opens /ask with the question')

    // T-SEARCH-009b: ten queries send nothing but /api/search.
    {
      const page2 = await makePage(await browser.newContext({ viewport: { width: 1100, height: 900 } }), false)
      const seen = []
      await open(page2)
      page2.on('request', (r) => seen.push({ url: r.url(), type: r.resourceType() }))
      for (const q of ['cpu', 'memory', 'cpu -memory', '"ready time"', 'cpu OR ballooning', 'cpu*', 'part:3 memory', 'type:tool', 'why is my vm slow?', 'nonsenseword']) await typeQuery(page2, q)
      const host = new URL(base).host
      const stray = seen.filter((r) => !/\/api\/search\?q=/.test(r.url) && (new URL(r.url).host !== host ? !['image', 'font', 'stylesheet'].includes(r.type) : /\/api\//.test(r.url)))
      expect(seen.some((r) => /\/api\/search\?q=/.test(r.url)) && stray.length === 0, 'T-SEARCH-009b: ten queries send only /api/search (stray: ' + stray.map((r) => r.url).join(' ') + ')')
      await page2.context().close()
    }

    // T-SEARCH-010a, 010b and 010c: recent searches.
    {
      const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } })
      const p = await makePage(ctx)
      await open(p)
      await typeQuery(p, 'balloon')
      await p.click(`${option}[data-kind=book]`)
      await p.waitForURL((u) => u.pathname !== '/')
      await open(p)
      let rec = (await options(p)).filter((x) => x.kind === 'recent')
      expect(rec.length > 0 && /balloon/.test(rec[0].text), 'T-SEARCH-010a: "balloon" is the first recent row (' + rec.map((x) => x.text).join(' | ') + ')')
      await p.keyboard.press('Enter')
      await p.waitForFunction((f) => document.querySelector(f)?.value === 'balloon', field)
      await answered(p)
      expect((await options(p)).some((x) => x.kind === 'book'), 'T-SEARCH-010a: Enter on a recent query fills the field and lists results')
      await p.fill(field, '')
      await p.waitForTimeout(200)
      await p.click('text=Clear')
      await open(p)
      rec = (await options(p)).filter((x) => x.kind === 'recent')
      expect(rec.length === 0, 'T-SEARCH-010a: Clear empties the list after a reload')

      const words = ['alpha', 'bravo', 'charlie', 'delta', 'echo', 'foxtrot', 'golf', 'hotel', 'india']
      for (const w of words) { await open(p); await typeQuery(p, w); await p.keyboard.press('Enter'); await p.waitForTimeout(400) }
      await open(p)
      rec = (await options(p)).filter((x) => x.kind === 'recent').map((x) => x.text.replace(/^\s*Recent\s*/, '').replace('↵', '').trim())
      expect(rec.length === 8 && rec[0] === 'india' && !rec.includes('alpha'), 'T-SEARCH-010b: nine searches keep eight, newest first (' + rec.join(',') + ')')
      await typeQuery(p, 'delta'); await p.keyboard.press('Enter'); await p.waitForTimeout(400)
      await open(p)
      rec = (await options(p)).filter((x) => x.kind === 'recent').map((x) => x.text.replace(/^\s*Recent\s*/, '').replace('↵', '').trim())
      expect(rec[0] === 'delta' && rec.filter((x) => x === 'delta').length === 1, 'T-SEARCH-010b: a repeated search moves to the top and is listed once (' + rec.join(',') + ')')
      await typeQuery(p, 'q'); await p.keyboard.press('Enter'); await p.waitForTimeout(400)
      await open(p)
      rec = (await options(p)).filter((x) => x.kind === 'recent').map((x) => x.text.replace(/^\s*Recent\s*/, '').replace('↵', '').trim())
      expect(!rec.includes('q'), 'T-SEARCH-010b: a one-letter query is not saved')

      // T-SEARCH-010c: nothing sends a saved query.
      const sent = []
      p.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''} ${JSON.stringify(r.headers())}`))
      await open(p)
      await p.goto(`${base}/tools`, { waitUntil: 'networkidle' })
      const cookies = JSON.stringify(await ctx.cookies())
      expect(!sent.some((s) => /delta|india|golf/.test(s)) && !/delta|india|golf/.test(cookies), 'T-SEARCH-010c: no request, header or cookie holds a saved query')
      await ctx.close()

      const blocked = await browser.newContext({ viewport: { width: 1100, height: 900 } })
      await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new DOMException('denied', 'SecurityError') } }) })
      const bp = await makePage(blocked)
      const errors = []
      bp.on('pageerror', (e) => errors.push(String(e)))
      await open(bp)
      await typeQuery(bp, 'cpu')
      await bp.keyboard.press('Enter')
      await bp.waitForTimeout(500)
      expect(errors.length === 0, 'T-SEARCH-010b: a browser with storage blocked opens the box with no error (' + errors.join(' | ') + ')')
      await blocked.close()
    }

    // T-SEARCH-011b: the error line and the searching line.
    {
      const ctx = await browser.newContext({ viewport: { width: 1100, height: 900 } })
      const p = await makePage(ctx)
      let mode = 'ok'
      await p.route(/\/api\/search\?/, async (route) => {
        if (mode === 'fail') return route.fulfill({ status: 500, body: 'no' })
        if (mode === 'slow') await new Promise((r) => setTimeout(r, 1800))
        return route.continue()
      })
      await open(p)
      await typeQuery(p, 'cpu')
      const before = (await options(p)).filter((x) => x.kind === 'book').length
      mode = 'slow'
      await p.fill(field, 'memory')
      await p.waitForTimeout(600)
      const mid = await options(p)
      expect(/searching…/.test((await p.textContent('[data-notes]')) ?? '') && mid.filter((x) => x.kind === 'book').length === before && before > 0, 'T-SEARCH-011b: while the answer is on its way the box shows "searching…" and keeps the old results')
      await answered(p)
      mode = 'fail'
      await typeQuery(p, 'balloon')
      o = await options(p)
      expect(/not available/.test((await p.textContent('[data-notes]')) ?? '') && /Ask Agent E2: balloon/.test(o[o.length - 1]?.text ?? ''), 'T-SEARCH-011b: when the route fails the box shows the error line and the Ask row')
      await ctx.close()
    }

    // R-SEARCH-007: the box works at 375 pixels with no sideways scroll.
    {
      const ctx = await browser.newContext({ viewport: { width: 375, height: 800 } })
      const p = await makePage(ctx)
      await open(p)
      await typeQuery(p, 'capacity')
      const wide = await p.evaluate(() => { const b = document.querySelector('[role=dialog]'); return { page: document.documentElement.scrollWidth, box: b.scrollWidth - b.clientWidth } })
      expect(wide.page <= 375 && wide.box <= 0, `R-SEARCH-007: at 375 pixels the box does not scroll sideways (${JSON.stringify(wide)})`)
      await ctx.close()
    }
  } finally {
    await browser.close()
  }
}

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log(`search box tests pass${base ? ' (with the browser)' : ' (no server)'}`)
