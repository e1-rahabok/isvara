// What a weekly refresh tells the author in its one pull request (R-CONTENT-016): the pages that changed, the addresses that
// moved (R-CONTENT-015), the notes not yet placed (R-CONTENT-025) and the courses whose sections vanished (R-CONTENT-009, -010).
// Pure: every input is passed in, so qa/test-refresh-report.mjs runs it on fixtures.

const sliceOf = (text, p) => text.split('\n').slice(p.startLine, p.endLine + 1).join('\n')
const keyOf = (book, slug) => `${book}/${slug}`

export function pageTexts(state) {
  const out = new Map()
  for (const [book, pages] of Object.entries(state.pages)) {
    for (const p of pages) out.set(keyOf(book, p.slug), sliceOf(state.text[book] ?? '', p))
  }
  return out
}

/** The text of a heading line without its inline HTML tags (a scan, not a pattern: nothing is left half-stripped). */
function dropTags(s) {
  let out = '', depth = 0
  for (const c of s) {
    if (c === '<') depth++
    else if (c === '>' && depth > 0) depth--
    else if (depth === 0) out += c
  }
  return out
}

/** Heading lines of a book's Markdown, as the reader shows them (the text after the hashes, without emphasis marks). */
export function headingsOf(text) {
  const out = new Set()
  let fenced = false
  for (const line of text.split('\n')) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue }
    if (fenced) continue
    const m = /^#{1,6}\s+(.+?)\s*$/.exec(line)
    if (m) out.add(dropTags(m[1].replace(/\\([|\\])/g, '$1')).replace(/[*_`~]/g, '').replace(/\s+/g, ' ').trim())
  }
  return out
}

/**
 * before, after: { pages: { <book>: [{ slug, startLine, endLine }] }, text: { <book>: markdown } }
 * moves: { '<book>/<slug>': '<book>/<slug>' }  (build/website/book/book-moves.json)
 * courses: [{ course, lesson, book, heading }]  one entry per section a course names
 * exportedNotes, placedNotes: note file names the export holds / build/website/book/book-notes.json names
 */
export function reportRefresh({ before, after, moves = {}, courses = [], exportedNotes = [], placedNotes = [], differences = [] }) {
  const was = pageTexts(before)
  const now = pageTexts(after)
  const changed = []
  for (const [key, text] of now) if (!was.has(key) || was.get(key) !== text) changed.push(key)
  const removed = [...was.keys()].filter((k) => !now.has(k))
  const unmoved = removed.filter((k) => !(k in moves) || !now.has(moves[k]))
  const headings = Object.fromEntries(Object.entries(after.text).map(([b, t]) => [b, headingsOf(t)]))
  const courseFailures = courses
    .filter((c) => !(headings[c.book] && headings[c.book].has(c.heading)))
    .map((c) => `${c.course}, lesson ${c.lesson}: ${c.book} has no heading "${c.heading}"`)
  const placed = new Set(placedNotes)
  const notPlaced = exportedNotes.filter((n) => n.endsWith('.md') && !placed.has(n))
  return { changed, moved: removed.filter((k) => k in moves && now.has(moves[k])), unmoved, courseFailures, notPlaced, differences }
}

export function formatReport(r) {
  const list = (title, items) => `${title}: ${items.length ? '\n  - ' + items.join('\n  - ') : 'none'}`
  return [
    list('Pages that changed', r.changed),
    list('Addresses that moved', r.moved.map((k) => k)),
    list('Pages that vanished with no entry in book-moves.json (R-CONTENT-015)', r.unmoved),
    list('Notes not yet placed (R-CONTENT-025)', r.notPlaced),
    list('Course sections whose heading is gone', r.courseFailures),
    list('Limits that differ from Agent E2\'s catalog (R-CONTENT-004; the pages are not changed, the author decides)', r.differences ?? []),
  ].join('\n')
}

export const failed = (r) => r.unmoved.length > 0 || r.courseFailures.length > 0
