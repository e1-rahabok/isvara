// T-CONTENT-002d (R-CONTENT-002): every page of the Book comes from a Word book converted to Markdown
// (an entry of book/books.json) or from a note (an entry of book/book-notes.json). book/book-pages.json
// is keyed by book id and holds no file per page, so a page's file is the `file` of its key's entry in
// one of the two lists. Fails and names the key or the file when
//   - a key of the manifest is in neither list,
//   - a listed file does not exist,
//   - a listed file lies outside book/books/ and the notes' folder (book/notes/).
// A missing book-notes.json counts as no notes. The fixture run below always runs first: a key `stray`
// in neither list fails and is named; a key of a listed book passes; a key of a listed note passes once
// the note is in book-notes.json; a listed book whose file is absent fails and names the file.
// Run: node ../../qa/check-page-sources.mjs
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

export const BOOK_DIR = 'book/books/'
export const NOTES_DIR = 'book/notes/'

/** Problems found in a manifest against the two lists; `exists(file)` says whether a file is there. */
export function checkPageSources({ pages, books, notes = [], exists }) {
  const problems = []
  const listed = new Map()
  for (const b of books) listed.set(b.id, { file: b.file, dir: BOOK_DIR, kind: 'book' })
  for (const n of notes) listed.set(n.id, { file: n.file, dir: NOTES_DIR, kind: 'note' })
  for (const key of Object.keys(pages)) {
    if (!listed.has(key)) problems.push(`page key "${key}" is in neither book/books.json nor book/book-notes.json`)
  }
  for (const [id, { file, dir, kind }] of listed) {
    const norm = path.posix.normalize(file)
    if (!norm.startsWith(dir)) problems.push(`${kind} "${id}": file ${file} lies outside ${dir}`)
    else if (!exists(file)) problems.push(`${kind} "${id}": file ${file} does not exist`)
  }
  return problems
}

function selfTest() {
  const fails = []
  const expect = (name, got, want) => {
    const ok = want === null ? got.length === 0 : got.some((p) => p.includes(want))
    if (!ok) fails.push(`fixture "${name}": expected ${want === null ? 'no problem' : `a problem naming ${want}`}, got ${JSON.stringify(got)}`)
  }
  const here = () => true
  const books = [{ id: 'part-1', file: 'book/books/part-1.md' }]
  expect('a key of a listed book', checkPageSources({ pages: { 'part-1': [] }, books, exists: here }), null)
  expect('a key in neither list', checkPageSources({ pages: { 'part-1': [], stray: [] }, books, exists: here }), 'stray')
  const notes = [{ id: 'numa', file: 'book/notes/numa.md' }]
  expect('a note not yet listed', checkPageSources({ pages: { numa: [] }, books, exists: here }), 'numa')
  expect('a note once listed', checkPageSources({ pages: { numa: [] }, books, notes, exists: here }), null)
  expect('a listed book whose file is absent', checkPageSources({ pages: { 'part-1': [] }, books, exists: () => false }), 'book/books/part-1.md')
  expect('a listed file outside the folders', checkPageSources({ pages: { x: [] }, books: [{ id: 'x', file: 'README.md' }], exists: here }), 'README.md')
  return fails
}

const fails = selfTest()
if (fails.length) {
  console.error('FIXTURE RUN FAILED\n' + fails.join('\n'))
  process.exit(1)
}
console.log('fixture run: 6 fixtures behave (stray key, listed book, note before and after listing, absent file, file outside the folders)')

const read = (f) => JSON.parse(readFileSync(f, 'utf8'))
const pages = read('book/book-pages.json')
const books = read('book/books.json')
const notes = existsSync('book/book-notes.json') ? read('book/book-notes.json') : []
const problems = checkPageSources({ pages, books, notes, exists: (f) => existsSync(f) })
if (problems.length) {
  console.error(problems.map((p) => `FAIL ${p}`).join('\n'))
  process.exit(1)
}
console.log(`page sources: ${Object.keys(pages).length} keys in the page manifest, each from a listed Word book or note (${books.length} books, ${notes.length} notes)`)
