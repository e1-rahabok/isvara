// The page tests of the diagrams (R-DIAGRAM-001 to R-DIAGRAM-004), and their rules on fixtures:
//   T-DIAGRAM-008a, 008b, 008c, 008e, 008f (the performance Level 1 drawing, R-DIAGRAM-008; 008d is check:flow-links),
//   T-DIAGRAM-010a, 010b, 010c (the links between the health check and the performance drawings, R-DIAGRAM-010),
//   T-DIAGRAM-009a, 009b, 009c (the health check drawing's place in the Book, R-DIAGRAM-009),
//   T-DIAGRAM-007a, 007b, 007c, 007d, 007f (the health check Level 0 drawing, R-DIAGRAM-007), T-DIAGRAM-001a, 001b, 001c, 002b, 003a, 003b, 003c, 004a, 004c, and, for the drawings ported so far (PORTED), 005a and 005c.
//   node ../../qa/test-diagrams.mjs                                the rules on fixtures, no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-diagrams.mjs  also the pages of a running build, in Chromium (CHROME_PATH names a Chrome)
//   BASE_URL=... LIVE=1 node ../../qa/test-diagrams.mjs             a build made as isvara.io: the six addresses answer 404, the Level 0 address answers with noindex, and no page links them
import { readFileSync } from 'node:fs'
import { DIAGRAMS, drawDiagram, ids } from '../build/website/site-logic/infographics/diagrams.mjs'
import { diagramsOfPage, indexedDiagrams, isUnreviewedDiagram, placedDiagram, shownDiagrams } from '../build/website/site-logic/infographics/diagramRules.mjs'
import { level1Model, missingFlows } from '../build/website/site-logic/infographics/performanceLevel1Model.mjs'
import { fileWording } from '../build/website/site-logic/infographics/diagramWords.mjs'
import { problems as svgProblems } from './check-drawings.mjs'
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

