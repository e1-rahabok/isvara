// Tests T-CONTENT-022f, T-CONTENT-035a, 035b and T-CONTENT-030a, 030o, 030b, 030d, 030f, 030g, 030i, 030j, 030l: the front page of the tutorial,
// /how-its-built, and one step page, in a browser.
//   BASE_URL=http://localhost:3000 node ../../qa/test-tutorial-contents.mjs     (CHROME_PATH names a Chrome for Playwright)
// What the server under BASE_URL has connected is told by AGENT_E2_URL and UPSTASH_REDIS_REST_URL in this process's environment, the
// same variables the server was started with. BASE_URL_OFF (nothing connected) and BASE_URL_BOTH (answer service and store) name two
// more servers for T-CONTENT-030i. CHECK_EXTERNAL=1 also opens the links to GitHub (T-CONTENT-030l).
import { readFileSync } from 'node:fs'
import { ROLES } from '../build/website/site-logic/build-your-ai/rules.mjs'
import { stepsOf } from '../build/website/site-logic/tutorial/method.mjs'
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'

const base = process.env.BASE_URL
if (!base) { console.log('test:tutorial-contents: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const w = (entry) => wordingEntry('how-its-built', entry)
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const main = { url: base, answer: Boolean(process.env.AGENT_E2_URL), store: Boolean(process.env.UPSTASH_REDIS_REST_URL) }
const counts = (d) => ({ boxes: d.answer ? 13 : 12, arrows: 12 + (d.store ? 1 : 0) + (d.answer ? 3 : 0) })
const { before, steps, more } = stepsOf(JSON.parse(readFileSync(new URL('../build/website/book/tutorial/steps.json', import.meta.url), 'utf8')))
const seenExternal = new Set()
const notices = readFileSync(new URL('../THIRD-PARTY-NOTICES.md', import.meta.url), 'utf8')

// WCAG contrast of an element's text colour against the first opaque background above it, run inside the page.
const contrastOf = (sel) => {
  // A colour may be written in any syntax the browser knows (oklch among them): a one-pixel canvas turns it into red, green, blue and opacity.
  const cx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const parse = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return { r: d[0], g: d[1], b: d[2], a: c.includes('rgba(') || c === 'transparent' ? (cx.globalAlpha, d[3] / 255) : d[3] / 255 } }
  const lum = ({ r, g, b }) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
  const out = []
  for (const el of document.querySelectorAll(sel)) {
    if (!el.getClientRects().length) continue
    const fg = parse(getComputedStyle(el).color)
    let bg = null
    for (let n = el; n && !bg; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c.a > 0.99) bg = c }
    bg ||= { r: 255, g: 255, b: 255 }
    const [a, b] = [lum(fg), lum(bg)]
    out.push({ sel, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05) })
  }
  return out
}

async function open(width, url = base, scheme = 'dark', extra = {}) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme, ...extra })
  await page.goto(`${url}/how-its-built`, { waitUntil: 'networkidle' })
  return page
}

