// The site map and the terms of the MCP server (R-MCP-005, R-MCP-006) on fixtures: T-MCP-005b, T-MCP-006a (the lookup), T-MCP-006b (the pages).
//   node ../../qa/test-mcp-terms.mjs
import { pagesOn, plain, rowsOf } from '../build/website/site-logic/mcp/siteMap.mjs'
import { catalogPage, lookup } from '../build/website/site-logic/mcp/terms.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }

const map = [
  '| Address | Page | Status | Requirements |',
  '|---|---|---|---|',
  '| `/ask` | Ask. For: Reader. | live, M5 | R-ASK-001 |',
  '| `/learn` | The Book. For: Reader. | parallel only, M4 | R-CONTENT-009 |',
  '| `/quiz` | Quiz. For: Reader. | planned, M6 | R-PRACTICE-001 |',
].join('\n')
const rows = rowsOf(map)
expect(rows.length === 3 && rows[0].address === '/ask' && rows[0].who === 'Reader' && rows[0].name === 'Ask.', '005b: the rows are read with address, name and who')
expect(!pagesOn(rows, false).some((r) => r.address === '/quiz'), '005b: a planned page is absent')
expect(pagesOn(rows, false).some((r) => r.address === '/learn'), '005b: a parallel-only page is present on the parallel site')
expect(!pagesOn(rows, true).some((r) => r.address === '/learn') && pagesOn(rows, true).some((r) => r.address === '/ask'), '005b: a parallel-only page is absent on the live site')

const terms = {
  glossary: [{ term: 'Co-stop', meaning: 'A vCPU held back.', also: ['CSTP'], file: 'vsphere/co-stop' }, { term: 'Demand', meaning: 'What a VM would use.', also: [], file: '' }],
  misreadings: [{ id: 'vsphere/co-stop', title: 'VM CPU Co-stop', text: '"High co-stop means the host is full"' }],
  metricNames: [{ id: 'vsphere/co-stop', title: 'VM CPU Co-stop' }],
  catalog: { 'thresholds-performance': { rows: [{ metric: 'CPU Co-stop', limit: 3, unit: '%', kb: 'vsphere/co-stop' }, { metric: 'Disk latency', limit: 10, unit: 'ms' }] }, 'esxtop-fields': { rows: [{ name: 'CSTP' }] } },
}
const r = lookup(terms, 'co-stop')
expect(r.glossary.length === 1 && r.glossary[0].file === 'vsphere/co-stop', '006a: the glossary entry with its file')
expect(r.misreadings.length === 1 && r.metrics.length === 1, '006a: a misreading and a metric name')
expect(r.catalog.length === 1 && r.catalog[0].row.limit === 3 && r.catalog[0].catalog === 'thresholds-performance', '006a: the catalog row of the threshold, with its document, and none of esxtop-fields')
expect(lookup(terms, 'CSTP').glossary.length === 1, '006a: another name of a term finds it')
expect(lookup(terms, 'x').glossary.length === 0, '006a: one letter finds nothing')

const big = { 'thresholds-capacity': { rows: Array.from({ length: 95 }, (_, i) => ({ id: `r${i}` })) } }
const p3 = catalogPage(big, 3, 40)
expect(p3.pages === 3 && p3.rows.length === 15 && p3.total === 95, '006b: the catalog comes in pages of 40 rows')
expect(catalogPage(big, 99, 40).page === 3 && catalogPage(big, undefined, 40).page === 1, '006b: a page out of range or missing is read as the last or the first')

// R-MCP-005: a page's name holds no milestone name.
{
  const rows = rowsOf('| `/guide/<book>` | A Part\'s overview. M4 replaces it with `/learn` and redirects it. For: Reader. | live, M4 | R-X |\n| `/` | Home, rebuilt in M7. For: Every visitor. | live, M7 | R-X |')
  expect(rows.every((r) => !/\bM\d/.test(r.name)), 'site map names: no milestone name')
  expect(plain('Ask: today it answers from the books; M5 moves it to Agent E2.') === 'Ask: today it answers from the books; later it moves to Agent E2.', 'site map names: a move reads in plain words')
}

if (problems.length) {
  console.error(`MCP terms and site map: ${problems.length} problem(s)`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log('MCP terms and site map: ok')
