// The page tests of the diagrams (R-DIAGRAM-001 to R-DIAGRAM-004), and their rules on fixtures:
//   T-DIAGRAM-001a, 001b, 001c, 002b, 003a, 003b, 003c, 004a, 004c.
//   node tests/test-diagrams.mjs                                the rules on fixtures, no server
//   BASE_URL=http://localhost:3000 node tests/test-diagrams.mjs  also the pages of a running build, in Chromium (CHROME_PATH names a Chrome)
//   BASE_URL=... LIVE=1 node tests/test-diagrams.mjs             a build made as isvara.io: the six addresses answer 404 and no page links them
import { DIAGRAMS, drawDiagram, ids } from '../site-logic/infographics/diagrams.mjs'
import { diagramsOfPage, indexedDiagrams, isDraftDiagram, shownDiagrams } from '../site-logic/infographics/diagramRules.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const SIX = ['sp5', 'proactive', 'cadence', 'alert-flow', 'pillars', 'consumer-provider']

// T-DIAGRAM-004a and T-DIAGRAM-004c on a fixture map: a draft is not indexed, a reviewed diagram is; isvara.io shows no draft.
{
  const map = { diagrams: [
    { id: 'draft', boxes: [{ box: 'A', sections: [{ book: 'part-3', page: 'cpu', heading: 'Architecture' }] }] },
    { id: 'done', reviewed: '2026-12-01', boxes: [{ box: 'A', sections: [{ book: 'part-3', page: 'cpu', heading: 'Architecture' }] }] },
  ] }
  expect(isDraftDiagram(map.diagrams[0]) && !isDraftDiagram(map.diagrams[1]), '004a: a diagram with no review date is not a draft, or one with a date is')
  expect(indexedDiagrams(map).map((d) => d.id).join() === 'done', `004a: the indexed diagrams are ${indexedDiagrams(map).map((d) => d.id)}, wanted only the reviewed one`)
  const pageOf = (s) => ({ book: s.book, page: s.page })
  const onParallel = diagramsOfPage(map, 'part-3', 'cpu', pageOf, { live: false })
  expect(onParallel.length === 2 && onParallel.find((x) => x.id === 'draft').draft === true && onParallel.find((x) => x.id === 'done').draft === false, '004c: on the parallel site a Book page lists both diagrams, the unreviewed one marked a draft and the reviewed one unmarked')
  expect(diagramsOfPage(map, 'part-3', 'cpu', pageOf, { live: true }).map((x) => x.id).join() === 'done', '004c: built as isvara.io, a Book page links only a reviewed diagram')
  expect(shownDiagrams({ diagrams: map.diagrams.slice(0, 1) }, { live: true }).length === 0, '004c: built as isvara.io, a draft is not built')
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
  expect(DIAGRAMS.every((x) => x.nodes.every((n) => n.label.length && n.text.length > 20)), '001b: a box has no label or no text of its own')
  expect(SIX.every((id) => ids().includes(id)) && ids().length === 6, `003b: the diagrams are ${ids()}, wanted the six`)
  expect(!ids().some((id) => /finding-flow|alert-decision/.test(id)), '003c: a second drawing of the finding flow or the alert decision flow exists')
}

