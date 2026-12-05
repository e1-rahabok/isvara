// The weekly refresh's report for its pull request (R-CONTENT-016): node scripts/refresh-report.mjs [--before-ref origin/main]
// Compares the Book as it stood at the ref with the Book in the working tree (after take-export and reindex). Exit 1 when a page
// vanished with no entry in book/book-moves.json or a course names a section the Book no longer has.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { formatReport, failed, reportRefresh } from './lib/refresh-report.mjs'
import { compareLimits, formatDifference, limitRows, noteTexts } from './lib/limits-compare.mjs'
import { pageTexts } from './lib/refresh-report.mjs'
import { MAP_FILE, checkMapFile, checkDiagramFile } from './lib/book-map-check.mjs'

const i = process.argv.indexOf('--before-ref')
const ref = i > 0 ? process.argv[i + 1] : 'origin/main'
const show = (path) => execFileSync('git', ['show', `${ref}:build/website/${path}`], { encoding: 'utf8', maxBuffer: 1 << 28 })
const books = JSON.parse(readFileSync('book/books.json', 'utf8'))
const state = (get) => ({
  pages: JSON.parse(get('book/book-pages.json')),
  text: Object.fromEntries(books.map((b) => [b.id, get(b.file)])),
})
const read = (p) => (existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : undefined)
// The course map must be there, be JSON and name only sections the Book has, or the refresh fails and names the file; it is never read as zero courses.
const mapProblems = checkMapFile(MAP_FILE)
const map = mapProblems.length ? undefined : read(MAP_FILE)
// A box of a diagram whose section moved or vanished fails the refresh and is named (R-DIAGRAM-002).
const diagramProblems = checkDiagramFile()
const courses = (map?.courses ?? []).flatMap((c) => (c.lessons ?? []).flatMap((l, n) => (l.sections ?? []).map((s) => ({ course: c.id, lesson: n + 1, book: s.book, heading: s.heading }))))
const afterState = state((p) => readFileSync(p, 'utf8'))
const differences = compareLimits(new Map([...pageTexts(afterState), ...Object.entries(noteTexts('book/notes'))]), limitRows(read('book/search-terms.json')?.catalog)).map(formatDifference)
const report = reportRefresh({
  differences,
  before: state(show),
  after: state((p) => readFileSync(p, 'utf8')),
  moves: read('book/book-moves.json') ?? {},
  courses,
  exportedNotes: existsSync('book/notes') ? readdirSync('book/notes') : [],
  placedNotes: (read('book/book-notes.json') ?? []).map((n) => n.file?.split('/').pop()),
})
console.log(formatReport(report))
// --pages <file>: the pages that were added or changed, and the pages the author marked as corrected in book/corrections.json
// (a list of '<book>/<slug>'), for the draft What's New entry (R-SITE-003).
const pagesOut = process.argv.indexOf('--pages')
if (pagesOut > 0) {
  const before = pageTexts(state(show)), now = pageTexts(afterState)
  const titles = Object.fromEntries(Object.entries(afterState.pages).flatMap(([b, l]) => l.map((p) => [`${b}/${p.slug}`, p.title])))
  const item = (k) => ({ title: titles[k] ?? k, href: `/read/${k}` })
  const marked = new Set(read('book/corrections.json') ?? [])
  const keys = [...now.keys()].filter((k) => before.get(k) !== now.get(k))
  writeFileSync(process.argv[pagesOut + 1], JSON.stringify({
    added: keys.filter((k) => !before.has(k)).map(item),
    changed: keys.filter((k) => before.has(k) && !marked.has(k)).map(item),
    corrected: keys.filter((k) => before.has(k) && marked.has(k)).map(item),
  }, null, 2))
}
if (mapProblems.length) console.error(`\nThe course map fails:\n  - ${mapProblems.join('\n  - ')}`)
if (diagramProblems.length) console.error(`\nThe diagram map fails:\n  - ${diagramProblems.join('\n  - ')}`)
process.exit(failed(report) || mapProblems.length || diagramProblems.length ? 1 : 0)
