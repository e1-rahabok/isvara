// The page tests of /leaders (R-SITE-014): T-SITE-014a, T-SITE-014b.
//   node ../../qa/test-leaders.mjs                                   the data and the rows on fixtures, no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-leaders.mjs    also the page of a running build
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { req } from './lib/website-modules.mjs'
const ts = req('typescript')
const { createElement } = req('react')
const { renderToStaticMarkup } = req('react-dom/server')

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const rows = JSON.parse(readFileSync('book/leaders.json', 'utf8'))
const index = JSON.parse(readFileSync('book/chapter-index.json', 'utf8'))

// The data: eleven rows in the author's order, and each linked section exists in the Book. Rows without a section are listed.
expect(rows.length === 11 && rows.every((r, i) => r.n === i + 1), 'T-SITE-014a: leaders.json does not hold eleven rows numbered in order')
for (const r of rows) {
  if (!r.section) continue
  const [, , book, page, anchor] = /^\/read\/([^/]+)\/([^/#]+)#(.+)$/.exec(r.section.href) ? ['', '', ...r.section.href.match(/^\/read\/([^/]+)\/([^/#]+)#(.+)$/).slice(1)] : []
  expect(index.some((e) => e.book === book && e.page === page && e.anchor === anchor), `T-SITE-014a: row ${r.n} links to ${r.section.href}, which is not a section of the Book`)
}
const none = rows.filter((r) => !r.section)
console.log(`leaders: ${none.length} rows have no section and show no link: ${none.map((r) => r.n).join(', ')}`)

// The rows render from the real component, on fixtures.
const src = readFileSync('user-interface/screens/LeaderRows.tsx', 'utf8')
const out = ts.transpileModule(src, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
mkdirSync('node_modules/.cache/test-leaders', { recursive: true })
writeFileSync('node_modules/.cache/test-leaders/LeaderRows.mjs', out.replace("from 'next/link'", "from 'next/link.js'"))
const { LeaderRows } = await import(pathToFileURL(process.cwd() + '/node_modules/.cache/test-leaders/LeaderRows.mjs').href)
const fx = (accepted) => [{ n: 1, line: 'Fixture line one.', strike: 'Fixture mistake.', accepted, method: false, section: { title: 'Fixture section', href: '/read/part-1/your-private-cloud/overview#complaint-based-operations' } }, { n: 2, line: 'Fixture line two.', strike: null, accepted: false, method: true, section: null }]
const no = renderToStaticMarkup(createElement(LeaderRows, { rows: fx(false) }))
const yes = renderToStaticMarkup(createElement(LeaderRows, { rows: fx(true) }))
expect(!/Fixture mistake/.test(no) && /Fixture line one/.test(no), 'T-SITE-014b: a row with accepted false shows its struck line')
expect(/<s>Fixture mistake\.<\/s>/.test(yes), 'T-SITE-014b: a row with accepted true does not show its struck line')
expect((yes.match(/href="\/read\//g) ?? []).length === 1 && /leaders-print/.test(yes), 'T-SITE-014b: the row with a section has no link, or lacks its printed address')

// No address as text: the markup, with tags, styles and attribute values removed, holds no path of the Book, shown or printed (R-SITE-014).
const visible = (html) => {
  // Reads the text a visitor sees: skips the inside of style and script elements, drops every tag. A reader of the text, not a sanitizer.
  let out = ''
  let at = 0
  while (at < html.length) {
    const open = html.indexOf('<', at)
    if (open < 0) { out += html.slice(at); break }
    out += html.slice(at, open) + ' '
    const close = html.indexOf('>', open)
    if (close < 0) break
    const name = /^<([a-z]+)/i.exec(html.slice(open, close + 1))?.[1]?.toLowerCase()
    at = close + 1
    if (name === 'style' || name === 'script') { const end = html.indexOf('</' + name, at); at = end < 0 ? html.length : end }
  }
  return out
}
expect(!/\/read\/|\/learn\/|https?:\/\//.test(visible(yes)) && /Fixture section/.test(visible(yes)), 'T-SITE-014b: a row shows a path or an address as text, or lacks its section title')

const base = process.env.BASE_URL
if (base) {
  const r = await fetch(new URL('/leaders', base))
  const html = await r.text()
  expect(r.status === 200, `/leaders answered ${r.status}`)
  // React escapes the text of a row; the same escape is applied to the author's line, so the order is read in the HTML as served.
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#x27;')
  const text = html
  let at = text.indexOf('From reactive to proactive, from alert-driven to insight-driven')
  expect(at >= 0, 'T-SITE-014a: the page does not open with the answer')
  for (const row of rows) {
    const head = esc(row.line.slice(0, 30))
    const i = text.indexOf(head, at)
    expect(i >= at && i >= 0, `T-SITE-014a: row ${row.n} is missing or out of order`)
    at = Math.max(at, i)
  }
  expect((html.match(/data-leader-row=/g) ?? []).length === 11, 'T-SITE-014a: the page does not hold eleven rows')
  expect(!/<s>/.test(html.split('data-leader-row="1"')[1] ?? ''), 'T-SITE-014b: a struck line shows although no row is accepted')
  // The source of /leaders holds no unaccepted struck line either: crawlers read the source (R-SITE-014, T-SITE-014b).
  for (const row of rows.filter((x) => x.strike && !x.accepted)) {
    expect(!html.includes(esc(row.strike)) && !html.includes(row.strike), `T-SITE-014b: /leaders carries the unaccepted struck line "${row.strike}" in its source`)
  }
  expect(!/\/read\/|\/learn\/|https?:\/\//.test(visible(html)), 'T-SITE-014b: /leaders shows a path or an address as text')
  expect(!/<input|<textarea|<form/.test(html), 'R-SITE-014: the page has something to type')
  for (const row of rows.filter((x) => x.section)) {
    const p = await fetch(new URL(row.section.href.split('#')[0], base))
    expect(p.status === 200, `T-SITE-014a: row ${row.n}: ${row.section.href} answered ${p.status}`)
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log(`test:leaders: the rows hold${base ? ` and the page of ${base} reads as the scenarios say` : ' (no BASE_URL: the page is not read)'}`)
