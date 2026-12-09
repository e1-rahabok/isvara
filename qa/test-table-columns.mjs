// The Book's tables: T-CONTENT-032a, T-CONTENT-032b, T-CONTENT-032c.
//   node ../../qa/test-table-columns.mjs                                  032a and 032b on fixtures and the Book's text, no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-table-columns.mjs   also 032c in Chromium against a running build
//   SHOTS=dir ...                                                         keeps the screenshots of 032c in dir
import { readFileSync, mkdirSync } from 'node:fs'
import { req } from './lib/website-modules.mjs'
import { columnWidths, sizeTable } from '../build/website/site-logic/book-reading/tableColumns.mjs'

const { unified } = req('unified')
const remarkParse = req('remark-parse').default
const remarkGfm = req('remark-gfm').default
const remarkRehype = req('remark-rehype').default
const rehypeRaw = req('rehype-raw').default

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }

const tableOf = (html) => {
  const p = unified().use(remarkParse).use(remarkGfm).use(remarkRehype, { allowDangerousHtml: true }).use(rehypeRaw)
  const found = []
  const walk = (n) => { if (n.tagName === 'table') found.push(n); (n.children ?? []).forEach(walk) }
  walk(p.runSync(p.parse(html), html))
  return found[0]
}
const cell = (t) => `<td>${t}</td>`
const row = (...cells) => `<tr>${cells.join('')}</tr>`
const table = (...rows) => `<table><tbody>${rows.join('')}</tbody></table>`
const long = 'word '.repeat(40)

// T-CONTENT-032a: the widths come from the text.
{
  const w = columnWidths(tableOf(table(row(cell('Properties'), cell(long), cell(long)), row(cell('BIOS'), cell(long), cell(long)))))
  expect(w && w.widths.length === 3, '032a: three columns give three widths')
  expect(w && w.widths[0] >= 16 && w.widths[0] <= 26, `032a: a short label column takes 16 to 26 percent, got ${w?.widths[0]}`)
  expect(w && Math.abs(w.widths.reduce((a, b) => a + b, 0) - 100) < 0.2, '032a: the widths add to 100')
  expect(w && Math.abs(w.widths[1] - w.widths[2]) < 0.2, '032a: two columns of equal text share equally')
  expect(w && w.minRem >= 19.5 && w.minRem <= 60, '032a: the least width is at least 6.5 rem a column')
  const longWord = columnWidths(tableOf(table(row(cell('Availability'), cell(long), cell('Performed by'), cell(long)), row(cell('Capacity Management'), cell(long), cell('x'), cell(long)))))
  expect(longWord && longWord.widths.every((x, i) => (x / 100) * longWord.minRem * 16 >= [12, 4, 9, 4][i] * 9), '032a: at the least width each column holds its longest word')
  expect(longWord && (longWord.widths[0] / 100) * 800 >= 12 * 9 + 24 - 1, '032a: on a text of 800 px the label column holds its longest word')
  const uneven = columnWidths(tableOf(table(row(cell('Service'), cell(long), cell('Salesforce, Skyline')))))
  expect(uneven && uneven.widths[1] > uneven.widths[2], '032a: the column with more text is wider than the column with little')
  expect(columnWidths(tableOf(table(row(cell('one'))))) === null, '032a: a table of one column gets no widths')
  const nine = table(row(...Array.from({ length: 9 }, (_, i) => cell(`c${i}`))))
  expect(columnWidths(tableOf(nine)) === null, '032a: a table of nine columns gets no widths')
  const spans = columnWidths(tableOf('<table><tbody><tr><td rowspan="2">Label</td><td colspan="2">Wide heading that spans two</td></tr><tr><td>a</td><td>b</td></tr></tbody></table>'))
  expect(spans && spans.widths.length === 3, `032a: a rowspan and a colspan give three columns, got ${spans?.widths.length}`)
  const t = tableOf(table(row(cell('Label'), cell(long))))
  sizeTable(t)
  expect(t.children[0].tagName === 'colgroup' && t.properties.className.includes('prose-sized'), '032a: sizeTable adds a colgroup and the class')
  sizeTable(t)
  expect(t.children.filter((c) => c.tagName === 'colgroup').length === 1, '032a: sizeTable twice adds one colgroup')
}

