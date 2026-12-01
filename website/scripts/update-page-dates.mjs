// R-CONTENT-008: records the date each page's text last changed. Run by the weekly refresh after Agent E2's export is taken
// and the index is rebuilt, and by hand: node scripts/update-page-dates.mjs [--today=YYYY-MM-DD] [--correction=part-3/cpu,part-1/overview]
// Writes book/page-dates.json: { "<book>/<page>": { hash, changed, corrected? } }. A page keeps its dates while its text is the same.
import { readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { updatePageDates } from '../site-logic/book-reading/pageDates.mjs'

export function pageTexts(books, pages, read = (f) => readFileSync(f, 'utf8')) {
  const out = {}
  for (const b of books) {
    const lines = read(b.file).split('\n')
    for (const pg of pages[b.id] ?? []) out[`${b.id}/${pg.slug}`] = lines.slice(pg.startLine, pg.endLine + 1).join('\n')
  }
  return out
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const arg = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
  const today = arg('today') ?? new Date().toISOString().slice(0, 10)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(today)) { console.error('--today must be YYYY-MM-DD'); process.exit(2) }
  const corrections = (arg('correction') ?? '').split(',').filter(Boolean)
  const books = JSON.parse(readFileSync('book/books.json', 'utf8'))
  const pages = JSON.parse(readFileSync('book/book-pages.json', 'utf8'))
  let previous = {}
  try { previous = JSON.parse(readFileSync('book/page-dates.json', 'utf8')) } catch { /* the first run */ }
  const texts = pageTexts(books, pages)
  for (const c of corrections) if (!(c in texts)) { console.error(`--correction names no page: ${c}`); process.exit(2) }
  const next = updatePageDates(previous, texts, today, corrections)
  writeFileSync('book/page-dates.json', JSON.stringify(next, null, 1) + '\n')
  const moved = Object.keys(next).filter((k) => next[k] !== previous[k]).length
  console.log(`page dates: ${Object.keys(next).length} pages, ${moved} changed on ${today}`)
}
