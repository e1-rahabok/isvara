// T-SITE-002a (R-SITE-002), T-SITE-009a and T-SITE-009b (R-SITE-009): the home page in a browser.
//   BASE_URL=http://localhost:3000 node ../../qa/test-home.mjs     (CHROME_PATH names a Chrome for Playwright)
// The parts that exist are checked in the order of requirements/pages/home.md: the title on one line, the main text beside the big picture, search and Ask across the full width, the two
// applications on a row of their own, the Tools row, the quote and the quiz on one row, the Book by itself, Spec-driven Development. The quote of the week, the quiz of the week and the page for leaders belong to other
// requirements (R-SITE-012, R-PRACTICE-008, R-SITE-014): here only that the quote stands in the answer's box, and that the quiz of the week and
// CIO brief show exactly when their pages are built. The phone's home page (R-SITE-008, T-SITE-008a) is checked at 375 pixels at the end.
import { existsSync } from 'node:fs'
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'

const base = process.env.BASE_URL
if (!base) { console.log('test:home: no BASE_URL; nothing run'); process.exit(0) }
const built = (a) => existsSync(new URL(`../build/website/app/${a.replace(/^\//, '')}/page.tsx`, import.meta.url)) || ['(practice)', '(reading)', '(about)', '(asking)', '(tools)'].some((g) => existsSync(new URL(`../build/website/app/${g}/${a.replace(/^\//, '')}/page.tsx`, import.meta.url)))
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
// The order of requirements/pages/home.md (the author, 2026-12-05): title, search and Ask beside the big picture; the two applications beside the quote; the quiz beside the quote; the Book by itself; then Spec-driven Development and Build Your AI (the author, 2026-12-23: no welcome strip) beside Spec-driven Development.
const SEL = ['[data-home-picture]', '[data-home-search]', '[data-home-applications]', '[data-home-answer]', '[data-home-quote]', '[data-home-paths]', '[data-home-built]', '[data-home-build-ai]']
try {
  // T-SITE-002a, at 1,440 pixels, as a first visit.
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const cookies = []
  const page = await ctx.newPage()
  page.on('response', async (r) => { if (r.url().startsWith(base) && r.headers()['set-cookie']) cookies.push(r.url()) })
  const errors = []
  page.on('console', (m) => { if (m.type() === 'error' && !/_vercel|Failed to load resource/.test(m.text())) errors.push(m.text()) })
  await page.goto(base + '/', { waitUntil: 'networkidle' })
  const boxes = []
  for (const s of SEL) {
    const b = await page.locator(s).first().boundingBox()
    expect(!!b, `002a: the part ${s} shows`)
    if (b) boxes.push({ s, ...b })
  }
  const tops = boxes.map((b) => b.y)
  expect(boxes.length === SEL.length && tops.every((t, i) => i === 0 || t >= tops[i - 1] - 1), `002a: the parts come in order (${boxes.map((b) => `${b.s}@${Math.round(b.y)}`).join(' ')})`)
  const an = boxes.find((b) => b.s === '[data-home-answer]')
  const ap1 = boxes.find((b) => b.s === '[data-home-applications]'), pi1 = boxes.find((b) => b.s === '[data-home-picture]'), se1 = boxes.find((b) => b.s === '[data-home-search]')
  expect(ap1 && an && an.y >= ap1.y + ap1.height - 1, '002a: the quote row comes under the applications and the Tools row')
  expect(pi1 && se1 && pi1.y + pi1.height <= se1.y + 1 && se1.y + se1.height <= ap1.y, '002a: the big picture sits above the search box, and the search box above the applications')
  const dl = boxes.find((b) => b.s === '[data-home-built]'), ba = boxes.find((b) => b.s === '[data-home-build-ai]')
  expect(dl && ba && ba.y >= dl.y + dl.height - 1 && Math.abs(ba.width - dl.width) < 2, '026b: Build Your AI stands directly under Spec-driven Development, at the same width')
  expect((await page.locator('a[data-home-build-ai]').getAttribute('href')) === '/build-your-ai' && (await page.locator('[data-home-build-ai] svg').textContent()).replace(/\s+/g, ' ').trim() === 'Messy filesKnowledge for the modelReview copy', '026b: Build Your AI is one link to /build-your-ai with the three boxes and no other drawing text')
  const paths = boxes.find((b) => b.s === '[data-home-paths]')
  const others = boxes.filter((b) => !['[data-home-paths]', '[data-home-search]'].includes(b.s))
  expect(paths && others.every((o) => paths.width >= o.width - 1 && paths.height > o.height), '002a: at 1,440 pixels the three paths are the tallest part and at least as wide as any other')
  expect(paths && paths.width >= 1200 && an && paths.y >= an.y + an.height - 1, `002a: the Book stands by itself on a row at the full width, under the quote row (${Math.round(paths.width)} px)`)
  // T-SITE-002f: one-line title, the big picture as one link, search and Ask across the full width, at three desktop widths. A page of its own, so that the visit it records leaves the first visit of the other checks alone.
  const pf = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage()
  await pf.goto(base + '/', { waitUntil: 'networkidle' })
  for (const width of [1440, 1024, 768]) {
    await pf.setViewportSize({ width, height: 900 })
    const t = await pf.locator('main h1').first().evaluate((e) => ({ h: e.getBoundingClientRect().height, lh: parseFloat(getComputedStyle(e).lineHeight), x: e.getBoundingClientRect().x }))
    expect(t.h <= t.lh * 1.2, `002f: at ${width} pixels the title is one line (${Math.round(t.h)} px high, one line is ${Math.round(t.lh)})`)
    const intro = await pf.locator('.home-top-main p').first().boundingBox()
    const pic = await pf.locator('[data-home-picture]').first().boundingBox()
    const sea = await pf.locator('[data-home-search]').first().boundingBox()
    const askb = await pf.locator('.home-ask').first().boundingBox()
    const content = await pf.locator('main section').first().evaluate((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { left: r.left + parseFloat(cs.paddingLeft), right: r.right - parseFloat(cs.paddingRight) } })
    if (width >= 901) expect(Math.abs(pic.y - intro.y) <= 20 && pic.x >= intro.x + intro.width - 1, `002f: at ${width} pixels the big picture starts at the height of the main text, to its right (picture ${Math.round(pic.y)}, text ${Math.round(intro.y)})`)
    expect(pic.y + pic.height <= sea.y + 1, `002f: at ${width} pixels the big picture is above the search box`)
    for (const [n, b] of [['search box', sea], ['Ask box', askb]]) expect(Math.abs(b.x - content.left) <= 2 && Math.abs(b.x + b.width - content.right) <= 2, `002f: at ${width} pixels the ${n} spans the width of the content (${Math.round(b.x)} to ${Math.round(b.x + b.width)}, content ${Math.round(content.left)} to ${Math.round(content.right)})`)
  }
  await pf.setViewportSize({ width: 1440, height: 900 })
  const pl = pf.locator('a[data-home-picture]')
  expect(await pl.getAttribute('href') === '/concept' && (await pl.getAttribute('aria-label') || '').length > 10, '002f: the big picture is one link to /concept with an accessible name')
  const names = (await pl.locator('svg text').allTextContents()).join('|')
  expect(names === 'The Book|The AI Brain|The Site|The Data|The Demo|The Workshop', `002f: the big picture holds the six names and no other text (${names})`)
  const arrows = (await pl.locator('[data-arrow]').evaluateAll((e) => e.map((a) => a.getAttribute('data-arrow')))).sort().join(' ')
  expect(arrows === ['book>brain', 'book>site', 'book>workshop', 'brain>data', 'brain>demo', 'brain>site', 'data>demo', 'demo>workshop', 'site>workshop'].join(' '), `002f: the big picture's arrows are the concept drawing's, with the Workshop last and the Site fed by the Book (${arrows})`)
  // The shape and the arrows (the author, 2026-12-06): the Workshop is the rightmost box, the drawing is wider than tall, and no arrow runs through a box that is not its end.
  const geo = await pl.evaluate((root) => {
    const svg = root.querySelector('svg'), vb = svg.viewBox.baseVal
    const boxes = [...svg.querySelectorAll('[data-box]')].map((r) => ({ k: r.getAttribute('data-box'), x: +r.getAttribute('x'), y: +r.getAttribute('y'), w: +r.getAttribute('width'), h: +r.getAttribute('height') }))
    const byKey = Object.fromEntries(boxes.map((b) => [b.k, b]))
    const dist = (pt, b) => Math.hypot(Math.max(b.x - pt.x, 0, pt.x - (b.x + b.w)), Math.max(b.y - pt.y, 0, pt.y - (b.y + b.h)))
    const problems = [], ends = {}
    const through = []
    for (const p of svg.querySelectorAll('[data-arrow]')) {
      const id = p.getAttribute('data-arrow'), L = p.getTotalLength(), [from, to] = id.split('>')
      if (!byKey[from] || !byKey[to]) { problems.push(`${id} names a box the drawing does not have`); continue }
      ends[id] = [from, to]
      const p0 = p.getPointAtLength(0), p1 = p.getPointAtLength(L)
      if (dist(p0, byKey[from]) > 4) problems.push(`${id} does not start at ${from}`)
      if (dist(p1, byKey[to]) > 4) problems.push(`${id} does not end at ${to}`)
      for (let t = 0; t <= L; t += 1) {
        const pt = p.getPointAtLength(t)
        for (const b of boxes) if (!ends[id].includes(b.k) && pt.x > b.x + 1 && pt.x < b.x + b.w - 1 && pt.y > b.y + 1 && pt.y < b.y + b.h - 1) through.push(`${id} through ${b.k}`)
      }
    }
    const right = boxes.reduce((m, b) => (b.x + b.w > m.x + m.w ? b : m))
    return { problems, vw: vb.width, vh: vb.height, right: right.k, through: [...new Set(through)], maxX: Math.max(...boxes.map((b) => b.x + b.w)), maxY: Math.max(...boxes.map((b) => b.y + b.h)) }
  })
  expect(geo.right === 'workshop', `002f: the Workshop is the rightmost box (${geo.right})`)
  expect(geo.vw >= 2 * geo.vh && geo.maxX <= geo.vw && geo.maxY <= geo.vh, `002f: the big picture is wider than tall and holds every box (${geo.vw} x ${geo.vh})`)
  expect(geo.problems.length === 0, `002f: every arrow starts at the box it names and ends at the box it names (${geo.problems.join('; ')})`)
  expect(geo.through.length === 0, `002f: no arrow runs through a box that is not its end (${geo.through.join(', ')})`)
  // The arrows have room (the author, 2026-12-06): the card fills the space beside the main text, and every gap between two boxes is at least 40 drawing units.
  await pf.setViewportSize({ width: 1440, height: 900 })
  const room = await pl.evaluate((root) => {
    const svg = root.querySelector('svg'), c = root.getBoundingClientRect(), t = document.querySelector('.home-top-main p').getBoundingClientRect()
    const bs = [...svg.querySelectorAll('[data-box]')].map((r) => ({ x: +r.getAttribute('x'), w: +r.getAttribute('width') }))
    const edges = [...new Set(bs.map((b) => b.x))].sort((a, b) => a - b)
    let gap = Infinity
    for (let i = 1; i < edges.length; i++) gap = Math.min(gap, edges[i] - Math.max(...bs.filter((b) => b.x === edges[i - 1]).map((b) => b.x + b.w)))
    return { left: c.left - t.right, right: c.right, gap }
  })
  const contentRight = await pf.locator('main section').first().evaluate((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.right - parseFloat(cs.paddingRight) })
  expect(room.left >= -1 && room.left <= 60 && Math.abs(room.right - contentRight) <= 2, `002f: at 1440 pixels the big picture's card fills the space from the main text to the content's right edge (${Math.round(room.left)} pixels after the text, right edge ${Math.round(room.right)}, content ${Math.round(contentRight)})`)
  expect(room.gap >= 40, `002f: every gap between two boxes of the drawing is at least 40 units wide (${room.gap})`)
  for (const w of [1440, 1024]) {
    await pf.setViewportSize({ width: w, height: 900 })
    const fit = await pl.evaluate((root) => { const c = root.getBoundingClientRect(), svg = root.querySelector('svg'), r = svg.getBoundingClientRect(); return { inside: r.left >= c.left - 0.5 && r.right <= c.right + 0.5 && r.bottom <= c.bottom + 0.5, text: 17.5 * r.width / svg.viewBox.baseVal.width } })
    expect(fit.inside, `002f: at ${w} pixels the drawing fits inside its card`)
    expect(fit.text >= 11, `002f: at ${w} pixels the names in the drawing are at least 11 pixels high (${fit.text.toFixed(1)})`)
  }
  await pf.locator('[data-home-search]').first().focus()
  let focused = false
  for (let i = 0; i < 40 && !focused; i++) { await pf.keyboard.press('Shift+Tab'); focused = await pf.evaluate(() => document.activeElement?.getAttribute('data-home-picture') !== null && document.activeElement?.tagName === 'A') }
  expect(focused, '002f: the big picture takes focus from the keyboard')
  if (focused) expect(await pl.evaluate((e) => getComputedStyle(e).outlineStyle !== 'none'), '002f: the focused big picture shows an outline')
  await pf.keyboard.press('Enter')
  await pf.waitForURL(/\/concept$/)
  expect(pf.url().endsWith('/concept'), '002f: Enter on the big picture opens the concept page')
  await pf.context().close()
  const hrefs = await page.$$eval('main a[href^="/"]', (l) => [...new Set(l.map((a) => a.getAttribute('href').split('#')[0]))])
  for (const h of hrefs) expect((await page.request.get(base + h)).status() === 200, `002a: ${h} resolves`)
  {
    const bk = page.locator('[data-home-paths]').first()
    const txt = await bk.textContent()
    expect(!/\bRead\b/.test((await bk.locator('h2').evaluate((e) => e.previousElementSibling?.textContent || ''))), '002a: the Book box has no small label above its title')
    expect(await bk.locator('a', { hasText: 'The SP5 Framework' }).getAttribute('href') === '/read/part-1/your-private-cloud/sp5-framework', '002a: The SP5 Framework opens /read/part-1/your-private-cloud/sp5-framework directly')
    expect(!txt.includes('Its steps, in order') && !txt.includes('From an object'), '002a: the old framework link and "From ..." labels are gone')
    expect(await bk.locator('a', { hasText: 'Read as a book' }).getAttribute('href') === '/learn', '002a: "Read as a book" is one link to /learn')
    expect(!txt.includes('Open the Book') && (await bk.locator('a.h-fill').count()) === 0, '002a: the Book box has no Open the Book button (the author, 2026-12-07)')
    const bt = page.locator('a[data-home-built]')
    expect((await bt.count()) === 1 && (await bt.getAttribute('href')) === '/how-its-built' && !(await bt.textContent()).includes('Read the tutorial'), '002a: Spec-driven Development is one link to /how-its-built, with no link line (the author, 2026-12-07)')
    if ((await page.viewportSize()).width >= 768) {
      const m = await bk.locator('.hg-book-main').boundingBox(), o = await bk.locator('.hg-book-order').boundingBox()
      expect(o.x >= m.x + m.width - 1 && o.width < m.width && (await bk.locator('.hg-book-order').textContent()).includes('Executive Summary'), `002a: the Book box has two columns; the right one, with the Parts in order, is narrower (${Math.round(m.width)} and ${Math.round(o.width)})`)
    }
  }
  for (const t of ['Executive Summary', 'The SP5 Framework', 'By Objects', 'By Technologies', 'By Operations']) expect((await page.textContent('[data-home-paths]')).includes(t), `002a: the paths name "${t}"`)
  // The two applications: PCM first; the Your own vCenter card exactly when the hosted copy is in the build.
  const cards = await page.$$eval('[data-app]', (l) => l.map((e) => e.getAttribute('data-app')))
  const live = existsSync(new URL('../build/website/public/applications/your-own-vcenter/index.html', import.meta.url))
  expect(cards.join() === (live ? 'pcm,your-own-vcenter' : 'pcm'), `002a: the application cards are ${live ? 'PCM then Your own vCenter' : 'PCM alone'} (${cards.join()})`)
  // T-SITE-002i: each card is one link to the hosted copy, with a screenshot, and none of the three link lines (the author, 2026-12-07).
  for (const c of cards) {
    const el = page.locator(`[data-app="${c}"]`).first()
    const tag = await el.evaluate((e) => e.tagName)
    const t = await el.innerText()
    const hasLink = tag === 'A'
    expect(!/How to get it|Runs in your private cloud|Try the hosted copy/.test(t), `002i: the ${c} card holds none of "How to get it", "Runs in your private cloud", "Try the hosted copy" (${JSON.stringify(t)})`)
    if (hasLink) expect(!!(await el.getAttribute('href')) && (await el.locator('a').count()) === 0, `002i: the ${c} card is one link as a whole and holds no link inside`)
    else expect(c === 'pcm' && /not open yet/.test(t), `002i: only a card with no hosted copy is not a link (${c})`)
    const img = el.locator('img').first()
    const meta = await img.evaluate((i) => ({ alt: i.alt, w: i.getAttribute('width'), h: i.getAttribute('height'), lazy: i.loading }))
    expect(meta.alt.length > 10 && +meta.w > 0 && +meta.h > 0 && meta.lazy === 'lazy', `002i: the ${c} picture has alt text, a width, a height and loads lazily (${JSON.stringify(meta)})`)
    await img.scrollIntoViewIfNeeded()
    await page.waitForTimeout(150)
    const g = await el.evaluate((e) => { const r = e.getBoundingClientRect(), i = e.querySelector('img').getBoundingClientRect(), h = e.querySelector('h3').getBoundingClientRect(); return { cardRight: r.right, imgLeft: i.left, imgRight: i.right, cardLeft: r.left, imgW: i.width, imgH: i.height, titleRight: h.right, loaded: e.querySelector('img').naturalWidth > 0 } })
    expect(g.loaded && g.imgLeft >= g.cardLeft + (g.cardRight - g.cardLeft) * 0.45 && g.imgRight <= g.cardRight + 0.5 && g.imgW >= 200 && g.imgW <= 330, `002i: the ${c} picture loads and stands on the right of its card, small (${JSON.stringify(g)})`)
  }
  // The part has no label and no heading, and the first card's title stands alone (the author, 2026-12-06).
  expect(await page.locator('[data-home-applications] h2').count() === 0, '002a: the application cards have no heading above them')
  const cardsText = await page.textContent('[data-home-applications]')
  expect(!['title-both', 'title-one'].some((e) => cardsText.includes(wordingEntry('applications', e))), '002a: the application cards carry no heading text')
  expect((await page.locator('[data-app="pcm"]').first().innerText()).split('Private Cloud Manager').length - 1 === 1, '002a: the first card names Private Cloud Manager once, as its title')
  const t1 = await page.locator('[data-app="pcm"] h3').boundingBox(), ap0 = await page.locator('[data-home-applications]').boundingBox()
  expect(t1 && ap0 && t1.y - ap0.y < 40, '002a: no gap above the first card title')
  // The answer, then the quote of the week in the same box (R-SITE-002); the quiz of the week under it, and CIO brief, only once their pages are built.
  expect(await page.locator('[data-home-answer] [data-quote-of-the-week]').count() === 1, '002a: the quote of the week stands inside the answer box')
  expect(/^\/week\/\d{4}-w\d{2}$/.test(await page.locator('[data-quote-of-the-week]').first().getAttribute('href')), '002a: the quote opens its week')
  expect(await page.locator('[data-home-quiz]').count() === (built('practice/week') ? 1 : 0), '002a: the quiz of the week shows exactly when /practice/week is built')
  expect(await page.locator('[data-home-leaders]').count() === (built('leaders') ? 1 : 0), '002a: CIO brief shows exactly when /leaders is built')
  const qq = (await page.locator('[data-home-quiz]').count()) ? await page.locator('[data-home-quiz]').first().boundingBox() : null
  if (qq) expect(Math.abs(qq.y - an.y) < 1 && an.x + an.width <= qq.x && Math.abs(qq.height - an.height) < 2 && Math.abs(qq.width - an.width) < 2, '002a: the quiz of the week stands beside the quote, to its right, of the same height and half the width')
  const apps2 = await page.locator('[data-app]').evaluateAll((els) => els.map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height] }))
  if (apps2.length === 2) expect(Math.abs(apps2[0][1] - apps2[1][1]) < 1 && Math.abs(apps2[0][3] - apps2[1][3]) < 2 && Math.abs(apps2[0][2] - apps2[1][2]) < 2 && apps2[0][2] > 560, '002a: the two application cards stand side by side, each half the width, of equal height')
  // T-SITE-002g: the Tools row is under the applications, above the quote, full width, with two cards and a link to /tools; the TCO card links only once its page is built.
  {
    const row = await page.locator('[data-home-tools]').first().boundingBox()
    const dl = await page.locator('[data-home-built]').first().boundingBox()
    const cards = await page.locator('[data-home-tool]').count()
    const main = await page.locator('[data-home-paths]').first().boundingBox()
    expect(!!row && cards === 2, `002g: the Tools row shows with two cards (${cards})`)
    const apb = await page.locator('[data-home-applications]').first().boundingBox()
    if (row && apb && main) expect(row.y >= apb.y + apb.height - 1 && row.y + row.height <= an.y + 1 && row.width >= 1200, `002g: the Tools row is under the applications, above the quote and the Book, full width (${Math.round(row.width)} px)`)
    expect(await page.locator('a[data-home-tool="capacity-planner"][href="/tools/capacity-planner"]').count() === 1, '002g: the Capacity planner card is one link to /tools/capacity-planner')
    expect(await page.locator('[data-home-tools] a[href="/tools"]').count() === 1 && await page.locator('a[data-home-tools-more][href="/tools"]').count() === 1, '002g: "More tools" is one link to /tools')
    const tmore = await page.locator('[data-home-tools-more]').first().boundingBox(), tcap = await page.locator('[data-home-tool="capacity-planner"]').first().boundingBox()
    expect(!!tmore && !!tcap && Math.abs(tmore.width * 2 - tcap.width) < 4 && Math.abs(tmore.y - tcap.y) < 1, '002g: the "More tools" card is half the width of the Capacity planner card, on the same row')
    expect((await page.locator('[data-home-tools]').first().innerText()).split('\n')[0].trim() === 'Tools', '002g: the Tools row opens with the heading "Tools" and no small label above it')
    expect(await page.locator('a[data-home-tool="tco-calculator"][href="/tools/tco-calculator"]').count() === (built('tools/tco-calculator') ? 1 : 0), '002g: the TCO card is a link exactly when /tools/tco-calculator is built')
    // T-SITE-002i: the large section, the pictures, no link line and no arrow.
    const panel = await page.locator('[data-home-tools-panel]').first().boundingBox()
    const head = await page.locator('[data-home-tools] h2').first().boundingBox()
    const cardsBox = await page.locator('[data-home-tools] [data-home-tool], [data-home-tools-more]').evaluateAll((l) => l.map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.right, b.bottom] }))
    expect(panel && head && cardsBox.length === 3 && head.y >= panel.y && cardsBox.every((c) => c[0] >= panel.x && c[2] <= panel.x + panel.width && c[3] <= panel.y + panel.height) && panel.width >= 1200 && panel.y + panel.height <= an.y, `002i: the Tools heading and its three cards stand inside one large panel above the quote (${JSON.stringify(panel)})`)
    const tt = await page.locator('[data-home-tools]').first().innerText()
    expect(!/Open the planner|Follow the flow|→/.test(tt), '002i: the Tools cards have no link line and no arrow')
    for (const name of ['capacity-planner', 'tco-calculator']) {
      const sel = `[data-home-tool="${name}"] img, [data-home-tool="${name}"] img`
      expect(await page.locator(sel).count() >= 1, `002i: the ${name} card has a picture`)
    }
    const imgs = await page.locator('[data-home-tools] img').evaluateAll((l) => l.map((i) => ({ alt: i.alt, w: i.getAttribute('width'), h: i.getAttribute('height'), lazy: i.loading, shown: getComputedStyle(i).display !== 'none', src: i.getAttribute('src') })))
    expect(imgs.length === 6 && imgs.every((i) => i.alt.length > 10 && +i.w > 0 && +i.h > 0 && i.lazy === 'lazy'), `002i: each tool picture, in both themes, has alt text, a width, a height and loads lazily (${imgs.length})`)
    expect(imgs.filter((i) => i.shown).length === 3 && imgs.filter((i) => i.shown).every((i) => /-dark\.webp$/.test(i.src)), '002i: in the dark theme the three dark pictures show and the light ones do not')
    for (const i of imgs) expect((await page.request.get(base + i.src)).status() === 200, `002i: ${i.src} resolves`)
  }
  // T-SITE-002i: the quiz heading, the quote box, the arrow lines, the method diagram.
  {
    expect((await page.locator('[data-home-quiz] h2').count()) === 0 || (await page.locator('[data-home-quiz] h2').first().innerText()).trim() === 'Test your skills', '002i: the quiz box is headed "Test your skills"')
    expect(!(await page.textContent('body')).includes("Questions on this week's quote"), '002i: the old quiz heading is gone')
    const qb = await page.locator('[data-quote-of-the-week]').first().evaluate((el) => ({ text: el.textContent.replace(/\s+/g, ' ').trim(), quotes: el.querySelectorAll('[data-quote]').length, corr: el.querySelector('[data-correction]')?.textContent.replace(/\s+/g, ' ').trim() ?? null, label: !!el.querySelector('[data-wrong-label]') }))
    expect(qb.quotes === 1 && !qb.label && !/Wrong/.test(qb.text) && !/Open the page for this quote/.test(qb.text), `002i: the quote box holds one quote, no label "Wrong" and no link line (${JSON.stringify(qb)})`)
    if (qb.corr) {
      const intro = wordingEntry('home', 'correction-intro')
      const body = qb.corr.startsWith(intro) ? qb.corr.slice(intro.length).trim() : qb.corr
      const n = body.split(/(?<=[.!?]["”’]?)\s+(?=[A-Z0-9“"‘(])/).length
      expect(qb.corr.startsWith(intro) && n >= 2 && n <= 3, `002i: the correction opens with the wording's correction-intro and has two or three sentences (${n})`)
    } else expect(true, '')
    const arrowCards = await page.locator('main [data-home-built], main [data-home-tools] a, main [data-app]').evaluateAll((l) => l.filter((e) => /→/.test(e.textContent || '')).length)
    expect(arrowCards === 0 && !(await page.textContent('[data-home-answer]')).includes('→'), '002i: no card of the home page holds an arrow line')
    const dg = page.locator('[data-home-built] svg[data-home-method]')
    expect((await dg.locator('text').allTextContents()).join('|') === 'Requirements|Architecture|Design|Build|Test', '002i: the Spec-driven Development card holds the diagram of five stages in order')
    expect((await dg.locator('[data-arrow]').count()) === 4 && (await dg.getAttribute('aria-label') || '').length > 10, '002i: the diagram has four arrows and an accessible name')
    const fit = await page.locator('[data-home-built]').first().evaluate((c) => { const r = c.getBoundingClientRect(), s = c.querySelector('svg').getBoundingClientRect(); return { inside: s.left >= r.left && s.right <= r.right && s.bottom <= r.bottom, text: 17.5 * s.width / 824 } })
    expect(fit.inside && fit.text >= 11, `002i: the diagram fits inside its card and its words are at least 11 pixels high (${JSON.stringify(fit)})`)
  }
  // T-SITE-002c: the whole box of the quote is one link; the CIO brief link above it keeps its own address (own browser context, so the visit record of the tests below stays as it is)
  const cq = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const pq = await cq.newPage()
  await pq.goto(base + '/', { waitUntil: 'networkidle' })
  await pq.locator('[data-home-answer]').scrollIntoViewIfNeeded()
  const boxq = await pq.locator('[data-home-answer]').boundingBox()
  const href = await pq.locator('[data-quote-of-the-week]').first().getAttribute('href')
  await pq.mouse.click(boxq.x + 5, boxq.y + boxq.height - 5)
  await pq.waitForURL(`**${href}`, { timeout: 10000 }).catch(() => {})
  expect(new URL(pq.url()).pathname === href, `002c: a click on the padding of the quote's box opens the quote's page (${pq.url()})`)
  await pq.goto(base + '/', { waitUntil: 'networkidle' })
  if (built('leaders')) {
    await pq.locator('[data-home-leaders]').click()
    await pq.waitForURL('**/leaders', { timeout: 10000 }).catch(() => {})
    expect(new URL(pq.url()).pathname === '/leaders', `002c: the CIO brief link opens /leaders (${pq.url()})`)
  }
  await cq.close()
  expect(await page.locator('[data-home-phone]').isVisible() === false, '008a: the phone parts do not show at 1,440 pixels')
  expect(await page.locator('[data-home-thread]').count() === 0, '009a: a first visit shows no link to the last thread')

  // T-SITE-009a, first visit: no welcome strip, no box of changes since the last visit, today's date written.
  expect(await page.locator('[data-home-first]').count() === 0, '009a: a fresh browser sees no welcome strip')
  const stored = await page.evaluate(() => localStorage.getItem('iops:lastVisit'))
  expect(stored === new Date().toISOString().slice(0, 10), `009a: today's date is written to iops:lastVisit (${stored})`)
  // T-SITE-009b: no cookie, and no request carries lastVisit.
  expect(cookies.length === 0, `009b: the home page sets no cookie (${cookies.join(' ')})`)
  const leaks = []
  const p2 = await ctx.newPage()
  p2.on('request', (r) => { if (/lastVisit/i.test(r.url() + (r.postData() ?? '') + JSON.stringify(r.headers()))) leaks.push(r.url()) })
  await p2.goto(base + '/', { waitUntil: 'networkidle' })
  expect(leaks.length === 0, `009b: no request carries lastVisit (${leaks.join(' ')})`)
  await ctx.close()

  // T-SITE-009a, return: the same site opened with an earlier date sees no welcome strip and no box of changes.
  const back = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await back.addInitScript(() => { try { if (!localStorage.getItem('iops:lastVisit')) localStorage.setItem('iops:lastVisit', '2026-11-20') } catch { /* blocked */ } })
  const r = await back.newPage()
  await r.goto(base + '/', { waitUntil: 'networkidle' })
  expect(await r.locator('[data-home-return]').count() === 1 && await r.locator('[data-home-first]').count() === 0, '009a: a return sees no welcome strip')
  const rra = await r.locator('[data-home-answer]').first().boundingBox(), apx = await r.locator('[data-home-applications]').first().boundingBox(), pix = await r.locator('[data-home-picture]').first().boundingBox()
  expect(rra.y >= apx.y + apx.height - 1, `002a: on a return, the quote row comes under the applications (${Math.round(apx.y)} ${Math.round(rra.y)})`)
  expect(pix.y + pix.height <= apx.y && pix.x >= apx.x, `002a: on a return, the big picture is the second column of the first part, above the applications (${Math.round(pix.y)} ${Math.round(apx.y)})`)
  expect(await r.locator('[data-home-since]').count() === 0, '009a: release 1.0 has no box of changes since the last visit')
  await back.close()

  // T-SITE-009b: with storage blocked the page shows the first visit and the console shows no error.
  const blocked = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  await blocked.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked') } }) })
  const bp = await blocked.newPage()
  const be = []
  bp.on('pageerror', (e) => be.push(String(e)))
  await bp.goto(base + '/', { waitUntil: 'networkidle' })
  expect(await bp.locator('[data-home-paths]').count() === 1 && be.length === 0, `009b: with storage blocked the page shows the first visit and no error (${be.join(' ')})`)
  await blocked.close()
  expect(errors.length === 0, `no console error on the home page (${errors.join(' | ')})`)

  // T-SITE-008a, at 375 pixels: the phone's home page. The Ask box first, then search, this week and the invitation; nothing of the desktop layout.
  const phone = await browser.newPage({ viewport: { width: 375, height: 800 }, hasTouch: true, isMobile: true })
  await phone.goto(base + '/', { waitUntil: 'networkidle' })
  const over = await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  expect(over <= 0, `at 375 pixels the page is no wider than the screen (${over} px over)`)
  const yOf = async (sel) => ((await phone.locator(sel).first().isVisible()) ? (await phone.locator(sel).first().boundingBox()).y : -1)
  const order = [await yOf('.home-ask'), await yOf('[data-home-search]'), await yOf('[data-home-week]'), await yOf('[data-home-invitation]')]
  expect(order.every((y, i) => y > 0 && (i === 0 || y > order[i - 1])), `008a: at 375 pixels the Ask box, search, this week and the invitation show in that order (${order.join(' ')})`)
  for (const gone of ['[data-home-paths]', '[data-home-applications]', '[data-home-picture]', '[data-home-built]', '[data-home-build-ai]', '[data-home-answer]', '[data-home-tools]']) expect(!(await phone.locator(gone).first().isVisible()), `008a: ${gone} does not show at 375 pixels`)
  const hp = await phone.$$eval('[data-home-phone] a', (l) => l.map((a) => a.getAttribute('href')))
  expect(!hp.includes('/practice/daily') && hp.includes('/whats-new'), `008a: the phone parts link to What's New and not to the daily question (${hp.join()})`)
  for (const h of hp) expect((await phone.request.get(base + h)).status() === 200, `008a: ${h} resolves`)
  expect((await phone.textContent('[data-home-invitation]')).includes('built for a desktop'), '008a: the invitation says what is built for a desktop')
  const week = await phone.$$eval('[data-home-week] li', (l) => l.length)
  expect(week >= 1 && week <= 3, `008a: this week holds at most three titles (${week})`)
} finally {
  // T-SITE-002h: the rows keep their pairs and one gutter at 1,440, 1,024 and 768 pixels.
  for (const w of [1440, 1024, 768]) {
    const c3 = await browser.newContext({ viewport: { width: w, height: 900 } })
    const p3 = await c3.newPage()
    await p3.goto(base + '/', { waitUntil: 'networkidle' })
    const bx = async (s) => p3.locator(s).first().boundingBox()
    const a1 = await bx('[data-app="pcm"]'), a2 = (await p3.locator('[data-app="your-own-vcenter"]').count()) ? await bx('[data-app="your-own-vcenter"]') : null, qa = await bx('[data-home-answer]'), qz = (await p3.locator('[data-home-quiz]').count()) ? await bx('[data-home-quiz]') : null, tc = await bx('[data-home-tool="capacity-planner"]'), tt = await bx('[data-home-tool="tco-calculator"]')
    if (a1 && a2) expect(Math.abs(a1.y - a2.y) < 1 && Math.abs(a1.height - a2.height) < 2, `002h: at ${w} px the two application cards share a row and a height`)
    if (qz) expect(Math.abs(qa.y - qz.y) < 1 && Math.abs(qa.height - qz.height) < 2, `002h: at ${w} px the quote and the quiz share a row and a height (${Math.round(qa.y)} ${Math.round(qz.y)})`)
    const g = [a1 && a2 ? a2.x - (a1.x + a1.width) : null, tc && tt ? tt.x - (tc.x + tc.width) : null, qz ? qz.x - (qa.x + qa.width) : null].filter((v) => v !== null)
    expect(g.length > 1 && Math.max(...g) - Math.min(...g) < 2, `002h: at ${w} px the gutters between the cards of the rows are one width (${g.map(Math.round).join(' ')})`)
    for (const c of ['pcm', 'your-own-vcenter']) {
      if (!(await p3.locator(`[data-app="${c}"]`).count())) continue
      const g = await p3.locator(`[data-app="${c}"]`).first().evaluate((e) => { const r = e.getBoundingClientRect(), i = e.querySelector('img').getBoundingClientRect(); return { onRight: i.left >= r.left + r.width / 2 - 1 && i.right <= r.right + 0.5, w: i.width } })
      expect(g.onRight && g.w >= 111, `002i: at ${w} px the ${c} picture stays on the right half of its card and is at least 112 px wide (${JSON.stringify(g)})`)
    }
    if (w === 1440) {
      const mw = (await p3.locator('[data-home-tools-more] img').evaluateAll((l) => l.map((i) => i.getBoundingClientRect().width))).find((x) => x > 0)
      expect(mw >= 150, `002i: at 1,440 px the More tools picture is at least 150 px wide (${mw})`)
    }
    const hb = async (s) => (await p3.locator(s).first().boundingBox())
    const apps3 = await hb('[data-home-applications]'), th = await hb('[data-home-tools-panel]'), tcards = await hb('[data-home-tools-panel]'), bk = await hb('[data-home-paths]'), lastrow = await hb('[data-home-built]')
    const vg = [th.y - (apps3.y + apps3.height), qa.y - (tcards.y + tcards.height), bk.y - (qa.y + qa.height), lastrow.y - (bk.y + bk.height)]
    expect(Math.max(...vg) - Math.min(...vg) < 2, `002h: at ${w} px the rows are one gap apart (${vg.map(Math.round).join(' ')})`)
    await c3.close()
  }
  {
    const c4 = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const p4 = await c4.newPage()
    await p4.goto(base + '/', { waitUntil: 'networkidle' })
    expect((await p4.locator('[data-home-download]').count()) === 0 && !/The Book and its files/.test(await p4.textContent('body')), '002a: the home page has no Download box')
    await c4.close()
  }
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:home: the home page passes at 1,440 and 375 pixels')