// T-DIAGRAM-007a and 007b on fixtures: the drawing is read from the export's record, with nothing kept here but the layout.
{
  const { level0Nodes, level0Content, drawLevel0 } = await import('../build/website/site-logic/infographics/healthCheckLevel0.mjs')
  const d = DIAGRAMS.find((x) => x.id === LEVEL0)
  const links = Object.fromEntries(d.nodes.map((n) => [n.name, `/read/part-1/x#${n.name.length}`]))
  const svg = drawDiagram(d, links)
  const [wide, narrow] = svg.split('</svg>').slice(0, 2)
  expect(d.nodes.length === 6 && d.arrows.length === 1, '007a: the drawing has not six places and one arrow')
  for (const [which, part] of [['wide', wide], ['narrow', narrow]]) {
    expect((part.match(/data-box=/g) ?? []).length === 6 && (part.match(/data-arrow=/g) ?? []).length === 1 && !/data-arrow-label/.test(part), `007a: the ${which} drawing has not six places that open the Book and one arrow without a word on it`)
  }
  expect(d.nodes.every((n) => n.text.length > 20) && d.nodes.every((n) => !n.text.startsWith(n.label[0])), '007a: a place has no text for the list under the drawing, or the text repeats its name')
  // T-DIAGRAM-007f: the drawing keeps the author's meaning (ruling of 2026-12-23): the words, the order, the sides and the arrow. The look is free.
  const orig = JSON.parse(readFileSync(new URL('./diagram-originals/health-check-level-0.json', import.meta.url), 'utf8'))
  const names = d.nodes.map((n) => n.name)
  expect(JSON.stringify([...names].sort()) === JSON.stringify([...orig.boxes].sort()), `007f: the places of the drawing differ from the author's drawing: ${names.join(', ')}`)
  const drawn = d.arrows.map((a) => `${a.from}>${a.to}>${a.label ?? ''}`).sort()
  const given = orig.arrows.map((a) => `${a.from}>${a.to}>${a.label}`).sort()
  expect(JSON.stringify(drawn) === JSON.stringify(given), `007f: the arrow of the drawing differs from the author's drawing: ${drawn.join(', ')}`)
  const unescape = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')
  const textsOf = (part) => [...part.matchAll(/<text x="([\d.]+)" y="([\d.]+)"[^>]*>([^<]*)<\/text>/g)].map((m) => ({ x: Number(m[1]), y: Number(m[2]), t: unescape(m[3]) }))
  const words = (t) => t.split(/\s+/).map((w) => w.replace(/\.+$/, '')).filter(Boolean).sort().join(' ')
  const givenWords = words(orig.changes.reduce((t, [from, to]) => t.replace(from, to), orig.texts.join(' ')))
  for (const [which, part] of [['wide', wide], ['narrow', narrow]]) {
    const ts = textsOf(part)
    expect(words(ts.map((x) => x.t).join(' ')) === givenWords, `007f: the words of the ${which} drawing differ from the author's drawing, apart from the two changes listed`)
    const at = (name) => ts.find((x) => x.t === name)
    const [pt, ft, now, fut, q1, q2, q3, enough] = ['Present Health', 'Future Health', 'Now', 'Future', 'Is it up?', 'Is it fast?', 'Is it safe?', 'Will it be enough?'].map(at)
    expect([pt, ft, now, fut, q1, q2, q3, enough].every(Boolean), `007f: the ${which} drawing lacks a title, a time or a question of the author's drawing`)
    expect(q1.y < q2.y && q2.y < q3.y && q1.x === q2.x && q2.x === q3.x, `007f: the three questions of the ${which} drawing are out of order`)
    if (which === 'wide') expect(pt.x < ft.x && now.x < fut.x && q3.x < enough.x && Math.abs(pt.y - ft.y) < 1 && Math.abs(now.y - fut.y) < 1, '007f: Present Health is not at the left of Future Health, or Now not at the left of Future')
    else expect(pt.y < now.y && now.y < ft.y && ft.y < fut.y && fut.y < enough.y && q3.y < ft.y, '007f: the stacked drawing does not read Present Health, Now, the questions, Future Health, Future, the future question')
    // The arrow runs from Now to Future: it starts after the Now chip and ends before the Future chip, on their line (wide) or between the cards (stacked).
    const arrow = part.match(/data-arrow="[^"]*"><path d="M ([\d.]+) ([\d.]+) (?:H ([\d.]+)|V ([\d.]+))"/)
    expect(arrow !== null, `007f: the ${which} drawing has no arrow path`)
    if (which === 'wide') expect(Number(arrow[1]) > now.x && Number(arrow[3]) < fut.x && Math.abs(Number(arrow[2]) - now.y) < 1, '007f: the arrow does not run from Now to Future')
    else expect(Number(arrow[2]) > q3.y && Number(arrow[4]) < ft.y, '007f: the stacked arrow does not run from the first card down to the second')
  }
  const cell = (rows) => rows.map((r) => `| ${r.join(' | ')} |`).join('\n')
  const fixture = { id: 'sp5-framework/concepts/health-check-level-0', sections: [
    { heading: 'Relationships', text: `| ID | From | To | Label |\n|---|---|---|---|\n${cell([['`a-b`', 'Left One', 'Right Two', 'none']])}` },
    { heading: 'Columns', text: `| Column | Time | State |\n|---|---|---|\n${cell([['Left One', 'Before', 'State one.'], ['Right Two', 'After', 'State two.']])}` },
    { heading: 'Steps', text: `| Column | Step | Question | Management | Meaning |\n|---|---|---|---|---|\n${cell([['Left One', '1', 'Question one?', 'Management one', 'Meaning one.'], ['Right Two', 'none', 'Question two?', 'Management two', 'Meaning two.']])}` },
    { heading: 'Note', text: 'A note of the fixture.' }] }
  const f = level0Nodes(fixture)
  const fl = Object.fromEntries(f.nodes.map((n) => [n.name, '/x']))
  const fsvg = drawLevel0({ id: 'x', title: 'T' }, fl, (l) => l, fixture)
  expect(f.nodes.length === 4 && f.nodes[2].text === 'Meaning one.' && f.arrows.length === 1 && /Question two\?/.test(fsvg) && /A note of the fixture/.test(fsvg) && /Left One/.test(fsvg), '007b: the drawing does not follow the record of the export')
  expect(level0Content(fixture).columns.length === 2, '007b: the content is not read from the record given')
  let named = false
  try { level0Content({ id: 'x', sections: [{ heading: 'Relationships', text: '| a |\n|---|\n' }, { heading: 'Steps', text: '| a |\n|---|\n' }, { heading: 'Note', text: 'n' }, { heading: 'Columns', text: '| Column | Time | State |\n|---|---|---|\n| A | b | c |\n| B | b | c |\n| C | b | c |' }] }) } catch (e) { named = /3 columns/.test(e.message) }
  expect(named, '007b: a third column the export adds is drawn, or fails without saying so')
}

