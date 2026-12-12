// T-SITE-025c (R-SITE-025): the Downloads page reads each folder of the pack under the name the pack builder gives it. A planted zip with
// the folders Books, Tools, Diagrams and Reports, Tools holding two workbooks, gives two rows in the group Spreadsheets with the workbooks'
// sizes and dates; a planted entry in a folder named Other fails the test. The real loader (site-logic/common/downloads-live.ts) runs on a
// fake store: no network.
// Run: node ../../qa/test-downloads-live.mjs   (from build/website/)
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { req } from './lib/website-modules.mjs'
import { storedZip } from '../build/website/scripts/zip.mjs'

const ts = req('typescript')
const out = path.resolve('.tmp-downloads-live')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
const transpile = (code) => ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
const books = JSON.parse(readFileSync('book/books.json', 'utf8'))
writeFileSync(path.join(out, 'books.json'), JSON.stringify(books))
writeFileSync(path.join(out, 'pack-meta.json'), readFileSync('site-logic/common/pack-meta.json', 'utf8'))
writeFileSync(path.join(out, 'store-address.mjs'), readFileSync('site-logic/common/store-address.mjs', 'utf8'))
writeFileSync(path.join(out, 'model.mjs'), 'export const blobMeta = () => null\n')
writeFileSync(path.join(out, 'downloads.mjs'), transpile(readFileSync('site-logic/common/downloads.ts', 'utf8')
  .replace("'@/book/books.json'", "'./books.json' with { type: 'json' }").replace("'@/site-logic/common/pack-meta.json'", "'./pack-meta.json' with { type: 'json' }")))
writeFileSync(path.join(out, 'downloads-live.mjs'), transpile(readFileSync('site-logic/common/downloads-live.ts', 'utf8')
  .replace("'@/book/books.json'", "'./books.json' with { type: 'json' }").replace("'@/site-logic/common/store-address.mjs'", "'./store-address.mjs'")
  .replace("'@/site-logic/common/downloads'", "'./downloads.mjs'").replace("'@/user-interface/frame/model'", "'./model.mjs'")))

const BASE = 'https://store.example.public.blob.vercel-storage.com'
const DATE = '1980-01-01T00:00:00.000Z' // the date the test zip writer puts in every entry
const bytes = (n) => Buffer.alloc(n, 1)
const PDF = Buffer.from('%PDF-1.7\n<< /Type /Pages /Count 12 /Kids [] >>\n')
let zip
const realFetch = globalThis.fetch
globalThis.fetch = async (url, init = {}) => {
  const u = String(url)
  const range = /bytes=(-?\d*)-(\d*)/.exec(init.headers?.Range ?? '')
  const body = u.endsWith('Isvara%20Complete%20Pack.zip') ? zip : u.endsWith('.pdf') ? PDF : null
  if (!body) return new Response('no', { status: 404 })
  let start = 0, end = body.length - 1
  if (range) {
    if (range[1].startsWith('-')) start = Math.max(0, body.length + Number(range[1]))
    else { start = Number(range[1]); if (range[2]) end = Math.min(end, Number(range[2])) }
  }
  return new Response(body.subarray(start, end + 1), { status: 206, headers: { 'content-range': `bytes ${start}-${end}/${body.length}` } })
}
process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE = BASE

const bookWords = ['Executive Summary', 'PART 1 - Concepts', 'PART 2 - Consumption', 'PART 3 - Counters', 'PART 4 - Miscellaneous']
const folders = (extra = []) => [
  ...bookWords.map((n) => ({ name: `Books/${n}.docx`, data: bytes(100) })),
  { name: 'Tools/Capacity Planning worksheet.xlsx', data: bytes(2048) },
  { name: 'Tools/Cost and Price calculator.xlsx', data: bytes(4096) },
  ...['A', 'B', 'C', 'D', 'E', 'F', 'G'].map((n, i) => ({ name: `Diagrams/${n}.drawio`, data: bytes(10 + i) })),
  { name: 'Reports/Capacity.pdf', data: bytes(500) },
  ...extra,
]

const { loadDownloads } = await import(pathToFileURL(path.join(out, 'downloads-live.mjs')).href)

// The page's own check: every file in a folder of the pack, other than a Word file of Books, appears as a row of some group.
const rowsOf = (d) => d.groups.filter((g) => g.id !== 'books').flatMap((g) => g.rows.map((r) => r.name))
function pageHolds(d, entries) {
  assert.ok(d.live, 'the page read the planted store')
  for (const e of entries) {
    const [folder, file] = e.name.split('/')
    if (folder === 'Books') continue
    assert.ok(rowsOf(d).includes(file.replace(/\.[^.]+$/, '')), `${e.name}: no row on the page; its folder is not one the page knows`)
  }
}

let n = 0
const test = async (name, fn) => { await fn(); n++; console.log(`ok ${name}`) }
try {
  await test('Tools holds two workbooks: two rows in Spreadsheets with the planted sizes and dates', async () => {
    const entries = folders()
    zip = storedZip(entries)
    const d = await loadDownloads()
    pageHolds(d, entries)
    const tools = d.groups.find((g) => g.id === 'tools')
    assert.equal(tools.label, 'Spreadsheets')
    assert.deepEqual(tools.rows.map((r) => [r.name, r.bytes, r.date, r.kind]), [
      ['Capacity Planning worksheet', 2048, DATE, 'XLSX'],
      ['Cost and Price calculator', 4096, DATE, 'XLSX'],
    ])
    assert.equal(d.groups.find((g) => g.id === 'diagrams').rows.length, 7)
    assert.equal(d.groups.find((g) => g.id === 'reports').rows.length, 1)
  })
  await test('a folder named Calculators gives no Spreadsheets row (the old name)', async () => {
    const entries = folders().map((e) => ({ ...e, name: e.name.replace(/^Tools\//, 'Calculators/') }))
    zip = storedZip(entries)
    const d = await loadDownloads()
    assert.throws(() => pageHolds(d, entries), /no row on the page/)
  })
  await test('a planted entry in a folder named Other fails the page check', async () => {
    const entries = folders([{ name: 'Other/Extra.xlsx', data: bytes(9) }])
    zip = storedZip(entries)
    const d = await loadDownloads()
    assert.throws(() => pageHolds(d, entries), /Other\/Extra\.xlsx: no row on the page/)
  })
} finally {
  globalThis.fetch = realFetch
  rmSync(out, { recursive: true, force: true })
}
console.log(`test:downloads-live: ${n} checks passed`)
