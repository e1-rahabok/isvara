// The page tests of the diagrams (R-DIAGRAM-001 to R-DIAGRAM-004), and their rules on fixtures:
//   T-DIAGRAM-007a, 007b, 007c, 007d (the health check Level 0 drawing, R-DIAGRAM-007), T-DIAGRAM-008a, 008b, 008c (its place in the Book, R-DIAGRAM-008), T-DIAGRAM-001a, 001b, 001c, 002b, 003a, 003b, 003c, 004a, 004c, and, for the drawings ported so far (PORTED), 005a and 005c.
//   node ../../qa/test-diagrams.mjs                                the rules on fixtures, no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-diagrams.mjs  also the pages of a running build, in Chromium (CHROME_PATH names a Chrome)
//   BASE_URL=... LIVE=1 node ../../qa/test-diagrams.mjs             a build made as isvara.io: the six addresses answer 404, the Level 0 address answers with noindex, and no page links them
import { readFileSync } from 'node:fs'
import { DIAGRAMS, drawDiagram, ids } from '../build/website/site-logic/infographics/diagrams.mjs'
import { diagramsOfPage, indexedDiagrams, isUnreviewedDiagram, placedDiagram, shownDiagrams } from '../build/website/site-logic/infographics/diagramRules.mjs'
import { figureHtml } from '../build/website/site-logic/infographics/figureHtml.mjs'
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const SIX = ['sp5', 'proactive', 'cadence', 'alert-flow', 'pillars', 'consumer-provider']
const LEVEL0 = 'health-check-level-0'   // the seventh drawing (R-DIAGRAM-007)
const SEVEN = [...SIX, LEVEL0]
// The drawings rebuilt from their originals so far: each has qa/diagram-originals/<id>.json (R-DIAGRAM-005). The list grows as each is ported.
const PORTED = ['cadence']
const PORTED_SVG = ['sp5', 'alert-flow', 'proactive', 'consumer-provider', 'pillars']   // drawings ported as SVG at the original's positions (R-DIAGRAM-005)
const HTML = ['cadence']   // drawings whose original is a page in HTML, ported as HTML (R-DIAGRAM-005)

// T-DIAGRAM-004a and T-DIAGRAM-004c on a fixture map: an unreviewed diagram is not indexed, a reviewed one is; isvara.io shows no unreviewed diagram.
{
  const map = { diagrams: [
    { id: 'unreviewed', boxes: [{ box: 'A', sections: [{ book: 'part-3', page: 'cpu', heading: 'Architecture' }] }] },
    { id: 'done', reviewed: '2026-12-01', boxes: [{ box: 'A', sections: [{ book: 'part-3', page: 'cpu', heading: 'Architecture' }] }] },
  ] }
  expect(isUnreviewedDiagram(map.diagrams[0]) && !isUnreviewedDiagram(map.diagrams[1]), '004a: a diagram with no review date is not unreviewed, or one with a date is')
  expect(indexedDiagrams(map).map((d) => d.id).join() === 'done', `004a: the indexed diagrams are ${indexedDiagrams(map).map((d) => d.id)}, wanted only the reviewed one`)
  const pageOf = (s) => ({ book: s.book, page: s.page })
  const onParallel = diagramsOfPage(map, 'part-3', 'cpu', pageOf, { live: false })
  expect(onParallel.length === 2 && onParallel.find((x) => x.id === 'unreviewed').unreviewed === true && onParallel.find((x) => x.id === 'done').unreviewed === false, '004c: on the parallel site a Book page lists both diagrams, one flagged unreviewed for the page (noindex) and one not')
  expect(diagramsOfPage(map, 'part-3', 'cpu', pageOf, { live: true }).map((x) => x.id).join() === 'done', '004c: built as isvara.io, a Book page links only a reviewed diagram')
  expect(shownDiagrams({ diagrams: map.diagrams.slice(0, 1) }, { live: true }).length === 0, '004c: built as isvara.io, an unreviewed diagram is not built')
  // R-DIAGRAM-007: a diagram that opens before review is built on isvara.io, and still has no link and no sitemap entry there.
  const early = { diagrams: [{ id: 'early', openBeforeReview: true, boxes: [{ box: 'A', sections: [{ book: 'part-3', page: 'cpu', heading: 'Architecture' }] }] }, ...map.diagrams.slice(0, 1)] }
  expect(shownDiagrams(early, { live: true }).map((x) => x.id).join() === 'early', '007d: built as isvara.io, a diagram that opens before review is not built, or an unreviewed one without the field is')
  expect(diagramsOfPage(early, 'part-3', 'cpu', () => ({ book: 'part-3', page: 'cpu' }), { live: true }).length === 0, '007d: built as isvara.io, a page links a diagram that is not reviewed')
  expect(diagramsOfPage(early, 'part-3', 'cpu', () => ({ book: 'part-3', page: 'cpu' }), { live: false }).length === 2, '004c: on the parallel site a page does not list every diagram')
  expect(indexedDiagrams(early).length === 0, '007d: a diagram that opens before review is in the sitemap')
  expect(diagramsOfPage(map, 'part-3', 'memory', pageOf, { live: false }).length === 0, '004c: a page no diagram lists shows no link')
}