// T-DIAGRAM-009b on fixtures: the page an entry names gets the figure, after its heading and before its first paragraph; any other page gets none.
{
  const map = { diagrams: [{ id: 'one', place: { book: 'part-1', page: 'a/b' }, boxes: [] }, { id: 'two', boxes: [] }] }
  expect(placedDiagram(map, 'part-1', 'a/b')?.id === 'one', '009b: the page an entry names gets no figure')
  expect(placedDiagram(map, 'part-1', 'a/c') === null && placedDiagram(map, 'part-2', 'a/b') === null, '009b: a page no entry names gets a figure')
  expect(!isUnreviewedDiagram({ id: 'x', reviewed: '2026-12-22' }) && placedDiagram(map, 'part-1', 'a/b') !== null, '009b: the figure depends on the review date')
  const out = figureHtml('<h3 id="x">Heading</h3><p>First paragraph.</p>', { id: 'one', title: 'T', svg: '<svg></svg>', texts: [{ label: 'A', text: 'Text <b>.' }] })
  expect(out.indexOf('</h3>') < out.indexOf('<figure') && out.indexOf('</figure>') < out.indexOf('<p>First') && out.includes('Text &lt;b&gt;.'), '009b: the figure is not between the heading and the first paragraph, or its text is not escaped')
}

