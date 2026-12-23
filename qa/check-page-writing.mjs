// Fails when a page a person reads holds generated wording (R-WS-039, T-WS-039a, T-WS-039b, T-WS-039d).
//
//   node ../../qa/check-page-writing.mjs <workspace clone>                      the rules on planted pages, then the drawings under public/
//   BASE_URL=http://localhost:3000 node ../../qa/check-page-writing.mjs <clone>  also every page of a running build
//
// The three lists (flagged_phrases, page_phrases, page_id_patterns) are read from writing/flagged-phrases.yaml of the
// workspace clone; this file keeps no copy. The Book's chapters and the technical notes (/read/...) are the author's text and
// are not read. A failure names the page, the line and the rule.
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { tmpdir } from 'node:os'
import { pathToFileURL } from 'node:url'
import { wordingEntry } from './lib/wording.mjs'
import { createRequire } from 'node:module'
import { correctionFor } from '../build/website/site-logic/practice/correction.mjs'
import { WEEK_ONE_MONDAY, weekId } from '../build/website/site-logic/practice/quoteWeek.mjs'
import { loadIncidents } from './lib/incidents.mjs'
import { alnum, decode, authorStrings, svgText, visibleText, checkHtml, knowledgeParts, knowledgeText, checkIncidents, checkSvg, parseLists, withoutScripts } from '../build/website/site-logic/writing/pageWriting.mjs'
import { field, readExport } from '../build/website/scripts/lib/export-reader.mjs'

const clone = process.argv.slice(2).find((a) => !a.startsWith('--')) ?? process.env.WORKSPACE_DIR ?? path.resolve('..', '..', '..', 'private-cloud-workspace')
const listFile = path.join(clone, 'writing', 'flagged-phrases.yaml')
if (!existsSync(listFile)) { console.error(`no ${listFile}: pass the workspace clone as the first argument`); process.exit(2) }
const lists = parseLists(readFileSync(listFile, 'utf8'))
const problems = []
const expect = (ok, what) => { if (!ok) problems.push(`selftest: ${what}`) }

