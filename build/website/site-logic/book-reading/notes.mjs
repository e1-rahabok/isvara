// The technical notes as pages of the Book (R-CONTENT-025). Pure, so tests run on fixtures.
// book/book-notes.json lists each note: its id (the file name with hyphens for underscores), its file, and the sections of the Book it deepens.
// An entry of kind "download" (the spreadsheet) has no page: it is linked from the sections it names.
import { resolveSection } from './bookMap.mjs'

export const noteHref = (id) => `/read/notes/${id}`
export const idOfFile = (file) => file.split('/').pop().replace(/\.[^.]+$/, '').replace(/_/g, '-')
/** The id a course map or a lesson uses for a note (the file name) as a page id. */
export const noteIdOf = (mapId) => mapId.replace(/_/g, '-')

/**
 * Problems of the list, and the files of the folder that it does not name.
 * `files` are the file names in book/notes; `index` is book/chapter-index.json; `exists(file)` says whether a file is there.
 * Fails (a problem) when the list names a note whose file is missing, or a section the chapter index lacks or has twice.
 */
export function checkNotes({ list, files, index, exists = () => true }) {
  const problems = []
  const named = new Set()
  for (const n of list) {
    const base = n.file.split('/').pop()
    named.add(base)
    if (n.kind === 'note' && n.id !== idOfFile(n.file)) problems.push(`note "${n.id}": its id must be ${idOfFile(n.file)}, the file name with hyphens`)
    if (!exists(n.file)) problems.push(`note "${n.id}": the export has no file ${n.file}`)
    for (const s of n.deepens ?? []) {
      const r = resolveSection(index, s)
      if (r.error) problems.push(`note "${n.id}": ${r.error}`)
    }
  }
  const notPlaced = files.filter((f) => /\.(md|xlsx)$/i.test(f) && !named.has(f))
  return { problems, notPlaced }
}

/** Where each note shows in the Book: { '<book>/<page>': { '<anchor>': [{ id, title, kind, href }] } } for the sections the list names. */
export function notesBySection(list, index, titleOf) {
  const out = {}
  for (const n of list) {
    for (const s of n.deepens ?? []) {
      const r = resolveSection(index, s)
      if (!r.entry) continue
      const key = `${r.entry.book}/${r.entry.page}`
      ;((out[key] ??= {})[r.entry.anchor] ??= []).push({ id: n.id, kind: n.kind, title: n.title ?? titleOf(n.id), href: n.kind === 'download' ? n.href : noteHref(n.id) })
    }
  }
  return out
}

/** The sections a note deepens, as links: [{ href, title, caption }]. */
export function sectionsOfNote(note, index, books) {
  return (note.deepens ?? []).flatMap((s) => {
    const r = resolveSection(index, s)
    if (!r.entry) return []
    const e = r.entry
    return [{ href: e.href ?? `/read/${e.book}/${e.page}#${e.anchor}`, title: e.title, caption: books.find((b) => b.id === e.book)?.title ?? e.book }]
  })
}

/**
 * The sections of a technical note, for the search (R-CONTENT-013): one per heading, each with the address of that heading on the note's page.
 * `anchors` are the ids of the page's headings in document order (`headingIds` of the page's HTML), so a formula in a heading cannot make an address that is not on the page. Text in code fences is left in: a term found only there is still a term of the note. The source of a Mermaid diagram and a formula are left out: a drawing and a formula are not text to find.
 */
export const headingIds = (html) => [...html.matchAll(/<h[1-6][^>]*\sid="([^"]+)"/g)].map((m) => m[1])

export function noteSections(id, markdown, anchors, clean) {
  const out = []
  const lines = markdown.split('\n')
  let inFence = false
  let cur = null
  let n = 0
  let mermaid = false
  const note = { title: '' }
  for (const line of lines) {
    const fence = line.match(/^\s*(```|~~~)\s*(\w*)/)
    if (fence) {
      if (!inFence) mermaid = fence[2] === 'mermaid'
      inFence = !inFence
      if (!inFence) mermaid = false
    }
    const m = !inFence && line.match(/^(#{1,6})\s+(.+?)\s*$/)
    if (m) {
      const title = clean(m[2])
      cur = { id, title, anchor: anchors[n++] ?? '', body: [] }
      if (!note.title) note.title = title
      out.push(cur)
    } else if (cur && !mermaid && !(fence && !inFence)) cur.body.push(line)
  }
  return out.map((s) => ({ id, noteTitle: note.title, title: s.title, anchor: s.anchor, text: clean(s.body.join('\n').replace(/\$\$[\s\S]*?\$\$/g, ' ').replace(/\$[^$\n]+\$/g, ' ')) }))
}