// T-DIAGRAM-008a and 008b on fixtures: the Level 1 drawing, its links and its list follow the record of the export, with nothing kept here
// but the places of the boxes.
const LEVEL1 = 'performance-level-1'
const L1BOXES = ['Cluster', 'ESXi host', 'Resource pool', 'VM (virtual motherboard)', 'Guest OS', 'Business Application', 'Datastore', 'Datastore cluster', 'Port group', 'Distributed switch', 'vSphere VM Folder', 'Kubernetes', 'Applications']
const L1LINKED = ['Cluster', 'ESXi host', 'Resource pool', 'VM (virtual motherboard)', 'Datastore', 'Port group', 'Distributed switch', 'vSphere VM Folder']
{
  const m = level1Model(fileWording)
  const svg = m.svg
  const drawnBoxes = new Set([...svg.matchAll(/data-box="([^"]+)"/g)].map((x) => x[1].replace(/&amp;/g, '&')))
  expect(L1BOXES.every((b) => drawnBoxes.has(b)) && drawnBoxes.size === L1BOXES.length, `008a: the Level 1 drawing draws ${[...drawnBoxes]}, wanted the 13 boxes of the file`)
  expect((svg.match(/<g data-link=/g) ?? []).length === 29 && m.content.arrows.length === 29, '008a: the Level 1 drawing has not the 29 arrows of the file')
  expect(m.content.arrows.every((a) => a.label && svg.includes(`>${a.label.replace(/&/g, '&amp;')}</text>`)), '008a: an arrow of the Level 1 drawing carries no word')
  const hostOnly = m.content.arrows.filter((a) => a.hostOnly).length
  expect(hostOnly === 4 && (svg.match(/stroke="#C62828" stroke-width="2.2" marker-end/g) ?? []).length === hostOnly + 1, `008a: the arrows the file marks as host-only are not the red ones (file: ${hostOnly})`)
  expect(m.content.boxes.filter((b) => b.scored).length === 6 && (svg.match(/stroke-dasharray="7 5"\/>/g) ?? []).length === 7 + 1, '008a: the boxes with no score yet are not the dashed ones')
  expect(m.texts.every((t) => t.text.length > 20) && /Score: .*Performance/.test(m.texts.find((t) => t.name === 'Cluster').text) && !/Level [0-9]/.test(m.title + m.description + m.texts.map((t) => t.text).join(' ')), '008a: a box has no role or score in the list, or the page shows a Level number to a reader')
  expect(svgProblems(svg, { siteLinks: true }).length === 0, `008a: the Level 1 svg is not a clean drawing: ${svgProblems(svg, { siteLinks: true })}`)
  // 008c: the flows that exist open; a box with no flow is not a link; Guest OS offers two.
  const linked = (name) => svg.includes(`data-box="${name}" tabindex="0"`)
  expect(L1LINKED.every(linked), `008c: a box with a flow is not a link: ${L1LINKED.filter((b) => !linked(b))}`)
  expect(['Datastore cluster', 'Business Application', 'Kubernetes', 'Applications'].every((b) => !linked(b) && new RegExp(`data-box="${b}" data-plain`).test(svg)), '008c: a box with no flow is a link, or is not drawn plain')
  expect(!linked('Guest OS') && (svg.match(/data-box-flow="Guest OS"/g) ?? []).length === 2 && />Windows</.test(svg) && />Linux</.test(svg), '008c: Guest OS does not offer exactly Windows and Linux')
  expect((svg.match(/href="\/knowledge\//g) ?? []).length === 10, '008c: the page does not open the ten flows of the file')
  // 008b: change the record and the drawing follows.
  const { level1Record, exportRecords } = await import('../build/website/site-logic/infographics/performanceLevel1.mjs')
  const record = JSON.parse(JSON.stringify(level1Record()))
  const sec = (h) => record.sections.find((x) => x.heading === h)
  sec('Relationships').text = sec('Relationships').text.replace('| Find hot spots | no |', '| Look wider | no |')
  sec('Next flow of each box').text = sec('Next flow of each box').text.replace(/^- Cluster: .*$/m, '- Cluster: `vsphere/object-types/cluster/no-such-flow`.')
  const changed = level1Model(fileWording, { record })
  expect(/>Look wider</.test(changed.svg), '008b: the drawing does not follow a changed label of the record')
  expect(!changed.svg.includes('data-box="Cluster" tabindex="0"'), '008b: a box is linked to a flow that has no page')
  expect(missingFlows(record, exportRecords()).some((x) => x.box === 'Cluster' && /no-such-flow/.test(x.id)), '008b: a flow with no page is not reported')
  const named = (() => { try { const r2 = JSON.parse(JSON.stringify(record)); const b = r2.sections.find((x) => x.heading === 'Boxes'); b.text = b.text.replace('| Cluster | ClusterComputeResource', '| Surprise box | T | R |\n| Cluster | ClusterComputeResource'); level1Model(fileWording, { record: r2 }); return false } catch (e) { return /Surprise box/.test(e.message) } })()
  expect(named, '008b: a box the export adds is drawn without a place, or fails without naming it')
}

// T-DIAGRAM-010a on a fixture: the Level 1 key has no line for the marker on a box, and the marker stays on each linked box.
{
  const svg = level1Model(fileWording).svg
  const key = svg.split('data-key="true"')[1] ?? ''
  expect(!/opens its flow/i.test(svg) && !/<circle[^>]*cx="720"/.test(key) && /class="dg-open"/.test(svg), '010a: the key of the Level 1 drawing keeps a line for the marker, or a box lost its marker')
}

// T-DIAGRAM-011a on a fixture: on the health check drawing each place that opens is one link with the circled arrow, no legend text is added, and a
// place that opens a drawing is named for screen readers as a drawing, a place that opens the Book as a section of the Book.
{
  const d = DIAGRAMS.find((x) => x.id === 'health-check-level-0')
  const links = Object.fromEntries(d.nodes.map((n) => [n.name, n.name === 'Is it fast?' ? '/infographics/performance-level-1' : '/read/part-1/your-private-cloud/sp5-framework-pillars']))
  const svg = drawDiagram(d, links)
  const boxes = svg.split('<a ').slice(1)
  const fast = boxes.find((b) => b.includes('data-box="Is it fast?"')) ?? ''
  const other = boxes.find((b) => !b.includes('data-box="Is it fast?"')) ?? ''
  expect(boxes.length === 12 && boxes.every((b) => b.includes('class="dg-open"')), '011a: a place of the health check drawing has no marker')
  expect(/aria-label="[^"]*open its drawing"/.test(fast) && !/open its section of the Book/.test(fast), '011a: the place that opens a drawing is not named as a drawing')
  expect(/aria-label="[^"]*open its section of the Book"/.test(other), '011a: a place that opens the Book lost its name')
  expect(!/key|legend/i.test(svg), '011a: the health check drawing has a key line')
}

const base = process.env.BASE_URL
if (base) {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const get = async (path) => { const r = await fetch(new URL(path, base), { redirect: 'manual' }); return { status: r.status, html: r.status === 200 ? await r.text() : '' } }
  const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ')
  // T-DIAGRAM-009a and 009c, on both builds: the placed drawing opens the Pillars section and no other Book page holds one.
  {
    const placed = await get('/book-text/part-1/your-private-cloud/sp5-framework-pillars')
    const h = placed.html
    const fig = h.indexOf('<figure class="dg-figure"')
    expect(placed.status === 200 && fig > h.indexOf('</h3>') && fig < h.indexOf('<p>', fig) && (h.match(/data-box="/g) ?? []).length === 12, `009a: the Pillars section does not open with one drawing of six boxes after its heading${process.env.LIVE ? ' (built as isvara.io)' : ''}`)
    expect((h.match(/<a href="[^"]+" data-box=/g) ?? []).length === 12, '009a: a box of the placed drawing is not a link')
    expect(/is it up\?/i.test(text(h)) && /is it fast\?/i.test(text(h)) && /is it safe\?/i.test(text(h)), '009a: the text under the drawing lacks a question')
    for (const path of ['/book-text/part-1/your-private-cloud/sp5-framework', '/book-text/part-2/proactive-operations', '/book-text/part-3/cpu']) {
      const r = await get(path)
      expect(!/data-placed-diagram|\/infographics\/health-check-level-0/.test(r.html), `009c: ${path} holds the Level 0 drawing or links its page`)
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
    // T-DIAGRAM-008f: the Level 1 page is built on isvara.io (E1, 2026-12-22), not indexed, and no Book page links it.
    { const r = await get(`/infographics/${LEVEL1}`); expect(r.status === 200 && /<meta name="robots" content="noindex/.test(r.html), '008f: the Level 1 page is not built on a build made as isvara.io, or is open to search engines') }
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


      // T-DIAGRAM-008a, 008c, 008e, 008f on the page of the performance Level 1 drawing.
      {
        const { status, html } = await get(`/infographics/${LEVEL1}`)
        const flat = text(html)
        const m = level1Model(fileWording)
        expect(status === 200 && /<svg[^>]*data-diagram="level1"/.test(html), '008a: the Level 1 page shows no inline drawing')
        expect((html.match(/<g data-link=/g) ?? []).length === m.content.arrows.length, '008a: the Level 1 page does not draw every arrow of the file')
        const list = text(html.split('data-diagram-text')[1] ?? '')
        for (const t of m.texts.filter((x) => !/^In the model/i.test(x.text))) expect(list.includes(t.text.slice(0, 50)), `008a: the list under the Level 1 drawing lacks the text of "${t.name}"`)
        for (const b of ['Datastore cluster', 'Business Application', 'Kubernetes', 'Applications']) expect(!new RegExp(`<a[^>]*data-box="${b}"`).test(html), `008c: the box "${b}" has no flow and is a link`)
        for (const x of m.texts.filter((t) => t.flows.length)) for (const fl of x.flows) {
          expect(html.includes(`href="${fl.href}"`), `008c: the Level 1 page does not link ${fl.href}`)
          const target = await get(fl.href)
          expect(target.status === 200, `008c: ${fl.href}, which a box opens, answers ${target.status}`)
        }
        expect(html.includes('href="/infographics/health-check-level-0"') && !/opens its flow/i.test(html), '010b: the Level 1 page has no link back to the health check page, or still carries the key line for the marker')
        { const back = await get('/infographics/health-check-level-0'); expect(back.status === 200 && /<a[^>]*data-box="Is it fast\?"[^>]*href="\/infographics\/performance-level-1"|<a[^>]*href="\/infographics\/performance-level-1"[^>]*data-box="Is it fast\?"/.test(back.html), '010c: the box "Is it fast?" of the health check page does not open the Level 1 page') }
        { const book = await get('/read/part-1/your-private-cloud/sp5-framework-pillars'); expect(/<a[^>]*href="\/infographics\/performance-level-1"/.test(book.html), '010c: the Book figure of the health check drawing does not open the Level 1 page from "Is it fast?"') }
        expect(/<meta name="robots" content="noindex/.test(html), '008f: the Level 1 page is open to search engines before the author reviews it')
        const [sitemap, llms] = [await (await fetch(new URL('/sitemap.xml', base))).text(), await (await fetch(new URL('/llms.txt', base))).text()]
        expect(!sitemap.includes(`/infographics/${LEVEL1}`) && !llms.includes(`/infographics/${LEVEL1}`), '008f: the Level 1 page is in the sitemap or llms.txt')
        for (const path of ['/read/part-1/your-private-cloud/sp5-framework', '/read/part-2/proactive-operations', '/learn']) expect(!(await get(path)).html.includes(`/infographics/${LEVEL1}`), `008f: ${path} links the Level 1 page`)
        expect(!html.includes('In the model') && !list.includes('No score yet') && !/no Level 2 flow/i.test(flat), '008a: the list holds a model-gap line or says which boxes have no flow')
        expect(new RegExp(`<a[^>]*href="${m.reference.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"[^>]*>Reference</a>`).test(html), '008a: the page has no Reference link to the Agent E2 file')
        // 008e: the page body is no wider than the screen at 375 and 1000 pixels, the frame scrolls inside itself, and the text is at least 11 pixels.
        for (const width of [375, 1000]) {
          const ctx = await browser.newContext({ viewport: { width, height: 900 } })
          const p = await ctx.newPage()
          await p.goto(`${base}/infographics/${LEVEL1}`, { waitUntil: 'networkidle' })
          const r = await p.evaluate(() => {
            const svg = document.querySelector('svg[data-diagram="level1"]')
            const scale = svg.getBoundingClientRect().width / svg.viewBox.baseVal.width
            const sizes = [...svg.querySelectorAll('text')].map((t) => parseFloat(getComputedStyle(t).fontSize) * scale)
            return { page: document.documentElement.scrollWidth, screen: window.innerWidth, frame: svg.parentElement.scrollWidth > svg.parentElement.clientWidth || svg.getBoundingClientRect().width <= svg.parentElement.clientWidth, smallest: Math.min(...sizes) }
          })
          expect(r.page <= r.screen, `008e: at ${width} pixels the Level 1 page scrolls sideways (${r.page} > ${r.screen})`)
          expect(r.smallest >= 11, `008e: at ${width} pixels the smallest text of the Level 1 drawing is ${r.smallest.toFixed(1)} pixels`)
          // Windows opens its flow by a click on its link.
          await p.locator('[data-box-flow="Guest OS"]', { hasText: 'Windows' }).click()
          await p.waitForURL(/ms-windows-slow/, { timeout: 10000 }).catch(() => {})
          expect(/ms-windows-slow/.test(p.url()), `008c: at ${width} pixels a click on Windows opened ${p.url()}`)
          await ctx.close()
        }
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