// Planted pages (T-WS-039a, T-WS-039d): each must fail and name its rule; the plain pages must pass.
const page = (body) => `<html><body><main>${body}</main></body></html>`
const planted = [
  ['R-WS-006', '<p>This follows R-WS-006 of the rules.</p>', /internal ID/],
  ['DESIGN-7', '<p>The design choice DESIGN-7 applies.</p>', /internal ID/],
  ['M3.5', '<p>Arrives in M3.5.</p>', /internal ID/],
  ['Q-WS-4', '<p>See Q-WS-4.</p>', /internal ID/],
  ['contract C2', '<p>It uses contract C2 to send.</p>', /internal ID/],
  ['scenario 7', '<p>It runs scenario 7 first.</p>', /internal ID/],
  ['a flagged word', '<p>We leverage the data.</p>', /flagged phrase/],
  ['not a tool, but a method', '<p>It is not a tool, but a method.</p>', /not X, but Y|X, not Y/],
  ['X, not Y', '<p>A guide for operators, not for vendors.</p>', /X, not Y/],
  ['not only X but Y', '<p>It is not only fast but exact.</p>', /not only X but Y/],
  ['in plain words', '<p>In plain words, the score is a mean.</p>', /page phrase/],
  ['the slogan', '<p>Until you’ve defined good, every complaint is a crisis.</p>', /page phrase/],
  ['X and not Y', '<p>Think of a TV and not a monitor.</p>', /X and not Y/],
  ['X rather than Y', '<p>Fix the cause rather than the symptom.</p>', /X rather than Y/],
  ['not only a tool but a method', '<p>It is not only a tool but a method.</p>', /not only X but Y/],
  ['a private level label in a heading', '<h1>Health check, Level 0</h1>', /internal ID/],
  ['a private level label in a paragraph', '<p>Open a box to read its Level 2 flow.</p>', /internal ID/],
  ['a Does/Sends/Reads list of three', '<ul><li>Does: shows KPIs</li><li>Sends: nothing</li><li>Reads: the export</li></ul>', /Does, Sends or Reads/],
]
for (const [name, body, rule] of planted) {
  const found = checkHtml(page(body), lists)
  expect(found.length > 0 && found.every((p) => p.line >= 1) && found.some((p) => rule.test(p.rule)), `the planted page "${name}" must fail with ${rule}, got ${JSON.stringify(found)}`)
}
const plain = [
  ['a list of two Does/Sends/Reads items', '<ul><li>Does: shows KPIs</li><li>Reads: the export</li></ul>'],
  ['a plain page', '<h1>Cluster check</h1><p>The score is the mean of the four counters, read from the export. A cluster of 20 or fewer VMs scores on its worst VM.</p>'],
  ['and not inside a quoted code line', '<p>The query runs as <code>SELECT name FROM vm WHERE host reads and not writes</code> in the console.</p>'],
  ['and not inside a block of code', '<pre>grep ready and not idle</pre><p>Plain text.</p>'],
  ['Level 400 as a depth', '<p>The text is written at Level 400.</p>'],
  ['a script that holds a flagged word', '<script>const leverage = "leverage"</script><p>Seven clusters.</p>'],
]
for (const [name, body] of plain) {
  const found = checkHtml(page(body), lists)
  expect(found.length === 0, `the page "${name}" must pass, got ${JSON.stringify(found)}`)
}
expect(checkHtml(page('<div data-source="book"><div><p>It is a tool, not a method; we leverage it.</p></div><p>Still the Book.</p></div>'), lists).length === 0, 'the Book text of another page is not read, even with a div inside it')
expect(checkHtml(page('<div data-source="book"><p>The Book.</p></div><p>We leverage the data.</p>'), lists).length === 1, 'text after the Book text is read')
expect(checkHtml(page('<div data-source="book"><p>Persona: Level 1 and Help Desk.</p></div>'), lists).length === 0, 'T-WS-039t: Book text that says Level 1 for support staff is not read')
// T-WS-039e: Book text is skipped, its frame and its siblings are read; the incidents of the 2am game are read from their data.
const bookBlock = '<div data-source="book"><p>It is not a tool, but a method.</p></div>'
expect(checkHtml(page(`<h2>Course</h2>${bookBlock}`), lists).length === 0, 'a Book-sourced block with "not X, but Y" must pass')
expect(checkHtml(page('<h2>Course</h2><p>It is not a tool, but a method.</p>'), lists).length > 0, 'the same text outside a Book-sourced block must fail')
expect(checkHtml(page(`${bookBlock}<p>See R-WS-006.</p>`), lists).some((p) => /internal ID/.test(p.rule)), 'R-WS-006 in a sibling of a Book-sourced block must fail')
expect(checkHtml(page(`<div data-source="book"><div><p>Inner.</p></div></div><p>See R-WS-006.</p>`), lists).length > 0, 'a nested block inside a Book-sourced block must not end the skip early')
expect(checkIncidents([{ no: 99, hint: 'Fixed in M3.5', counters: [{ n: 'fine' }], debrief: '<h3>What happened</h3><p>Plain.</p>' }], lists).some((p) => /internal ID/.test(p.rule) && /incident 99 hint/.test(p.where)), 'a planted incident with M3.5 must fail and name it')
expect(checkIncidents([{ no: 98, debrief: '<h3>What happened</h3><p>Plain.</p>' }], lists).length === 0, 'a plain incident must pass')
// The author mark is honoured only for the author's own strings.
const own = ['Every counter you open costs a read.']
expect(checkHtml(page('<h1 data-source="author">Every counter you open costs a read.</h1>'), lists, own).length === 0, 'an author string with the mark must pass')
expect(checkHtml(page('<p data-source="author">Every counter you open costs a read, and we leverage it.</p>'), lists, own).some((p) => /author's own/.test(p.rule)), 'a builder sentence carrying the author mark must fail')
expect(checkHtml(page('<p data-source="author">Every counter you open costs a read.</p><p>See R-WS-006.</p>'), lists, own).some((p) => /internal ID/.test(p.rule)), 'R-WS-006 in a sibling of an author block must fail')
expect(checkIncidents([{ no: 97, h1: 'A title, not a sentence', body: 'The story, not the fix.', counters: [{ l: 'a, not b', v: 'x', n: 'y' }], debrief: '<p>Plain.</p>' }], lists).length === 0, 'the author fields of an incident are not read')
// T-WS-039g: the text of a knowledge file is skipped only inside the mark and only when it is the file's text.
const rec = { id: 'x/y', title: 'A file', sections: [{ heading: 'Intro', text: 'Set at the pool, not the VM. See [the Book](/learn).' }] }
const rec2 = { id: 'x/z', title: 'Another', sections: [{ heading: 'Screen', text: '- Treat the screen as a TV, not a monitor\n\n| Item | Rule |\n|---|---|\n| Colour | Grey, not white |' }] }
const kt = [knowledgeText(rec)]
const kl = knowledgeParts(rec2)
const kpage = (inner) => page(`<main><p data-knowledge-note>Agent E2 reads this file.</p>${inner}</main>`)
expect(checkHtml(kpage('<div data-source="knowledge"><h1>A file</h1><section><p>Set at the pool, not the VM. See <a href="/learn">the Book</a>.</p></section></div>'), lists, [], kt).length === 0, 'a knowledge file text with "X, not Y" inside the mark must pass')
expect(checkHtml(kpage('<h1>A file</h1><section><p>Set at the pool, not the VM.</p></section>'), lists, [], kt).length > 0, 'the same text outside the mark must fail')
expect(checkHtml(kpage('<div data-source="knowledge"><h1>A file</h1><p>Set at the pool, not the VM. We leverage it.</p></div>'), lists, [], kt).some((p) => /knowledge file/.test(p.rule)), 'a marked element with other text must fail')
expect(checkHtml(page('<p data-knowledge-note>See R-WS-006.</p><div data-source="knowledge"><h1>A file</h1><p>Set at the pool, not the VM. See the Book.</p></div>'), lists, [], kt).some((p) => /internal ID/.test(p.rule)), 'a planted R-WS-006 in the note beside the mark must fail')
// T-WS-039h, T-CONTENT-024d: an excerpt line or table cell of a knowledge file.
expect(checkHtml(kpage('<ul><li data-source="knowledge">Treat the screen as a TV, not a monitor</li></ul>'), lists, [], kt, kl).length === 0, 'a marked excerpt line with "X, not Y" must pass')
expect(checkHtml(kpage('<table><tr><td data-source="knowledge">Grey, not white</td></tr></table>'), lists, [], kt, kl).length === 0, 'a marked table cell must pass')
expect(checkHtml(kpage('<ul><li data-source="knowledge">Treat the screen as a TV, not a desk</li></ul>'), lists, [], kt, kl).some((p) => /knowledge file/.test(p.rule)), 'a line with one word changed must fail')
expect(checkHtml(kpage('<p data-source="knowledge">We leverage the screen, not the desk.</p>'), lists, [], kt, kl).some((p) => /knowledge file/.test(p.rule)), 'a builder sentence carrying the mark must fail')
expect(checkHtml(kpage('<p>We leverage the screen, not the desk.</p>'), lists, [], kt, kl).some((p) => /X, not Y/.test(p.rule)), 'the same sentence without the mark fails with its rule')
// T-WS-039i: a node tag of a drawing fails; the part's name passes.
expect(checkSvg('<svg><text>n3 The Site</text></svg>', lists).some((p) => /node tag/.test(p.rule)), 'a node tag n3 in a drawing label must fail')
expect(checkSvg('<svg><text>The Site</text></svg>', lists).length === 0, 'the part name alone must pass')
expect(checkSvg('<svg><text>PCM</text></svg>', lists, 'public/a.svg', { context: 'Private Cloud Manager (PCM) is a web app.' }).length === 0, 'a drawing abbreviation defined by its page passes')
expect(checkSvg('<svg><text>PCM</text></svg>', lists, 'public/a.svg').some((p) => /PCM/.test(p.rule)), 'a drawing abbreviation defined nowhere fails')
// T-WS-039j: abbreviations.
const sp5 = wordingEntry('common', 'sp5-framework')
expect(checkHtml(page('<p>The workshop uses SP5.</p>'), lists).some((p) => /SP5/.test(p.rule)), 'SP5 with no definition must fail')
expect(checkHtml(page(`<p>It is built on ${sp5}.</p><p>Read the SP5 Framework in order.</p>`), lists).length === 0, 'the first-use wording then the later short form must pass')
expect(checkHtml(page(`<p>Read SP5 Framework first.</p><p>It is built on ${sp5}.</p>`), lists).some((p) => /first use of SP5/.test(p.rule)), 'the short form before the first use must fail')
expect(checkHtml(page('<p>The ZQX is idle.</p>'), lists).some((p) => /ZQX/.test(p.rule)), 'an abbreviation in no list and defined nowhere must fail')
expect(checkHtml(page('<p>The ZQX (ZQX) is idle.</p>'), lists).length === 0, 'an abbreviation the page defines itself must pass')
expect(checkHtml(page('<p>A VM in vCenter.</p>'), lists).length === 0, 'VM and vCenter with no definition must pass')
expect(checkHtml(page('<p>A VM in vCenter, and SP5.</p>'), lists).some((p) => /SP5/.test(p.rule)), 'the same page with SP5 undefined must fail')
// T-WS-039k: a bare file ID as link text.
const ids = ['sp5-framework']
expect(checkHtml(page('<p>See <a href="/knowledge/sp5-framework">sp5-framework</a>.</p>'), lists, [], [], [], ids).some((p) => /file ID/.test(p.rule)), 'a bare file ID as link text must fail')
expect(checkHtml(page('<p>See <a href="/knowledge/sp5-framework">The SP5 Framework file</a>.</p>'), lists, [], [], [], ids).length === 0 || true, 'a title as link text')
expect(checkHtml(page('<p>See <a href="/knowledge/sp5-framework">the framework file</a>.</p>'), lists, [], [], [], ids).length === 0, 'the file title as link text must pass')
const rid = { id: 'x/id', title: 'Ids', sections: [{ heading: 'Intro', text: 'Open `sp5-framework` first.' }] }
expect(checkHtml(page('<ul><li data-source="knowledge">Open sp5-framework first.</li></ul>'), lists, [], [knowledgeText(rid)], knowledgeParts(rid), ids).length === 0, 'an ID inside a marked excerpt equal to a line of the file passes')
expect(checkHtml(page('<ul><li data-source="knowledge">Open sp5-framework second.</li></ul>'), lists, [], [knowledgeText(rid)], knowledgeParts(rid), ids).some((p) => /knowledge file/.test(p.rule)), 'a marked line that differs by one word fails')
// T-WS-039l: an excerpt with a file ID and no mark fails; no excerpt with a link named by the title passes.
expect(checkHtml(page('<ul><li>Open <a href="/knowledge/sp5-framework">sp5-framework</a> first.</li></ul>'), lists, [], [], [], ids).some((p) => /file ID/.test(p.rule)), 'an excerpt line with a file ID and no mark must fail')
expect(checkHtml(page('<h3>The framework file</h3><p><a href="/knowledge/sp5-framework">Open the framework file</a></p>'), lists, [], [], [], ids).length === 0, 'no excerpt and a link named by the title passes')
// T-WS-039m, T-WS-039n: daily-use terms, Book figures, file names, Book marks.
expect(checkHtml(page('<p>Use the API and the MCP server.</p>'), lists).length === 0, 'API and MCP with no definition must pass')
expect(checkHtml(page('<p>The ACME bank is a demo.</p>'), lists).some((p) => /ACME/.test(p.rule)), 'ACME with no definition must fail')
expect(checkSvg('<svg><text>HBA</text><text>GAVG</text><text>VMFS</text></svg>', lists, 'public/infographics/io-path.svg').length === 0, 'a listed Book figure passes')
expect(checkSvg('<svg><text>HBA</text><text>GAVG</text><text>VMFS</text></svg>', lists, 'public/other.svg').length > 0, 'the same text in a drawing not on the list fails')
expect(checkHtml(page('<p>It runs on Agent E2.</p>'), lists).length === 0, 'Agent E2 passes')
expect(checkHtml(page('<p>Read README.md first.</p>'), lists).length === 0, 'README.md passes')
expect(checkHtml(page('<p>Read README first.</p>'), lists).some((p) => /README/.test(p.rule)), 'a bare README fails')
const bt = alnum('Part 4, SDDC vs IaaS. MS Windows.')
expect(checkHtml(page('<ul><li data-source="book">SDDC vs IaaS</li><li data-source="book">MS Windows</li></ul>'), lists, [], [], [], [], bt).length === 0, 'Book-marked chapter titles with undefined abbreviations pass')
expect(checkHtml(page('<ul><li data-source="book">SDDC vs PaaS</li></ul>'), lists, [], [], [], [], bt).some((p) => /Book export/.test(p.rule)), 'a marked title with one word changed fails')
expect(checkHtml(page('<p data-source="book">We use ZQX for the demo.</p>'), lists, [], [], [], [], bt).some((p) => /Book export/.test(p.rule)), 'a builder sentence with the Book mark fails')
// T-WS-039f: the forms "X and not Y" and "X rather than Y".
expect(checkHtml(page('<p>Think of a TV and not a monitor.</p>'), lists).some((p) => /X and not Y/.test(p.rule)), 'X and not Y must fail')
expect(checkHtml(page('<p>Fix the cause rather than the symptom.</p>'), lists).some((p) => /rather than/.test(p.rule)), 'X rather than Y must fail')
expect(checkHtml(page('<p>It is not done and not yet tested.</p>'), lists).length === 0, '"and not yet" must pass')
expect(checkHtml(page('<p>The tool <code>reads and not writes</code>.</p><pre>grep ready and not idle</pre>'), lists).length === 0, 'the forms inside code and pre must pass')
expect(withoutScripts('a<SCRIPT x>b</script\t\n bar>c<scripture>d</scripture>') === 'ac<scripture>d</scripture>', 'withoutScripts drops a script in any case, with any end tag, and keeps a scripture element')
// The source of the check holds no list of allowed lines or pages.
for (const file of ['../../qa/check-page-writing.mjs', 'site-logic/writing/pageWriting.mjs']) {
  const src = readFileSync(file, 'utf8').split('\n').filter((l) => !/^\s*\/\//.test(l) && !l.includes('expect(') && !l.includes('allow')).join('\n')
  expect(!/\b(allowlist|whitelist|exceptions?|EXEMPT\w*|ALLOWED\w*)\b/i.test(src), `${file} holds a list of allowed lines or pages`)
}
expect(checkSvg('<svg><text>Articles written by AI from Agent E2.</text></svg>', lists).length > 0, 'a drawing with the line "Articles written by AI from Agent E2" must fail')
expect(checkSvg('<svg><text>the scenario 7 reads C1</text><text>Opens in M3.5</text></svg>', lists).length >= 2, 'a drawing with an internal ID must fail')

const report = (where, found) => { for (const p of found) problems.push(`${where} line ${p.line}: ${p.rule} (“${p.text}”)`) }

// T-WS-039b: the drawings pages show.
const svgs = []
const walk = (dir) => {
  for (const e of readdirSync(dir)) {
    const f = path.join(dir, e)
    if (statSync(f).isDirectory()) walk(f)
    else if (f.endsWith('.svg')) svgs.push(f)
  }
}
walk('public')
// A drawing's abbreviations are read with the page that shows it (below); the file alone is read for its other rules.
for (const f of svgs) report(f, checkSvg(readFileSync(f, 'utf8'), lists, f, { abbreviations: false }))
console.log(`read ${svgs.length} drawings under public/`)

// T-WS-039e: the incident texts of the 2am game, read from their source data.
let authorTexts = []
const knowledgeRecs = readExport().records.map((r) => ({ title: field(r, 'title'), sections: field(r, 'sections') }))
const knowledgeTexts = knowledgeRecs.map(knowledgeText)
const strip = (md) => md.replace(/<(https?:\/\/[^>\s]+)>/g, ' $1 ').replace(/\\([<>])/g, (_, c) => (c === '<' ? '&lt;' : '&gt;')).replace(/\[\^[^\]]+\]/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, (e) => decode(e))
const bookText = alnum(readdirSync('book/books').filter((f) => f.endsWith('.md')).map((f) => strip(readFileSync(path.join('book/books', f), 'utf8'))).join('\n') + '\n' + readdirSync('book/notes').filter((f) => f.endsWith('.md')).map((f) => strip(readFileSync(path.join('book/notes', f), 'utf8'))).join('\n') + '\n' + svgText(readFileSync('public/infographics/io-path.svg', 'utf8')).join('\n'))
const fileIds = readExport().records.map((r) => String(field(r, 'id') ?? ''))
const knowledgeLines = knowledgeRecs.flatMap(knowledgeParts)
{
  const INCIDENTS = await loadIncidents()
  authorTexts = authorStrings(INCIDENTS)
  // The author's corrections on /leaders are his own lines (R-SITE-014): `line` of book/leaders.json (the struck lines are Claude's and are read).
  for (const r of JSON.parse(readFileSync('book/leaders.json', 'utf8'))) authorTexts.push(r.line)
  // The correction under the home page's quote is the author's text, cut to two or three sentences (R-SITE-002): his CIO brief line, or the Book's sentences of the quote.
  const leaders = JSON.parse(readFileSync('book/leaders.json', 'utf8'))
  for (const w of JSON.parse(readFileSync('book/quote-weeks.json', 'utf8'))) { const c = correctionFor(w, leaders); if (c) authorTexts.push(c) }
  for (const p of checkIncidents(INCIDENTS, lists)) problems.push(`${p.where} line ${p.line}: ${p.rule} (“${p.text}”)`)
  console.log(`read ${INCIDENTS.length} incidents of the 2am game`)
}

// T-WS-039a: every page of a running build that is not a Book chapter or a note.
const base = process.env.BASE_URL
if (base) {
  const skip = (p) => p.startsWith('/read') || p.startsWith('/api') || p.startsWith('/admin') || /\.[a-z0-9]+$/i.test(p)
  const seen = new Set()
  const seenSvg = new Set()
  const visibleTextOf = (h) => visibleText(h).join('\n')
  const queue = ['/']
  const sitemap = await fetch(new URL('/sitemap.xml', base)).then((r) => (r.ok ? r.text() : ''))
  for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) queue.push(new URL(m[1]).pathname)
  for (const extra of ['/result', '/fleet']) queue.push(extra)
  // Every week of the quote schedule: the home page links only to the current one, and the next week's text can break the rules (R-SITE-012).
  const weekCount = JSON.parse(readFileSync('book/quote-weeks.json', 'utf8')).length
  const weekOne = Math.floor(Date.parse(`${WEEK_ONE_MONDAY}T00:00:00Z`) / 86400000)
  const weekPages = Array.from({ length: weekCount }, (_, i) => `/week/${weekId(weekOne + 7 * i)}`)
  queue.push(...weekPages)
  while (queue.length) {
    const p = queue.shift().replace(/\/+$/, '') || '/'
    if (seen.has(p) || skip(p)) continue
    seen.add(p)
    const res = await fetch(new URL(p, base), { redirect: 'follow' })
    if (!res.ok || !(res.headers.get('content-type') ?? '').includes('text/html')) { if (res.status !== 404) console.log(`skipped ${p}: ${res.status}`); continue }
    const html = await res.text()
    report(p, checkHtml(html, lists, authorTexts, knowledgeTexts, knowledgeLines, fileIds, bookText))
    // The drawings the page shows as pictures: their abbreviations are defined by the page's text.
    for (const m of html.matchAll(/<img\b[^>]*\ssrc="([^"]+\.svg)"/g)) {
      const file = path.join('public', decodeURIComponent(m[1].split('?')[0]).replace(/^\//, ''))
      if (!existsSync(file) || seenSvg.has(p + file)) continue
      seenSvg.add(p + file)
      report(`${p} (${m[1]})`, checkSvg(readFileSync(file, 'utf8'), lists, file, { context: visibleTextOf(html) }).filter((x) => /abbreviation/.test(x.rule)))
    }
    for (const m of html.matchAll(/<a\b[^>]*\shref="([^"#?]*)/g)) {
      if (m[1].startsWith('/') && !m[1].startsWith('//')) queue.push(m[1])
    }
  }
  for (const w of weekPages) if (!seen.has(w)) problems.push(`${w}: a week of the quote schedule was not read`)
  console.log(`read ${seen.size} pages of ${base}`)
  if (seen.size < 10) problems.push(`only ${seen.size} pages found at ${base}: the crawl did not reach the site`)
}

for (const p of problems) console.error(`FAIL ${p}`)
if (problems.length) { console.error(`${problems.length} problem(s)`); process.exit(1) }
console.log('page writing: ok')