const base = process.env.BASE_URL
if (base) {
  const { chromium } = await import('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const get = async (path) => { const r = await fetch(new URL(path, base), { redirect: 'manual' }); return { status: r.status, html: r.status === 200 ? await r.text() : '' } }
  const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ')
  if (process.env.LIVE) {
    // T-DIAGRAM-004c: built as isvara.io.
    for (const id of SIX) expect((await get(`/infographics/${id}`)).status === 404, `004c: /infographics/${id} answers on a build made as isvara.io`)
    for (const path of ['/read/part-2/proactive-operations', '/read/part-1/sp5-framework', '/learn']) {
      const r = await get(path)
      expect(r.status === 200 && !/\/infographics\//.test(r.html), `004c: ${path}, built as isvara.io, links a diagram`)
    }
  } else {
    const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
    try {
      const pages = {}
      for (const id of SIX) pages[id] = await get(`/infographics/${id}`)

      // T-DIAGRAM-003b, 001b, 003a, 004a on the six real pages.
      for (const id of SIX) {
        const { status, html } = pages[id]
        const d = DIAGRAMS.find((x) => x.id === id)
        expect(status === 200, `003b: /infographics/${id} answers ${status}`)
        const t = text(html)
        expect((html.match(/data-box="/g) ?? []).length === d.nodes.length, `002b: /infographics/${id} draws ${(html.match(/data-box="/g) ?? []).length} boxes, wanted ${d.nodes.length}, none without a section`)
        expect(/<svg[^>]*data-diagram=/.test(html) && !/<img[^>]*infographics/.test(html), `003b: /infographics/${id} shows no inline drawing`)
        const list = html.split('data-diagram-text')[1] ?? ''
        for (const n of d.nodes) expect(text(list).includes(n.text.slice(0, 60)), `001b: the list under /infographics/${id} lacks the text of the box "${n.name}"`)
        expect(/Source: Private Cloud Management, 5th edition/.test(t) && /Not an official Broadcom or VMware publication/.test(t), `003b: /infographics/${id} lacks its source note or its not-official note`)
        expect(/Draft: the author has not reviewed this diagram yet/.test(t) && /<meta name="robots" content="noindex/.test(html), `004a: /infographics/${id} is not marked Draft and noindex`)
        const [sitemap, llms] = [await (await fetch(new URL('/sitemap.xml', base))).text(), await (await fetch(new URL('/llms.txt', base))).text()]
        expect(!sitemap.includes(`/infographics/${id}`) && !llms.includes(`/infographics/${id}`), `004a: /infographics/${id} is in the sitemap or llms.txt`)
        // 002b: every link resolves to a page and an anchor of the built site.
        for (const m of html.matchAll(/<a href="(\/read\/[^"#]+)#([^"]+)"[^>]*data-box/g)) {
          const target = await get(m[1])
          expect(target.status === 200 && target.html.includes(`id="${m[2]}"`), `002b: a box of /infographics/${id} opens ${m[1]}#${m[2]}, which is not a page and an anchor of the site`)
        }
      }
      const search = await (await fetch(new URL('/api/search?q=infographic', base))).text()
      expect(!/infographics\/(sp5|proactive|cadence|alert-flow|pillars|consumer-provider)/.test(search), '004a: a search result lists a draft diagram')
      expect(pages.sp5.html.match(/href="\/read\/part-1\/[^"]+"[^>]*data-box/g)?.length === DIAGRAMS[0].nodes.length, '003b: not every box of the SP5 drawing opens a chapter of Part 1')

      // T-DIAGRAM-003a: the figures Agent E2 corrects, and the pillar names.
      const cad = text(pages.cadence.html)
      for (const w of ['5 minutes', '1 hour', '1 day']) expect(cad.includes(w), `003a: the cadence drawing lacks "${w}"`)
      for (const w of ['10 minutes', '2 hours', '0.5 day']) expect(!cad.includes(w), `003a: the cadence drawing keeps "${w}", which Agent E2 corrects`)
      const boxNames = (html) => [...html.matchAll(/data-box="([^"]+)"/g)].map((m) => m[1])
      const pb = boxNames(pages.pillars.html), sb = boxNames(pages.sp5.html)
      expect(pb.includes('Security') && pb.includes('Value') && sb.includes('Security') && sb.includes('Value'), '003a: the pillar boxes are not titled Security and Value')
      expect(![...pb, ...sb].some((n) => /Compliance|Cost \+ Price/.test(n)), '003a: a pillar box is titled Compliance or Cost + Price')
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

      // T-DIAGRAM-001a: a click, a tap and Enter open the section; Tab shows a focus ring; the short text shows under the drawing.
      {
        const first = DIAGRAMS.find((x) => x.id === 'alert-flow').nodes[0]
        const want = /\/read\/part-2\/proactive-operations/
        const ctx = await browser.newContext({ viewport: { width: 1000, height: 900 } })
        const p = await ctx.newPage()
        await p.goto(`${base}/infographics/alert-flow`, { waitUntil: 'networkidle' })
        await p.locator(`[data-box="${first.name}"]`).hover()
        expect((await p.textContent('[data-detail]'))?.includes(first.text.slice(0, 40)), '001a: hover on a box does not show its short text')
        await p.locator(`[data-box="${first.name}"]`).click()
        await p.waitForURL(want, { timeout: 10000 }).catch(() => {})
        expect(want.test(p.url()), `001a: a click on the box "${first.name}" opened ${p.url()}`)
        await p.goto(`${base}/infographics/alert-flow`, { waitUntil: 'networkidle' })
        await p.locator(`[data-box="${first.name}"]`).focus()
        expect((await p.textContent('[data-detail]'))?.includes(first.text.slice(0, 40)), '001a: focus on a box does not show its short text')
        const ring = await p.locator(`[data-box="${first.name}"] rect`).evaluate((r) => getComputedStyle(r).strokeWidth)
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
            const m = await p.evaluate(() => {
              const svg = document.querySelector('svg[data-diagram]')
              const scale = svg.getScreenCTM().a
              const rgb = (c) => (c.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number)
              const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b) }
              let min = 1e9, worst = 21
              for (const t of svg.querySelectorAll('a text')) {
                const size = parseFloat(t.getAttribute('font-size')) * scale
                min = Math.min(min, size)
                const bg = rgb(getComputedStyle(t.parentElement.querySelector('rect')).fill)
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

      // T-DIAGRAM-004c on the parallel site: a Book page that lists a diagram links it, marked Draft; /learn links the SP5 drawing.
      const book = await get('/read/part-2/proactive-operations')
      expect(/data-diagrams[^>]*>[^]*?Draft/.test(book.html) && book.html.includes('href="/infographics/cadence"'), '004c: a Book page that lists a diagram shows no link marked Draft')
      const learn = await get('/learn')
      expect(/data-diagram-door[^>]*>[^]*?See it drawn[^]*?Draft/.test(learn.html), '004c: /learn does not offer the SP5 drawing as a draft')
    } finally { await browser.close() }
  }
}

if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1) }
console.log(base ? `test:diagrams: the rules hold on fixtures, and the pages of ${base} read as the scenarios say` : 'test:diagrams: the rules hold on fixtures (no BASE_URL: the pages of a running build are not read)')