// T-CONTENT-032b: the merges of Part 3 are in the Book's text.
{
  const md = readFileSync(new URL('../build/website/book/books/part-3.md', import.meta.url), 'utf8')
  for (const label of ['Choices', 'Volumes of Metric', 'ESXi vs vCenter']) {
    expect(md.includes(`<td rowspan="3">${label}</td>`), `032b: "${label}" is one cell over three rows`)
  }
  expect(!/<td rowspan="3">Choices<\/td>(?:(?!<\/tr>)[\s\S])*<\/tr><tr><td><\/td>/.test(md), '032b: no empty cell sits under "Choices"')
}

// T-CONTENT-032c: the page, in a browser.
// A word is whole when it sits on one line: its range has one box.
const brokenWords = () => {
  const found = []
  for (const t of document.querySelectorAll('.prose table td, .prose table th')) {
    const walker = document.createTreeWalker(t, NodeFilter.SHOW_TEXT)
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      for (const m of n.nodeValue.matchAll(/[^\s\-\u00ad\u2010-\u2015]{5,}/g)) {
        if (n.nodeValue[m.index - 1] === '\u00ad') continue // a soft hyphen is a place the author allows a break
        if (m[0].length > 30) continue // a file path or an address is longer than a column and wraps
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length)
        if (r.getClientRects().length > 1 && new Set([...r.getClientRects()].map((q) => Math.round(q.top))).size > 1) found.push(m[0])
      }
    }
  }
  return found
}
const PAGES = ['/read/part-3/the-world-of-metrics/metrics-nuances', '/read/part-4/sddc-vs-iaas/vm-it-is-not-what-you-think', '/read/part-1/your-private-cloud/purpose-driven-architecture', '/read/part-1/your-private-cloud/sp5-framework-pillars', '/read/part-1/your-private-cloud/service-level-agreement']
const BASE = process.env.BASE_URL
if (BASE) {
  const { chromium } = req('playwright-core')
  const shots = process.env.SHOTS
  if (shots) mkdirSync(shots, { recursive: true })
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  const url = `${BASE}/read/part-3/the-world-of-metrics/metrics-nuances`
  for (const scheme of ['light', 'dark']) {
    for (const width of [1440, 375]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, colorScheme: scheme })
      await page.goto(url, { waitUntil: 'networkidle' })
      const info = await page.evaluate(() => {
        const cell = [...document.querySelectorAll('td[rowspan="3"]')].find((c) => c.textContent.trim() === 'Choices')
        if (!cell) return null
        const table = cell.closest('table')
        return {
          span: cell.rowSpan, share: cell.getBoundingClientRect().width / table.getBoundingClientRect().width * 100,
          sideways: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        }
      })
      expect(info !== null, `032c: ${scheme} ${width}: the cell "Choices" is not on ${url}`)
      if (info) {
        expect(info.span === 3, `032c: ${scheme} ${width}: "Choices" spans ${info.span} rows`)
        expect(width < 800 || (info.share >= 15 && info.share <= 27), `032c: ${scheme} ${width}: its column is ${info.share.toFixed(1)} percent of the table`)
        expect(!info.sideways, `032c: ${scheme} ${width}: the page scrolls sideways`)
      }
      await page.goto(url, { waitUntil: 'networkidle' })
      if (shots) await page.screenshot({ path: `${shots}/naming-complexity-${width}-${scheme}.png`, fullPage: false })
      await page.close()
    }
  }
  // No word is broken in the middle on any reading page, at both widths: every address of the sitemap under /read/.
  const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text()
  const reading = [...sitemap.matchAll(/<loc>[^<]*?(\/read\/[^<]+)<\/loc>/g)].map((m) => m[1])
  expect(reading.length > 100, `032c: the sitemap lists ${reading.length} reading pages`)
  for (const width of [1440, 375]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } })
    for (const path of [...new Set([...PAGES, ...reading])]) {
      await page.goto(`${BASE}${path}`, { waitUntil: 'domcontentloaded' })
      const broken = await page.evaluate(brokenWords)
      expect(broken.length === 0, `032c: ${width}: ${path} breaks a word in the middle: ${broken.slice(0, 3).join(', ')}`)
    }
    await page.close()
  }
  await browser.close()
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log(`table columns: pass${BASE ? ' (with the page)' : ''}`)