try {
  // ---- 035a, 022f, 030a, 030b, 030d, 030f, 030g, 030j, 030l on the main server ----
  for (const width of [1280, 375]) {
    const page = await open(width)
    const cards = await page.$$eval('[data-step-card]', (l) => l.map((c) => ({ page: c.dataset.stepCard, group: c.closest('[data-step-group]').getAttribute('aria-label'), first: c.querySelector('a').getAttribute('href'), chapters: [...c.querySelectorAll('[data-step-chapters] a')].map((a) => a.getAttribute('href').split('/').pop()), drawing: c.querySelectorAll('[data-card-drawing]').length, titleLines: Math.round(c.querySelector('[data-card-title]').getBoundingClientRect().height / parseFloat(getComputedStyle(c.querySelector('[data-card-title]')).lineHeight)) })))
    expect(cards.map((c) => c.page).join() === steps.map((s) => s.page).join(), `035a at ${width}: the cards follow the step file (${cards.map((c) => c.page).join()})`)
    cards.forEach((c, i) => {
      expect(c.first === `/how-its-built/${c.page}`, `035a at ${width}: the card ${c.page} opens its page`)
      expect(c.chapters.join() === steps[i]?.chapters.join(), `035a at ${width}: the card ${c.page} links to its chapters (${c.chapters.join()})`)
      expect(c.drawing === 1, `035a at ${width}: the card ${c.page} has one drawing`)
      expect(c.group === w(i < 2 ? 'start-label' : 'loop-label'), `035a at ${width}: the card ${c.page} stands in its group`)
      if (width === 1280) expect(c.titleLines === 1, `035a at 1280: the title of ${c.page} takes one line (${c.titleLines})`)
    })
    const rest = await page.$$eval('[data-more-to-read] a', (l) => l.map((a) => a.getAttribute('href').split('/').pop()))
    expect(rest.join() === [...before, ...more, 'templates'].join(), `035a at ${width}: one line links to the rest (${rest.join()})`)
    expect(await page.$$eval('[data-tutorial-steps]', (l) => l.length) === 0, `035a at ${width}: the front page has no sidebar`)
    const targets = await page.$$eval('article a', (l) => [...new Set(l.map((a) => a.getAttribute('href')).filter((h) => h?.startsWith('/how-its-built/')))])
    for (const h of targets) { const r = await page.request.get(base + h); expect(r.status() === 200, `035a at ${width}: ${h} opens (${r.status()})`) }
    expect(await page.textContent('h1') === w('page-title'), `022f at ${width}: the page is titled ${w('page-title')}`)
    expect((await page.title()).includes(w('browser-title')), `022f at ${width}: the browser title is ${w('browser-title')}`)
    const heads = await page.$$eval('article h2, article h3', (h) => h.map((x) => x.textContent))
    expect(heads.includes(w('architecture-title')), `030a at ${width}: the page holds the heading ${w('architecture-title')}`)
    expect(!/powered by/i.test(await page.$eval('article', (e) => e.innerText)), `030a at ${width}: the page has no "Powered by"`)
    expect(await page.$$eval('article [data-architecture] img, article [data-architecture] svg image', (l) => l.length) === 0, `030a at ${width}: the section has no image`)
    const text = await page.$eval('article', (el) => el.innerText)
    const first = text.search(/\bQA\b/)
    expect(first >= 0 && /quality assurance \(QA\)|QA \(quality assurance\)/.test(text.slice(Math.max(0, first - 20), first + 25)), `035a at ${width}: the first QA on the page is defined where it first appears`)
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(wide <= 0, `035a at ${width}: the page is no wider than the screen (${wide} px over)`)

    // 030a: the buttons, one open at a time, the keys.
    const { boxes, arrows } = counts(main)
    const buttons = await page.$$('button[data-arch-box]')
    expect(buttons.length === boxes, `030a at ${width}: ${boxes} box buttons (found ${buttons.length})`)
    expect(await page.$$eval('button[data-arch-box]', (l) => l.every((b) => b.getAttribute('aria-expanded') === 'false')), `030a at ${width}: each box starts closed`)
    const detailOf = (id) => `#arch-detail-${id}`
    await page.click('[data-arch-box="book"]')
    expect(await page.isVisible(detailOf('book')), `030a at ${width}: a click opens the detail`)
    expect(await page.getAttribute('[data-arch-box="book"]', 'aria-expanded') === 'true', `030a at ${width}: an open box says so`)
    await page.click('[data-arch-box="hosting"]')
    expect(!(await page.isVisible(detailOf('book'))) && await page.isVisible(detailOf('hosting')), `030a at ${width}: a second box closes the first`)
    await page.click('[data-arch-box="hosting"]')
    expect(!(await page.isVisible(detailOf('hosting'))), `030a at ${width}: a second click closes a box`)
    await page.focus('[data-arch-box="code"]')
    await page.keyboard.press('Enter')
    expect(await page.isVisible(detailOf('code')), `030a at ${width}: Enter opens a box`)
    await page.keyboard.press('Space')
    expect(!(await page.isVisible(detailOf('code'))), `030a at ${width}: Space closes a box`)
    const outline = await page.evaluate(() => { const b = document.querySelector('[data-arch-box="code"]'); b.focus(); return getComputedStyle(b).outlineWidth })
    expect(parseFloat(outline) >= 2, `030a at ${width}: a focused box shows an outline (${outline})`)

    // 030j: after an open box, the next stop is the first link of its detail.
    await page.click('[data-arch-box="mcp"]')
    await page.focus('[data-arch-box="mcp"]')
    await page.keyboard.press('Tab')
    expect(await page.evaluate(() => document.activeElement?.closest('#arch-detail-mcp') !== null), `030j at ${width}: the next stop after an open box is in its detail`)

    // 030d: the text version.
    const sentences = await page.$$eval('[data-text-arrow]', (l) => l.map((x) => x.textContent))
    expect(sentences.length === arrows, `030d at ${width}: ${arrows} sentences in the text (found ${sentences.length})`)
    const textBoxes = await page.$$eval('[data-text-box]', (l) => l.length)
    expect(textBoxes === boxes, `030d at ${width}: ${boxes} boxes in the text (found ${textBoxes})`)
    expect(await page.$eval('[data-architecture-text]', (d) => !d.open), `030d at ${width}: the text version starts closed`)
    if (width === 1280) {
      const drawn = await page.$$eval('path[data-arrow]', (l) => l.length)
      expect(drawn === arrows && drawn === sentences.length, `030d at 1280: ${drawn} arrows drawn, ${arrows} expected, ${sentences.length} sentences`)
      expect(await page.$$eval('.arch-arrows', (l) => l.every((s) => s.getAttribute('aria-hidden') === 'true')), '030d at 1280: the arrows are hidden from assistive tools')
      // 030o: the key of each picture names each colour; a bend is rounded; an arrowhead is long and has a shaft behind it.
      const keys = await page.$$eval('[data-figure] [data-key]', (l) => l.map((k) => [...k.querySelectorAll('[data-key-item]')].map((i) => i.textContent.trim())))
      expect(keys.length === 2 && keys.every((k) => k.join('|') === ['legend-written', 'legend-agent-e2', 'legend-isvara', 'legend-service'].map(w).join('|')), `030o at 1280: each picture has a key of its four colours (${JSON.stringify(keys)})`)
      expect(await page.$$eval('[data-figure] [data-key] .key-note', (l, line) => l.every((n) => n.textContent === line), w('legend-line')), '030o at 1280: each key says what a line shows')
      const kinds = await page.$$eval('path[data-arrow]', (l) => l.map((p) => (p.getAttribute('d').match(/Q/g) || []).length))
      expect(kinds.some((k) => k > 0), '030o at 1280: a bent line has rounded corners')
      const head = await page.$eval('marker', (m) => ({ w: Number(m.getAttribute('markerWidth')), units: m.getAttribute('markerUnits') }))
      expect(head.w >= 14 && head.units === 'userSpaceOnUse', `030o at 1280: the arrowhead is 14 px long or more (${head.w})`)
      // The lines do not run through each other: no two drawn paths share a segment or cross (tested on the fixture in test-architecture-route.mjs; here the drawn count is checked against the sentences).
      expect(await page.$$eval('[data-figure="serve"] [data-arch-anchor]', (l) => l.length) >= 1, '030o at 1280: the second picture shows its anchor from the first')
    }
    // 030f: Built with.
    const built = await page.$$eval('[data-built-with]', (l) => l.map((li) => ({ id: li.dataset.builtWith, text: li.textContent, a: li.querySelector('a')?.getAttribute('href'), rel: li.querySelector('a')?.getAttribute('rel'), lic: li.querySelector('[data-licence]')?.textContent })))
    const names = ['Next.js', 'React', 'Vercel', 'Upstash Redis', 'GitHub', 'SheetJS', 'Model Context Protocol SDK', ...(main.answer ? ['Gemma 4 31B'] : [])]
    for (const n of names) expect(built.some((b) => b.text.startsWith(n)), `030f at ${width}: Built with names ${n}`)
    expect(main.answer === built.some((b) => b.id === 'gemma'), `030f at ${width}: Gemma is listed only with an answer service`)
    for (const b of built) { expect(/^https:\/\//.test(b.a ?? '') && new URL(b.a).hostname !== 'isvara.io' && b.rel === 'noopener noreferrer', `030f at ${width}: ${b.id} links outside with rel noopener noreferrer`) }
    const lic = (pkg) => (notices.split('\n').find((l) => l.startsWith('|') && l.includes(pkg)) ?? '').split('|')[3]?.trim()
    for (const [id, pkg] of [['next', '`next`'], ['react', '`react`'], ['sheetjs', '`xlsx`'], ['mcp', '`@modelcontextprotocol/sdk`']]) {
      expect(built.find((b) => b.id === id)?.lic === lic(pkg), `030f at ${width}: the licence of ${id} equals the notices (${built.find((b) => b.id === id)?.lic} against ${lic(pkg)})`)
    }
    expect(await page.$$eval('article img[alt=""][width="40"]', (l) => l.length) === 0, `030f at ${width}: no product mark`)
    // 030l: every link inside the boxes resolves.
    const hrefs = await page.$$eval('[id^="arch-detail-"] a', (l) => [...new Set(l.map((a) => a.getAttribute('href')))])
    for (const h of hrefs) {
      if (h.startsWith('/')) { const r = await page.request.get(base + h); expect(r.status() === 200, `030l at ${width}: ${h} opens (${r.status()})`) }
      else if (process.env.CHECK_EXTERNAL && !seenExternal.has(h)) {
        seenExternal.add(h)
        let status = 0
        for (let i = 0; i < 4; i++) { status = (await page.request.get(h)).status(); if (status !== 429) break; await new Promise((r) => setTimeout(r, 4000 * (i + 1))) }
        // 429 is GitHub asking to slow down, not a broken link: say so and go on.
        if (status === 429) console.log(`030l: ${h} not read, GitHub answered 429`)
        else expect(status === 200, `030l: ${h} answers 200 (${status})`)
      }
    }
    // No script: the same sentences are in the HTML the server sends.
    if (width === 1280) {
      const html = await (await page.request.get(`${base}/how-its-built`)).text()
      for (const key of ['arrow-specification-code', 'arrow-pins-code', 'arrow-code-checks']) expect(html.includes(w(key)), `030d: the HTML holds the sentence ${key}`)
      expect(!/planned|coming soon|\bwill\b/i.test(await page.$eval('[data-architecture]', (e) => e.textContent)), '030e: no word of the future in the section')
    }
    await page.close()
  }

  // ---- 035b: a step page, and a chapter of the same step ----
  for (const width of [1280, 375]) {
    const at = 1
    const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: 'dark' })
    const nav = width === 1280 ? '.sig-tut-side' : '.sig-tut-top'
    for (const slug of [steps[at].page, steps[at].chapters[0]]) {
      await page.goto(`${base}/how-its-built/${slug}`, { waitUntil: 'networkidle' })
      const side = await page.$eval(nav, (n) => ({ steps: [...n.querySelectorAll('[data-tutorial-steps] > li > div > a')].map((a) => a.getAttribute('href').split('/').pop()), chapters: [...n.querySelectorAll('[data-tutorial-chapters] a')].map((a) => a.getAttribute('href').split('/').pop()), more: n.querySelector('[data-tutorial-more]').open }))
      expect(side.steps.join() === steps.map((s) => s.page).join(), `035b at ${width}: beside ${slug} stand the six steps (${side.steps.join()})`)
      expect(side.chapters.join() === steps[at].chapters.join(), `035b at ${width}: beside ${slug} stand only the chapters of its step (${side.chapters.join()})`)
      expect(!side.more, `035b at ${width}: the group More is closed on ${slug}`)
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(over <= 0, `035b at ${width}: ${slug} is no wider than the screen (${over} px over)`)
    }
    await page.goto(`${base}/how-its-built/${steps[at].page}`, { waitUntil: 'networkidle' })
    const leads = await page.$$eval('[data-part="steps"] ol > li', (l) => l.map((li) => { const who = li.querySelector('.byai-who'); return { who: who?.textContent, fill: who && getComputedStyle(who).backgroundColor } }))
    const rgb = (hex) => `rgb(${[1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).join(', ')})`
    expect(leads.length >= 3 && leads.every((s) => (s.who === 'You' && s.fill === rgb(ROLES.you.fill)) || (s.who === 'With AI' && s.fill === rgb(ROLES.ai.fill))), `035b at ${width}: each step says who acts, in the colour of the pictures (${JSON.stringify(leads)})`)
    const pictures = await page.$$eval('article picture img', async (l) => { for (const i of l) { i.loading = 'eager'; await i.decode().catch(() => {}) } return l.map((i) => ({ src: i.currentSrc, w: i.naturalWidth })) })
    expect(pictures.length === 2 && pictures.every((p) => p.w > 0 && p.src.endsWith('-narrow.svg') === (width === 375)), `035b at ${width}: two pictures, ${width === 375 ? 'narrow' : 'wide'} (${JSON.stringify(pictures)})`)
    const last = await page.$$eval('article a', (l) => l[l.length - 1].getAttribute('href'))
    expect(last === `/how-its-built/${steps[at + 1].page}`, `035b at ${width}: the last link leads to the next step (${last})`)
    await page.close()
  }

  // ---- 030b and 030g: widths and themes ----
  for (const scheme of ['dark', 'light']) {
    for (const width of [375, 1000]) {
      const page = await open(width, base, scheme)
      for (const id of ['book', 'knowledge', 'specification', 'pins', 'code', 'checks', 'hosting', 'reading', 'tools', 'mcp', 'guard', 'stores', ...(main.answer ? ['answers'] : [])]) {
        await page.click(`[data-arch-box="${id}"]`)
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(over <= 0, `030b at ${width} ${scheme}: no sideways scroll with ${id} open (${over} px)`)
      }
      const small = await page.$$eval('[data-architecture] *', (l) => l.filter((e) => e.children.length === 0 && e.textContent.trim() && e.getClientRects().length && parseFloat(getComputedStyle(e).fontSize) < 14).map((e) => e.textContent.slice(0, 30)))
      expect(small.length === 0, `030b at ${width} ${scheme}: no text under 14 px (${small.slice(0, 3).join(' | ')})`)
      const pos = await page.$$eval('[data-arch-box]', (l) => l.map((b) => { const r = b.getBoundingClientRect(); return { x: Math.round(r.left), w: Math.round(r.width), id: b.dataset.archBox } }))
      if (width === 375) {
        expect(new Set(pos.map((p) => p.x)).size === 1, `030b at 375 ${scheme}: the boxes sit in one column`)
        const order = await page.$$eval('[data-arch-box]', (l) => l.map((b) => b.dataset.archBox))
        expect(order.join() === ['book', 'knowledge', 'specification', 'pins', 'code', 'checks', 'hosting', 'reading', 'tools', 'mcp', 'guard', 'stores', ...(main.answer ? ['answers'] : [])].join(), `030b at 375 ${scheme}: the boxes follow the order of the bands`)
        expect(await page.$$eval('[data-band-arrow]', (l) => l.length) === 2, `030b at 375 ${scheme}: one arrow between two bands, twice`)
        expect(await page.$$eval('path[data-arrow]', (l) => l.length) === 0, `030b at 375 ${scheme}: no drawn lines on a phone`)
      } else {
        for (const [figure, count] of [['build', 2], ['serve', 3]]) {
          const names = await page.$$eval(`[data-figure="${figure}"] [data-band-name]`, (l) => l.map((b) => { const r = b.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top) } }))
          expect(names.length === count && names.every((b, i) => i === 0 || b.x > names[i - 1].x) && names.every((b) => b.y === names[0].y), `030b at 1000 ${scheme}: the ${count} bands of the ${figure} picture sit side by side`)
        }
      }
      for (const h of await page.$$eval('[data-arch-box]', (l) => l.map((b) => b.getBoundingClientRect().height))) expect(h >= 44, `030b at ${width} ${scheme}: a box is at least 44 px tall (${h})`)
      // 030g: contrast of the words, with one box open.
      await page.click('[data-arch-box="hosting"]')
      const ratios = await page.evaluate(contrastOf, '.arch-title, .arch-line, .arch-detail p, .arch-detail li, .arch-detail a, .arch-band-name, .arch-hint, .arch-built li')
      const low = ratios.filter((r) => r.ratio < 4.5)
      expect(low.length === 0, `030g at ${width} ${scheme}: contrast of at least 4.5 (lowest ${Math.min(...ratios.map((r) => r.ratio)).toFixed(2)} in ${low[0]?.sel ?? ''})`)
      await page.close()
    }
  }

  // ---- 030i: what the deployment has connected ----
  const servers = [main]
  if (process.env.BASE_URL_OFF) servers.push({ url: process.env.BASE_URL_OFF, answer: false, store: false })
  if (process.env.BASE_URL_BOTH) servers.push({ url: process.env.BASE_URL_BOTH, answer: true, store: true })
  for (const d of servers) {
    const page = await open(1280, d.url)
    const c = counts(d)
    const label = `030i (answer ${d.answer}, store ${d.store})`
    expect(await page.$$eval('button[data-arch-box]', (l) => l.length) === c.boxes, `${label}: ${c.boxes} boxes`)
    expect(await page.$$eval('path[data-arrow]', (l) => l.length) === c.arrows, `${label}: ${c.arrows} arrows drawn`)
    expect(await page.$$eval('[data-text-arrow]', (l) => l.length) === c.arrows, `${label}: ${c.arrows} sentences`)
    const text = await page.$eval('[data-architecture]', (e) => e.textContent)
    const has = (entry) => text.includes(w(entry))
    expect(has('box-guard-off') === !d.answer && has('box-guard-answers') === d.answer, `${label}: the guard box says what is connected`)
    expect(has('box-answers-title') === d.answer && has('box-mcp-ask') === d.answer && has('arrow-guard-answers') === d.answer, `${label}: Agent E2 as the answerer appears only with an answer service`)
    expect(has('box-stores-off') === !d.store && has('box-stores-redis') === d.store && has('arrow-guard-stores') === d.store, `${label}: the Redis sentences appear only with a store`)
    expect(!/Agent E2 answers/.test(text) || d.answer, `${label}: no "Agent E2 answers" without an answer service`)
    await page.close()
  }
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:tutorial-contents: /how-its-built passes at 1,280, 1,000 and 375 pixels in both themes')