// T-DIAGRAM-001a, 001b, 002b: a box with no section is not drawn, and the drawing has a link for each box it draws.
{
  const d = DIAGRAMS[0]
  const all = Object.fromEntries(d.nodes.map((n) => [n.name, `/read/part-1/x#${n.name.length}`]))
  const svg = drawDiagram(d, all)
  expect((svg.match(/<a href=/g) ?? []).length === d.nodes.length, '001a: the drawing has not one link for each box')
  const fewer = { ...all }
  delete fewer.Strategy
  const part = drawDiagram(d, fewer)
  expect(!part.includes('data-box="Strategy"') && part.includes('data-box="Policy"'), '002b: a box with no section is drawn, or a box with one is not')
  expect(!/data-link="Strategy\|/.test(part), '002b: an arrow of a box that is not drawn is drawn')
  expect(DIAGRAMS.every((x) => x.nodes.every((n) => n.label.length && (n.text.length > 20 || (x.id === 'pillars' && n.text === '')))), '001b: a box has no label or no text of its own (the pillars drawing keeps no text for a box whose tooltip the file lacks, R-DIAGRAM-005)')
  expect(SEVEN.every((id) => ids().includes(id)) && ids().length === 7, `003b: the diagrams are ${ids()}, wanted the six and the health check Level 0`)
  expect(!ids().some((id) => /finding-flow|alert-decision/.test(id)), '003c: a second drawing of the finding flow or the alert decision flow exists')
}

// T-DIAGRAM-007a and 007b on fixtures: the drawing is read from the export's record, with nothing kept here but the places of the boxes.
{
  const { level0Nodes, level0Content } = await import('../build/website/site-logic/infographics/healthCheckLevel0.mjs')
  const d = DIAGRAMS.find((x) => x.id === LEVEL0)
  const links = Object.fromEntries(d.nodes.map((n) => [n.name, `/read/part-1/x#${n.name.length}`]))
  const svg = drawDiagram(d, links)
  expect(d.nodes.length === 6 && d.arrows.length === 5 && (svg.match(/data-box=/g) ?? []).length === 6, '007a: the drawing has not six boxes and five arrows')
  expect(/data-arrow-label="Present Health\|Future Health"[^>]*>Risk</.test(svg) && d.arrows.filter((a) => a.label).length === 1, '007a: the arrow from Present Health to Future Health does not carry the word Risk, or another arrow carries a word')
  expect(d.nodes.every((n) => n.text.length > 20), '007a: a box has no question and meaning for the list under the drawing')
  const fixture = { id: 'sp5-framework/concepts/health-check-level-0', sections: [
    { heading: 'Relationships', text: '| ID | From | To | Label |\n|---|---|---|---|\n| `a-b` | Present Health | Future Health | Danger |' },
    { heading: 'Boxes', text: '| Box | Pillar | Question | Meaning |\n|---|---|---|---|\n| Present Health | none | Question one? | Meaning one. |\n| Future Health | none | Question two? | Meaning two. |' }] }
  const f = level0Nodes(fixture)
  expect(f.nodes.length === 2 && f.nodes[0].text === 'Question one? Meaning one.' && f.arrows[0].label === 'Danger', '007b: the drawing does not follow the record of the export')
  expect(level0Content(fixture).boxes.length === 2, '007b: the content is not read from the record given')
  let named = false
  try { level0Nodes({ id: 'x', sections: [{ heading: 'Relationships', text: '| a |\n|---|\n' }, { heading: 'Boxes', text: '| Box | P | Q | M |\n|---|---|---|---|\n| Surprise box | none | q | m |' }] }) } catch (e) { named = /Surprise box/.test(e.message) }
  expect(named, '007b: a box the export adds is drawn without a place, or fails without naming it')
}

// T-DIAGRAM-008b on fixtures: the page an entry names gets the figure, after its heading and before its first paragraph; any other page gets none.
{
  const map = { diagrams: [{ id: 'one', place: { book: 'part-1', page: 'a/b' }, boxes: [] }, { id: 'two', boxes: [] }] }
  expect(placedDiagram(map, 'part-1', 'a/b')?.id === 'one', '008b: the page an entry names gets no figure')
  expect(placedDiagram(map, 'part-1', 'a/c') === null && placedDiagram(map, 'part-2', 'a/b') === null, '008b: a page no entry names gets a figure')
  expect(!isUnreviewedDiagram({ id: 'x', reviewed: '2026-12-22' }) && placedDiagram(map, 'part-1', 'a/b') !== null, '008b: the figure depends on the review date')
  const out = figureHtml('<h3 id="x">Heading</h3><p>First paragraph.</p>', { id: 'one', title: 'T', svg: '<svg></svg>', texts: [{ label: 'A', text: 'Text <b>.' }] })
  expect(out.indexOf('</h3>') < out.indexOf('<figure') && out.indexOf('</figure>') < out.indexOf('<p>First') && out.includes('Text &lt;b&gt;.'), '008b: the figure is not between the heading and the first paragraph, or its text is not escaped')
}

const base = process.env.BASE_URL
if (base) {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const get = async (path) => { const r = await fetch(new URL(path, base), { redirect: 'manual' }); return { status: r.status, html: r.status === 200 ? await r.text() : '' } }
  const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ')
  // T-DIAGRAM-008a and 008c, on both builds: the placed drawing opens the Pillars section and no other Book page holds one.
  {
    const placed = await get('/book-text/part-1/your-private-cloud/sp5-framework-pillars')
    const h = placed.html
    const fig = h.indexOf('<figure class="dg-figure"')
    expect(placed.status === 200 && fig > h.indexOf('</h3>') && fig < h.indexOf('<p>', fig) && (h.match(/data-box="/g) ?? []).length === 6, `008a: the Pillars section does not open with one drawing of six boxes after its heading${process.env.LIVE ? ' (built as isvara.io)' : ''}`)
    expect((h.match(/<a href="[^"]+" data-box=/g) ?? []).length === 6, '008a: a box of the placed drawing is not a link')
    expect(/is it up\?/i.test(text(h)) && /is it fast\?/i.test(text(h)) && /is it safe\?/i.test(text(h)), '008a: the text under the drawing lacks a question')
    for (const path of ['/book-text/part-1/your-private-cloud/sp5-framework', '/book-text/part-2/proactive-operations', '/book-text/part-3/cpu']) {
      const r = await get(path)
      expect(!/data-placed-diagram|\/infographics\/health-check-level-0/.test(r.html), `008c: ${path} holds the Level 0 drawing or links its page`)
    }
  }
  if (process.env.LIVE) {
    // T-DIAGRAM-004c: built as isvara.io.
    for (const id of SEVEN.filter((x) => x !== LEVEL0)) expect((await get(`/infographics/${id}`)).status === 404, `004c: /infographics/${id} answers on a build made as isvara.io`)
    // T-DIAGRAM-007d: the Level 0 drawing opens at its address before the review, for the author, and nowhere else.
    {
      const r = await get(`/infographics/${LEVEL0}`)
      expect(r.status === 200 && /noindex/.test(r.html), '007d: built as isvara.io, the Level 0 page does not answer, or is open to search engines')
      const sitemap = await get('/sitemap.xml')
      expect(!/infographics/.test(sitemap.html), '007d: built as isvara.io, the sitemap lists a diagram')
      const llms = await get('/llms.txt')
      expect(!/infographics/.test(llms.html), '007d: built as isvara.io, llms.txt lists a diagram')
    }
    for (const path of ['/read/part-2/proactive-operations', '/read/part-1/your-private-cloud/sp5-framework', '/learn']) {
      const r = await get(path)
      expect(r.status === 200 && !/\/infographics\//.test(r.html), `004c: ${path}, built as isvara.io, links a diagram`)
    }
  } else {
    const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
    try {
      const pages = {}
      for (const id of SEVEN) pages[id] = await get(`/infographics/${id}`)

      // T-DIAGRAM-007a, 007c, 007d on the page of the health check Level 0 drawing.
      {
        const { status, html } = pages[LEVEL0]
        const flat = text(html)
        expect(status === 200 && /Risk/.test(flat), '007a: the Level 0 page does not show the word Risk')
        expect(/is it up\?/i.test(flat) && /is it fast\?/i.test(flat) && /is it safe\?/i.test(flat) && /Capacity/.test(flat), '007a: the list under the drawing lacks a question')
        expect(/>Health</.test(html) && /Daily Health Check/.test(flat), '007c: the Level 0 page does not link the Health section and the Daily Health Check section')
        expect(/noindex/.test(html), '007d: the Level 0 page is open to search engines before the author reviews it')
        expect(!/\bLevel [0-4]\b/.test(flat) && /<title>Health check · Infographic/.test(html) && /<h1[^>]*>Health check<\/h1>/.test(html), '007e: the Level 0 page shows a level label, or its title is not Health check')
      }

      // T-DIAGRAM-003b, 001b, 003a, 004a on the six real pages.
      for (const id of SEVEN) {
        const { status, html } = pages[id]
        const d = DIAGRAMS.find((x) => x.id === id)
        expect(status === 200, `003b: /infographics/${id} answers ${status}`)
        const t = text(html)
        const drawn = new Set([...html.matchAll(/data-box="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'))).size
        expect(drawn === d.nodes.length, `002b: /infographics/${id} draws ${drawn} boxes, wanted ${d.nodes.length}, none without a section`)
        expect((HTML.includes(id) ? /data-cadence-canvas/.test(html) : /<svg[^>]*data-diagram=/.test(html)) && !/<img[^>]*infographics/.test(html), `003b: /infographics/${id} shows no inline drawing`)
        const list = html.split('data-diagram-text')[1] ?? ''
        for (const n of d.nodes) expect(text(list).includes(n.text.slice(0, 60)), `001b: the list under /infographics/${id} lacks the text of the box "${n.name}"`)
        // R-DIAGRAM-001, R-DIAGRAM-003 (E1, 2026-12-22): no kind word, no sentence under the title, no heading above the list, no source or not-official line (the cadence map's ported footer is the author's own).
        expect(!/<h2/.test((html.split('data-diagram-text')[1] ?? '').split('<ul')[0]) && !/>\s*Infographic\s*</.test(html.split('<main')[1] ?? '') && (HTML.includes(id) || !/Not an official Broadcom or VMware publication|Source: Private Cloud/.test(t)), `003b: /infographics/${id} shows a kind word, a heading above the list, a source note or a not-official note`)
        expect(!/Draft|has not reviewed|not reviewed/.test(t) && !/data-draft/.test(html) && /<meta name="robots" content="noindex/.test(html), `004a: /infographics/${id} shows a draft remark, or is not noindex`)
        const [sitemap, llms] = [await (await fetch(new URL('/sitemap.xml', base))).text(), await (await fetch(new URL('/llms.txt', base))).text()]
        expect(!sitemap.includes(`/infographics/${id}`) && !llms.includes(`/infographics/${id}`), `004a: /infographics/${id} is in the sitemap or llms.txt`)
        // 002b: every link resolves to a page and an anchor of the built site.
        for (const m of html.matchAll(/<a href="(\/read\/[^"#]+)#([^"]+)"[^>]*data-box/g)) {
          const target = await get(m[1])
          expect(target.status === 200 && target.html.includes(`id="${m[2]}"`), `002b: a box of /infographics/${id} opens ${m[1]}#${m[2]}, which is not a page and an anchor of the site`)
        }
      }
      const search = await (await fetch(new URL('/api/search?q=infographic', base))).text()
      expect(!/infographics\/(sp5|proactive|cadence|alert-flow|pillars|consumer-provider)/.test(search), '004a: a search result lists an unreviewed diagram')
      expect(pages.sp5.html.match(/href="\/read\/part-1\/[^"]+"[^>]*data-box/g)?.length === DIAGRAMS[0].nodes.length, '003b: not every box of the SP5 drawing opens a chapter of Part 1')

      // T-DIAGRAM-003a: the figures Agent E2 corrects, and the pillar names.
      // The review times are the four cards and the lines of the list for the four cadences. The author's panels hold other figures in their own
      // words ("Think 1 minute, not 10 minutes" in the NOC screen panel), and the corrections list quotes the original's "0.5 day": none of that is a review time.
      const cards = [...pages.cadence.html.matchAll(/<span class="val">(?:<svg[\s\S]*?<\/svg>)?([^<]+)<\/span>/g)].map((m) => m[1])
      const cadList = text((pages.cadence.html.split('data-diagram-text')[1] ?? '').split('</h2>')[1] ?? '')
      const cad = `${cards.join(' ')} ${(cadList.match(/(Live|Daily|Weekly|Monthly), review time [^.]*\./g) ?? []).join(' ')}`
      expect(cards.length === 4, `003a: the cadence drawing has ${cards.length} review times on its cards, wanted 4`)
      for (const w of ['5 seconds', '5 minutes', '1 hour', '1 day']) expect(cad.includes(w), `003a: the cadence drawing lacks "${w}"`)
      for (const w of ['10 minutes', '2 hours', '0.5 day']) expect(!cad.includes(w), `003a: the cadence drawing keeps "${w}", which Agent E2 corrects`)
      const boxNames = (html) => [...html.matchAll(/data-box="([^"]+)"/g)].map((m) => m[1])
      const pb = boxNames(pages.pillars.html), sb = boxNames(pages.sp5.html)
      expect(sb.includes('Security') && sb.includes('Value'), '003a: the SP5 pillar boxes are not titled Security and Value')
      expect(![...pb, ...sb].some((n) => /Cost \+ Price/.test(n)), '003a: a box is titled Cost + Price')
      {
        // T-DIAGRAM-005d: the pillars drawing has the 18 boxes of the author's file, Share and Buffer apart, 7 grey and 11 yellow, with the file's tooltips.
        const po = JSON.parse(readFileSync(new URL('./diagram-originals/pillars.json', import.meta.url), 'utf8'))
        const want = po.elements.map((e) => e.label)
        expect(want.length === 18 && po.elements.filter((e) => e.group === 'grey').length === 7 && po.elements.filter((e) => e.group === 'yellow').length === 11, '005d: pillars.json does not list 18 boxes, 7 grey and 11 yellow')
        for (const n of want) expect(pb.includes(n), `005d: the pillars drawing lacks the box "${n}"`)
        expect(new Set(pb).size === 18 && pb.every((n) => want.includes(n)), `005d: the pillars drawing has ${new Set(pb).size} boxes, wanted exactly the 18 of the file`)
        const pt = text(pages.pillars.html)
        for (const e of po.elements) if (e.tip) expect(pt.includes(e.tip.slice(0, 40)), `005d: the short text of "${e.label}" is missing`)
        const arrows = (pages.pillars.html.match(/<g data-link="/g) ?? []).length
        expect(arrows === 32, `005d: the pillars drawing has ${arrows} arrows, wanted 32`)
        expect((pages.pillars.html.match(/data-tip="/g) ?? []).length === 13, '005d: 13 arrows have a tooltip in the file')
      }
      expect(/Compliance/.test(text(pages.sp5.html)), '003a: Compliance is not in the description of Security')
      expect((await get('/infographics/finding-flow')).status === 404 && (await get('/infographics/alert-decision-flow')).status === 404, '003c: a second drawing of the finding flow or the alert decision flow exists')

      // T-DIAGRAM-001b without scripts: the text is in the page.
      {
        const ctx = await browser.newContext({ javaScriptEnabled: false })
        const p = await ctx.newPage()
        await p.goto(`${base}/infographics/alert-flow`)
        const t = await p.innerText('main')
        for (const n of DIAGRAMS.find((x) => x.id === 'alert-flow').nodes) expect(t.replace(/\s+/g, ' ').includes(n.text.slice(0, 50)), `001b: read without scripts, the page lacks the text of "${n.name}"`)
        await ctx.close()
      }

      // T-DIAGRAM-001a: a click, a tap and Enter open the section; Tab shows a focus ring; the arrows light and no second copy of the text shows.
      {
        const first = DIAGRAMS.find((x) => x.id === 'alert-flow').nodes[0]
        const want = /\/read\/part-2\/proactive-operations/
        const ctx = await browser.newContext({ viewport: { width: 1000, height: 900 } })
        const p = await ctx.newPage()
        await p.goto(`${base}/infographics/alert-flow`, { waitUntil: 'networkidle' })
        await p.locator(`[data-box="${first.name}"]`).hover()
        expect((await p.locator('svg[data-diagram]').getAttribute('data-active')) === first.name && (await p.locator('[data-detail]').count()) === 0, '001a: hover on a box does not light its arrows, or shows a second copy of its text')
        await p.locator(`[data-box="${first.name}"]`).click()
        await p.waitForURL(want, { timeout: 10000 }).catch(() => {})
        expect(want.test(p.url()), `001a: a click on the box "${first.name}" opened ${p.url()}`)
        await p.goto(`${base}/infographics/alert-flow`, { waitUntil: 'networkidle' })
        await p.locator(`[data-box="${first.name}"]`).focus()
        expect((await p.locator('svg[data-diagram]').getAttribute('data-active')) === first.name && (await p.locator('[data-detail]').count()) === 0, '001a: focus on a box does not light its arrows, or shows a second copy of its text')
        const ring = await p.locator(`[data-box="${first.name}"] rect, [data-box="${first.name}"] circle`).evaluate((r) => getComputedStyle(r).strokeWidth)
        expect(parseFloat(ring) >= 3.5, `001a: focus shows no ring on the box (stroke ${ring})`)
        await p.keyboard.press('Enter')
        await p.waitForURL(want, { timeout: 10000 }).catch(() => {})
        expect(want.test(p.url()), `001a: Enter on the focused box opened ${p.url()}`)
        await p.goto(`${base}/infographics/alert-flow`, { waitUntil: 'networkidle' })
        for (let i = 0; i < 3; i++) await p.keyboard.press('Tab')
        // Tab walks the boxes: some box of the drawing holds the focus after the site's own links.
        let on = null
        for (let i = 0; i < 40 && !on; i++) { await p.keyboard.press('Tab'); on = await p.evaluate(() => document.activeElement?.closest?.('[data-box]')?.getAttribute('data-box') ?? null) }
        expect(on !== null, '001a: Tab never reaches a box of the drawing')
        await ctx.close()
        const phone = await browser.newContext({ viewport: { width: 375, height: 800 }, hasTouch: true, isMobile: true })
        const q = await phone.newPage()
        await q.goto(`${base}/infographics/alert-flow`, { waitUntil: 'networkidle' })
        await q.locator(`[data-box="${first.name}"]`).tap()
        await q.waitForURL(want, { timeout: 10000 }).catch(() => {})
        expect(want.test(q.url()), `001a: a tap on the box "${first.name}" opened ${q.url()}`)
        await phone.close()
      }

      // T-DIAGRAM-001c: no sideways scroll at 375 and 1,000 px, text of at least 11 px on screen, readable contrast in both themes.
      for (const [width, height] of [[375, 800], [1000, 900]]) {
        for (const theme of ['dark', 'light']) {
          const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme })
          const p = await ctx.newPage()
          await p.addInitScript((t) => { try { localStorage.setItem('iops:theme', t) } catch { /* no storage */ } }, theme)
          for (const id of SIX) {
            await p.goto(`${base}/infographics/${id}`, { waitUntil: 'load' })
            if (HTML.includes(id)) {
              // The HTML port: no sideways scroll; at 375 pixels the stacked view shows, with its text at 11 pixels or more.
              const h = await p.evaluate(() => {
                const stack = document.querySelector('[data-cadence-stack]'), fit = document.querySelector('[data-cadence-fit]')
                const shown = (e) => e && getComputedStyle(e).display !== 'none'
                let min = 1e9
                for (const e of document.querySelectorAll(shown(stack) ? '[data-cadence-stack] *' : '[data-cadence-fit] [data-cadence-canvas] .cadence h2, [data-cadence-fit] .tag')) { if (e.children.length === 0 && e.textContent.trim()) min = Math.min(min, parseFloat(getComputedStyle(e).fontSize)) }
                return { wide: document.documentElement.scrollWidth - innerWidth, stacked: shown(stack), scaled: shown(fit), min }
              })
              expect(h.wide <= 1, `001c: /infographics/${id} at ${width} px in the ${theme} theme is ${h.wide} px wider than the screen`)
              expect(width < 720 ? h.stacked && !h.scaled : h.scaled && !h.stacked, `001c: /infographics/${id} at ${width} px shows the ${h.stacked ? 'stacked view' : 'canvas'}, wanted the ${width < 720 ? 'stacked view' : 'canvas'}`)
              if (width < 720) expect(h.min >= 11, `001c: /infographics/${id} at ${width} px draws text of ${h.min} px, wanted 11 or more`)
              continue
            }
            const m = await p.evaluate(() => {
              const svg = document.querySelector('svg[data-diagram]')
              const scale = svg.getScreenCTM().a
              const rgb = (c) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
              const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
              let min = 1e9, worst = 21
              for (const t of svg.querySelectorAll('a text')) {
                const size = parseFloat(t.getAttribute('font-size') ?? getComputedStyle(t).fontSize) * scale
                min = Math.min(min, size)
                const box = t.closest('g')?.parentElement?.querySelector('rect') ?? t.parentElement.querySelector('rect')
                if (!box) continue
                const bg = rgb(getComputedStyle(box).fill)
                const fg = rgb(getComputedStyle(t).fill)
                const [a, b] = [lum(bg), lum(fg)].sort((x, y) => y - x)
                worst = Math.min(worst, (a + 0.05) / (b + 0.05))
              }
              return { wide: document.documentElement.scrollWidth - innerWidth, min, worst }
            })
            expect(m.wide <= 1, `001c: /infographics/${id} at ${width} px in the ${theme} theme is ${m.wide} px wider than the screen`)
            expect(m.min >= 11, `001c: /infographics/${id} at ${width} px draws text of ${m.min.toFixed(1)} px, wanted 11 or more`)
            expect(m.worst >= 4.5, `001c: /infographics/${id} in the ${theme} theme has a contrast of ${m.worst.toFixed(2)}, wanted 4.5 or more`)
          }
          await ctx.close()
        }
      }

      // T-DIAGRAM-005a and 005c: each ported drawing against the positions read from its original, as shares of the drawing, in a real browser at 1,300 and 1,000 pixels.
      for (const id of PORTED) {
        const orig = JSON.parse(readFileSync(new URL(`./diagram-originals/${id}.json`, import.meta.url), 'utf8'))
        expect(Array.isArray(orig.elements) && orig.elements.length > 0, `005a: qa/diagram-originals/${id}.json lists no element`)
        for (const width of [1300, 1000]) {
          const ctx = await browser.newContext({ viewport: { width, height: 1000 } })
          const p = await ctx.newPage()
          await p.goto(`${base}/infographics/${id}`, { waitUntil: 'networkidle' })
          await p.waitForTimeout(500)
          const got = await p.evaluate(([elements, timelineText]) => {
            const canvas = document.querySelector('[data-cadence-canvas]'), c = canvas.getBoundingClientRect()
            const own = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim()
            const all = (sel, f) => [...canvas.querySelectorAll(sel)].map((e) => ({ label: f(e), e }))
            const sets = {
              heading: all('header h1', (e) => e.textContent.trim()), timeline: all('.tl-track', () => timelineText),
              cadence: all('.cadence', (e) => e.querySelector('h2').textContent), row: all('.rowlabel', (e) => e.textContent.replace(/\s+/g, ' ').trim()),
              team: all('.tag', own), band: all('.dash', () => 'Dashboard band'), cell: all('.grid > .cell', (e, i) => ''),
              'alert arrow': all('#esc path', () => ''), bracket: all('#vcf .vcf-line', () => 'VCF Operations'), footer: all('footer', () => 'Source'),
            }
            sets.cell.forEach((x, i) => { x.label = `cell ${i + 1}` }); sets['alert arrow'].forEach((x, i) => { x.label = `alert arrow ${i + 1}` })
            const out = [], seen = {}
            for (const o of elements) {
              const found = (sets[o.kind] ?? []).filter((x) => x.label === o.label)
              const x = found[o.nth]
              if (!x) { out.push({ ...o, missing: true }); continue }
              const r = x.e.getBoundingClientRect()
              out.push({ ...o, got: { x: (r.left - c.left) / c.width * 100, y: (r.top - c.top) / c.height * 100, w: r.width / c.width * 100, h: r.height / c.height * 100 } })
            }
            const extra = Object.entries(sets).filter(([k]) => ['cadence', 'row', 'team', 'cell', 'alert arrow'].includes(k)).map(([k, v]) => [k, v.length, elements.filter((o) => o.kind === k).length]).filter(([, a, b]) => a !== b)
            return { out, extra, height: c.height / c.width * 1280 }
          }, [orig.elements, wordingEntry('infographic-other', 'header-timeline')])
          for (const o of got.out) {
            if (o.missing) { expect(false, `005a: ${id} at ${width} px lacks the ${o.kind} "${o.label}"`); continue }
            for (const k of ['x', 'y', 'w', 'h']) expect(Math.abs(o.got[k] - o[k]) <= 3, `005a: ${id} at ${width} px, the ${o.kind} "${o.label}" is at ${k} ${o.got[k].toFixed(1)}% of the drawing, the original at ${o[k]}%`)
          }
          for (const [k, a, b] of got.extra) expect(false, `005a: ${id} at ${width} px draws ${a} ${k} elements, the original ${b}: one is invented or missing`)
          await ctx.close()
        }
        // The panels open from the row buttons, at the original's x and width, and each is linked to the Book.
        const ctx = await browser.newContext({ viewport: { width: 1300, height: 1000 } })
        const p = await ctx.newPage()
        await p.goto(`${base}/infographics/${id}`, { waitUntil: 'networkidle' })
        for (const pn of orig.panels) {
          await p.locator(`.rep-btn[aria-controls="${pn.id}"]`).click()
          const r = await p.evaluate((pid) => { const e = document.getElementById(pid), c = document.querySelector('[data-cadence-canvas]').getBoundingClientRect(), b = e.getBoundingClientRect(); return { x: (b.left - c.left) / c.width * 100, w: b.width / c.width * 100, shown: getComputedStyle(e).display !== 'none', head: e.querySelector('.rep-head')?.textContent, book: !!e.querySelector('a.cm-more[href^="/read/"]') } }, pn.id)
          expect(r.shown && r.head === pn.label, `005c: the panel "${pn.label}" does not open from its row button`)
          expect(Math.abs(r.x - pn.x) <= 3 && Math.abs(r.w - pn.w) <= 3, `005c: the panel "${pn.label}" is at x ${r.x.toFixed(1)}%, width ${r.w.toFixed(1)}%, the original at ${pn.x}% and ${pn.w}%`)
          expect(r.book, `005c: the panel "${pn.label}" has no link to the Book`)
          await p.locator(`.rep-btn[aria-controls="${pn.id}"]`).click()
        }
        await p.keyboard.press('Escape')
        // 005c: four cards with their times, four rows, seven teams under the cadence where each starts, two alert arrows, a link on every box.
        const c = await p.evaluate(() => {
          const cv = document.querySelector('[data-cadence-canvas]')
          const lab = (e) => [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim()
          const cards = [...cv.querySelectorAll('.cadence')].map((e) => ({ name: e.querySelector('h2').textContent, x: e.getBoundingClientRect().left, time: e.querySelector('.val').textContent.trim() }))
          const teams = [...cv.querySelectorAll('.tag')].map((e) => ({ label: lab(e), x: e.getBoundingClientRect().left, linked: !!e.querySelector('a.cm-book[href^="/read/"]') }))
          return { cards, teams, rows: [...cv.querySelectorAll('.rowlabel')].map((e) => ({ t: e.textContent.replace(/\s+/g, ' ').trim(), linked: !!e.querySelector('a.cm-book[href^="/read/"]') })), arrows: cv.querySelectorAll('#esc path').length, panels: cv.querySelectorAll('.rep-panel').length, cardsLinked: [...cv.querySelectorAll('.cadence')].every((e) => e.querySelector('a.cm-book[href^="/read/"]')) }
        })
        expect(c.cards.map((x) => `${x.name} ${x.time}`).join() === 'Live 5 seconds,Daily 5 minutes,Weekly 1 hour,Monthly 1 day', `005c: the cards read ${c.cards.map((x) => `${x.name} ${x.time}`).join()}`)
        expect(c.rows.map((x) => x.t).join() === 'Live Screen,Alerts,Dashboard,Reports' && c.rows.every((x) => x.linked), `005c: the four row labels, each linked, read ${JSON.stringify(c.rows)}`)
        expect(c.arrows === 2 && c.panels === 4 && c.cardsLinked, `005c: ${c.arrows} alert arrows, ${c.panels} panels, cards linked ${c.cardsLinked}; wanted 2, 4 and true`)
        const starts = { 'NOC + Help Desk': 'Live', [wordingEntry('infographic-other', 'team-l2-team-label')]: 'Daily', 'Security + Compliance Team': 'Daily', 'Capacity + FinOps Team': 'Weekly', 'L3 Team (Engineering)': 'Weekly', 'Backup + DR Team': 'Weekly', 'IT Leaders': 'Monthly' }
        const colX = Object.fromEntries(c.cards.map((x) => [x.name, x.x]))
        const dashTeams = c.teams.slice(2, 9)   // the Dashboard band: NOC, L2, Security, Capacity, L3, Backup and DR, IT Leaders
        expect(new Set(c.teams.map((t) => t.label)).size === 7 && c.teams.length === 10, `005c: ${c.teams.length} team bars with ${new Set(c.teams.map((t) => t.label)).size} names, wanted 10 and 7`)
        for (const t of dashTeams) { const col = starts[t.label]; expect(col && t.x >= colX[col] - 1 && t.x < colX[col] + 260 + (t.label === 'NOC + Help Desk' ? 0 : 0), `005c: the bar "${t.label}" starts at x ${Math.round(t.x)}, not under the cadence ${col} (x ${Math.round(colX[col])})`) }
        expect(c.teams.every((t) => t.linked), '005c: a team bar has no link to the Book')
        await ctx.close()
      }

      // T-DIAGRAM-005a for the drawings ported as SVG: every word of the original is in the page, at the original's position as a share of the drawing, at 1,300 and 1,000 pixels.
      for (const id of PORTED_SVG) {
        const orig = JSON.parse(readFileSync(new URL(`./diagram-originals/${id}.json`, import.meta.url), 'utf8'))
        expect(Array.isArray(orig.elements) && orig.elements.length > 0, `005a: qa/diagram-originals/${id}.json lists no element`)
        for (const width of [1300, 1000]) {
          const ctx = await browser.newContext({ viewport: { width, height: 1000 } })
          const p = await ctx.newPage()
          await p.goto(`${base}/infographics/${id}`, { waitUntil: 'networkidle' })
          const got = await p.evaluate((elements) => {
            const svg = document.querySelector('svg[data-diagram]'), c = svg.getBoundingClientRect()
            const texts = [...svg.querySelectorAll('text')].map((t) => ({ label: t.textContent.replace(/\s+/g, ' ').trim(), r: t.getBoundingClientRect() }))
            return elements.map((o) => {
              const x = texts.filter((t) => t.label === o.label)[o.nth]
              if (!x) return { ...o, missing: true }
              return { ...o, got: { x: (x.r.left - c.left) / c.width * 100, y: (x.r.top - c.top) / c.height * 100, w: x.r.width / c.width * 100, h: x.r.height / c.height * 100 } }
            })
          }, orig.elements)
          for (const o of got) {
            if (o.missing) { expect(false, `005a: ${id} at ${width} px lacks the words "${o.label}"`); continue }
            // The centre of the words, within 3 percentage points: the letter widths of the fonts differ a little, the positions do not.
            const dx = (o.got.x + o.got.w / 2) - (o.x + o.w / 2), dy = (o.got.y + o.got.h / 2) - (o.y + o.h / 2)
            expect(Math.abs(dx) <= 3 && Math.abs(dy) <= 3, `005a: ${id} at ${width} px, the words "${o.label}" are ${dx.toFixed(1)} and ${dy.toFixed(1)} points from the original's position`)
          }
          await ctx.close()
        }
      }

      // T-DIAGRAM-004c on the parallel site: a Book page that lists a diagram links no diagram; /learn links the SP5 drawing with no mark.
      const book = await get('/read/part-2/proactive-operations')
      expect(!book.html.includes('data-diagrams') && !book.html.includes('href="/infographics/cadence"'), '004c: a Book page links no diagram (E1, 2026-12-07)')
      const learn = await get('/learn')
      const door = learn.html.match(/data-diagram-door[^>]*>([^]*?)<\/p>/)?.[1] ?? ''
      expect(/See it drawn/.test(door) && !/draft/i.test(door), '004c: /learn does not offer the SP5 drawing, or marks it')
    } finally { await browser.close() }
  }
}

if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1) }
console.log(base ? `test:diagrams: the rules hold on fixtures, and the pages of ${base} read as the scenarios say` : 'test:diagrams: the rules hold on fixtures (no BASE_URL: the pages of a running build are not read)')
