// The course map's check, shared by tests/check-book-map.mjs and scripts/refresh-report.mjs (T-CONTENT-009a, R-CONTENT-016):
// a map that is missing, is not JSON or has no `courses` array fails and names the file; a section the Book lacks fails and names it.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { checkBookMap } from '../../site-logic/book-reading/bookMap.mjs'
import { makeDeep } from '../../site-logic/book-reading/deepHeading.mjs'
import { checkDiagramMap } from '../../site-logic/infographics/diagramMap.mjs'
import { DIAGRAMS } from '../../site-logic/infographics/diagrams.mjs'

export const MAP_FILE = 'book/book-map.json'
const read = (p) => JSON.parse(readFileSync(p, 'utf8'))

/** The Book's side of the check: the chapter index, the books and the notes' ids, read from the working tree. */
export function loadBookData() {
  return {
    index: read('book/chapter-index.json'),
    books: read('book/books.json'),
    pages: read('book/book-pages.json'),
    noteIds: existsSync('book/notes') ? readdirSync('book/notes').filter((f) => f.endsWith('.md')).map((f) => f.slice(0, -3)) : [],
  }
}

/** The problems of the map file, or one problem when it is missing or not JSON. */
export function checkMapFile(file = MAP_FILE, data = loadBookData()) {
  if (!existsSync(file)) return [`${file}: is missing`]
  let map
  try { map = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { return [`${file}: is not valid JSON (${e.message})`] }
  return checkBookMap(map, { index: data.index, bookIds: data.books.map((b) => b.id), noteIds: data.noteIds, file, deep: deepOf(data) })
}

/** The lookup of headings of level 5 or deeper, from the Book's Markdown (R-CONTENT-011, T-CONTENT-011e). */
export const deepOf = (data) => makeDeep({ books: data.books, pages: data.pages, readLines: (f) => readFileSync(f, 'utf8').replace(/\r/g, '').split('\n') })

export const DIAGRAM_MAP_FILE = 'book/diagram-map.json'

/** The interview rounds hold the author's word; a session reads them from the workspace's clone when it is beside this one. */
export function readInterview() {
  const dirs = [process.env.INTERVIEW_ROUNDS, '../../private-cloud-workspace/spec/author-input'].filter(Boolean)
  for (const d of dirs) {
    if (existsSync(d) && statSync(d).isDirectory()) return readdirSync(d).filter((f) => f.endsWith('.md')).map((f) => readFileSync(`${d}/${f}`, 'utf8')).join('\n')
    if (existsSync(d)) return readFileSync(d, 'utf8')
  }
  return null
}

/** The problems of the diagram map: a missing, invalid or empty file fails and names it (T-DIAGRAM-002a, T-DIAGRAM-004b). */
export function checkDiagramFile(file = DIAGRAM_MAP_FILE, data = loadBookData()) {
  if (!existsSync(file)) return [`${file}: is missing`]
  let map
  try { map = JSON.parse(readFileSync(file, 'utf8')) } catch (e) { return [`${file}: is not valid JSON (${e.message})`] }
  const needsInterview = (map?.diagrams ?? []).some((d) => d?.reviewed !== undefined)
  return checkDiagramMap(map, { index: data.index, bookIds: data.books.map((b) => b.id), deep: deepOf(data), diagrams: DIAGRAMS, interview: needsInterview ? readInterview() : null, file })
}
