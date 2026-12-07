// The corpus of the search (R-CONTENT-013, R-SEARCH-005): the Book's sections, figures and technical notes read from the Markdown on disk,
// plus the export's search terms. Pure and free of the site's path aliases, so the server module search.ts and the unit tests build the same index.
// Each section knows where it sits (its Part, its number, its chapter) for the filters of R-SEARCH-004.
import fs from 'node:fs'
import path from 'node:path'
import { extractFigures, figureAnchor } from './searchIndex.mjs'
import { noteHtml } from './noteHtml.mjs'
import { headingIds, noteHref, noteSections } from './notes.mjs'
import { loadEntries } from './entries.mjs'

// Tags come out until none is left, so a tag built from the pieces of another does not survive.
function stripTags(text, by) {
  let out = text
  for (let prev = ''; prev !== out;) { prev = out; out = out.replace(/<[^>]+>/g, by) }
  return out
}

export function headingText(raw) {
  return stripTags(raw, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`~]/g, '')
    .replace(/\\(?=[^\w\s])/g, '') // mirror gen-chapter-index: drop Markdown escape backslashes
    .replace(/\s+/g, ' ')
    .trim()
}

// Strip Markdown/HTML down to readable prose for scoring and snippets. Backslashes are dropped too:
// in this content they are almost all Markdown escapes (\|) or hard-line-break markers (trailing \).
export function clean(md) {
  return stripTags(md, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Reads the Book's Markdown, the chapter index, the notes list and the search terms under `root` (the website folder). */
export function loadCorpus(root = process.cwd()) {
  const json = (file) => JSON.parse(fs.readFileSync(path.join(root, file), 'utf-8'))
  const read = (file) => fs.readFileSync(path.join(root, file), 'utf-8')
  const books = json('book/books.json')
  const chapters = json('book/chapter-index.json')
  const sections = []
  const figures = []
  for (const b of books) {
    const lines = read(b.file).split('\n')
    // Headings (line + cleaned title), detected exactly like scripts/gen-chapter-index.mjs so they
    // align 1:1 with the chapter-index entries (same order, same href and anchor). Levels are
    // NORMALISED against the book's shallowest heading level, exactly as the generator does: the
    // Executive Summary's chapters are h2s, so a raw `<= 3` cut here would keep 11 headings while
    // the index (normalised) offers 30, and every pair after the first would carry the wrong title and link.
    const raw = []
    let inFence = false
    for (let i = 0; i < lines.length; i++) {
      if (/^\s*(```|~~~)/.test(lines[i])) { inFence = !inFence; continue }
      if (inFence) continue
      const m = lines[i].match(/^(#{1,6})\s+(.+?)\s*$/)
      if (!m) continue
      const title = headingText(m[2])
      if (title) raw.push({ line: i, title, level: m[1].length })
    }
    const top = raw.length ? Math.min(...raw.map((h) => h.level)) : 1
    const heads = raw.filter((h) => h.level - top + 1 <= 3)
    // Pair each detected h1-h3 heading with its chapter-index entry. The index carries h1-h4, so filter to level <= 3 here or the two
    // lists desync at the first h4. The generator also leaves out h1 sections: a LEADING one (the Executive Summary's "Contents")
    // would misalign every pair, so skip detected headings until the one that matches the first indexed title.
    const entries = chapters.filter((c) => c.book === b.id && c.level <= 3)
    let off = 0
    if (entries.length) {
      const first = heads.findIndex((h) => h.title === entries[0].title)
      if (first > 0) off = first
    }
    const n = Math.min(heads.length - off, entries.length)
    // Where each entry sits: the nearest numbered heading before it, and the chapter (the first number of that) with its title.
    const chapterTitles = new Map()
    for (const e of entries) if (e.num && !e.num.includes('.')) chapterTitles.set(e.num, e.title)
    let carried = ''
    for (let i = 0; i < n; i++) {
      const e = entries[i]
      if (e.num) carried = e.num
      const chapterNum = carried.split('.')[0]
      const where = { part: b.id, partTitle: b.title, partAltitude: b.altitude ?? '', num: carried, chapterNum, chapterTitle: chapterTitles.get(chapterNum) ?? '' }
      const start = heads[off + i].line + 1
      const end = off + i + 1 < heads.length ? heads[off + i + 1].line : lines.length
      const slice = lines.slice(start, end)
      const text = clean(slice.join('\n'))
      for (const f of extractFigures(slice)) {
        figures.push({
          bookTitle: b.title,
          title: e.title,
          href: `${e.href.split('#')[0]}#${figureAnchor(f.src)}`,
          src: f.src,
          alt: f.alt,
          around: f.around,
          textLower: `${f.alt} ${f.around}`.toLowerCase(),
          ...where,
        })
      }
      sections.push({ bookTitle: b.title, title: e.title, href: e.href, text, textLower: text.toLowerCase(), titleLower: e.title.toLowerCase(), ...where })
    }
  }
  const notes = []
  const list = json('book/book-notes.json').filter((x) => x.kind === 'note')
  for (const entry of list) {
    const md = read(entry.file)
    for (const s of noteSections(entry.id, md, headingIds(noteHtml(md)), (t) => (t.includes('\n') ? clean(t) : headingText(t)).trim())) {
      const text = clean(s.text)
      notes.push({ bookTitle: s.noteTitle, noteTitle: s.noteTitle, title: s.title, href: `${noteHref(s.id)}#${s.anchor}`, text, textLower: text.toLowerCase(), titleLower: s.title.toLowerCase() })
    }
  }
  return { sections, notes, figures, entries: loadEntries(root), terms: json('book/search-terms.json') }
}
