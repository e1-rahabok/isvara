// Builds book/quote-weeks.json from requirements/quote-of-the-week.md and the Book's Markdown (R-SITE-012).
// For each of the 20 weeks it keeps: the quote, the struck mistake, the Book paragraphs around the quote,
// the first figure of the section, the section's address, and the linked Book pages with their own titles.
// No display text is written here: every sentence comes from the Book, and the struck line from the spec.
// Run: node scripts/gen-quotes.mjs            (writes the file)
//      node scripts/gen-quotes.mjs --check    (fails when the file is out of date)
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const OUT = 'book/quote-weeks.json'
const spec = readFileSync('../../requirements/quote-of-the-week.md', 'utf8')
const index = JSON.parse(readFileSync('book/chapter-index.json', 'utf8'))
const pages = JSON.parse(readFileSync('book/book-pages.json', 'utf8'))
const books = JSON.parse(readFileSync('book/books.json', 'utf8'))

const stripTags = (s) => {
  let out = ''
  let depth = 0
  for (const ch of s) {
    if (ch === '<') depth += 1
    else if (ch === '>' && depth > 0) depth -= 1
    else if (depth === 0) out += ch
  }
  return out
}
const norm = (s) => stripTags(s).replace(/[*_`\\]/g, '').replace(/\s+/g, ' ').trim()
const key = (s) => norm(s).toLowerCase().replace(/[“”"‘’']/g, '').replace(/[.:]+$/, '')
const BOOK_OF = { 'executive summary': 'exec-summary', 'part 1': 'part-1', 'part 2': 'part-2', 'part 3': 'part-3', 'part 4': 'part-4' }

const lines = Object.fromEntries(books.map((b) => [b.id, readFileSync(b.file, 'utf8').split('\n')]))

// Headings of a book in file order, with their line, matched to chapter-index entries of the same page and title.
function headingsOf(bookId) {
  const out = []
  let fence = false
  lines[bookId].forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) { fence = !fence; return }
    if (fence) return
    const m = /^(#{1,6})\s+(.+?)\s*$/.exec(l)
    if (m && norm(m[2])) out.push({ line: i, level: m[1].length, title: norm(m[2]).replace(/\\/g, '') })
  })
  return out
}

function sectionOf(bookId, line) {
  const page = (pages[bookId] ?? []).filter((p) => p.startLine <= line).pop()
  const heads = headingsOf(bookId)
  const upto = heads.filter((h) => h.line <= line)
  const before = upto[upto.length - 1]
  const next = heads.find((h) => h.line > line)
  // A heading deeper than the index (h5, h6) has no address of its own: the nearest ancestor in the index does.
  let entry
  for (let k = upto.length - 1; k >= 0 && !entry; k--) {
    entry = index.find((c) => c.book === bookId && c.page === page?.slug && key(c.title) === key(upto[k].title))
  }
  return { entry, start: before?.line ?? 0, end: next?.line ?? lines[bookId].length, page }
}

const isProse = (p) => p && !/^(<|\||#|!\[)/.test(p) && p.length > 20
function paragraphsAround(bookId, line, start, end) {
  const blocks = []
  let cur = null
  for (let i = start + 1; i < end; i++) {
    const l = lines[bookId][i]
    if (!l.trim()) { cur = null; continue }
    const item = /^\s*[-*]\s+/.test(l) // each list item is a paragraph of its own
    if (!cur || item) { cur = { from: i, text: [] }; blocks.push(cur) }
    cur.text.push(l.trim().replace(/^[-*]\s+/, ''))
    cur.to = i
  }
  const at = blocks.findIndex((b) => b.from <= line && line <= b.to)
  if (at < 0) return []
  const pick = [at - 1, at, at + 1].filter((i) => i >= 0 && i < blocks.length)
  return pick
    .map((i) => ({ i, p: blocks[i].text.join(' ') }))
    .filter(({ p }) => isProse(p))
    .map(({ p }) => norm(p.replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')))
}

function figureIn(bookId, line, start, end) {
  const find = (a, b) => {
    for (let i = a; i < b; i++) {
      const m = /<img\s[^>]*src="([^"]+)"[^>]*>/.exec(lines[bookId][i])
      if (m) return { src: m[1], alt: (/alt="([^"]*)"/.exec(m[0]) ?? [, ''])[1] }
    }
    return null
  }
  return find(line, end) ?? find(start, line)
}

const noteFiles = readdirSync('book/notes').filter((f) => f.endsWith('.md'))
function noteTitle(file) {
  const first = readFileSync(join('book/notes', file), 'utf8').split('\n').find((l) => /^#\s/.test(l))
  return first ? norm(first.replace(/^#\s+/, '')) : file
}

function resolveLink(raw) {
  const t = raw.trim().replace(/\.$/, '')
  const note = /^technical note:\s*(.+)$/i.exec(t)
  if (note) {
    const words = note[1].toLowerCase().split(/\s+/)
    const f = noteFiles.find((n) => words.every((w) => n.toLowerCase().replace(/_/g, ' ').includes(w)))
    return f ? { title: noteTitle(f), href: `/read/notes/${f.replace(/\.md$/, '').replace(/_/g, '-')}` } : null
  }
  const m = /^(Executive Summary|Part \d)(?:,\s*[^:]+)?:\s*(.+)$/.exec(t)
  if (!m) return null
  const bookId = BOOK_OF[m[1].toLowerCase()]
  const paren = /^(.*?)\s*\((.+)\)$/.exec(m[2])
  const wanted = paren ? [paren[2].split(',')[0], paren[1]] : [m[2]]
  for (const w of wanted) {
    const hit = index.find((c) => c.book === bookId && key(c.title) === key(w))
    if (hit) return { title: hit.title, href: hit.href }
  }
  // A heading may be longer than the spec's short name: take the first that starts with it.
  for (const w of wanted) {
    const hit = index.find((c) => c.book === bookId && key(c.title).startsWith(key(w)))
    if (hit) return { title: hit.title, href: hit.href }
  }
  return null
}

const table = [...spec.matchAll(/^\| (\d+) \| ([^|]+) \|/gm)].map((m) => ({ n: Number(m[1]), subject: m[2].trim() }))
const sections = spec.split(/^### Week (\d+): /m).slice(1)
const weeks = []
const problems = []
for (let i = 0; i < sections.length; i += 2) {
  const n = Number(sections[i])
  const body = sections[i + 1]
  const field = (name) => (new RegExp(`^- \\*\\*${name}:\\*\\* (.+)$`, 'm').exec(body) ?? [, ''])[1].trim()
  const quote = (/^- \*\*Quote:\*\* “(.+)”\s*$/m.exec(body) ?? [])[1]
  if (!quote) { problems.push(`Week ${n}: no quote`); continue }
  const q = norm(quote)
  const hits = Object.keys(lines).flatMap((id) => {
    const idx = lines[id].findIndex((l) => norm(l).includes(q))
    return idx >= 0 ? [{ id, line: idx }] : []
  })
  if (hits.length !== 1) { problems.push(`Week ${n}: quote found in ${hits.length} books`); continue }
  const { id: bookId, line } = hits[0]
  const sec = sectionOf(bookId, line)
  if (!sec.entry) { problems.push(`Week ${n}: no section address for the quote`); continue }
  const strikeRaw = field('Strike')
  const strike = /^“(.+)”$/.exec(strikeRaw)?.[1] ?? null
  const links = []
  for (const part of field('Linked Book pages').split(';')) {
    const r = resolveLink(part)
    if (r) { if (!links.some((l) => l.href === r.href)) links.push(r) }
    else problems.push(`Week ${n}: link not resolved: ${part.trim()}`)
  }
  weeks.push({
    n,
    subject: table.find((t) => t.n === n)?.subject ?? '',
    quote,
    strike,
    source: field('Source').replace(/\.$/, ''),
    book: bookId,
    bookTitle: books.find((b) => b.id === bookId).title,
    section: { title: sec.entry.title, href: sec.entry.href },
    paragraphs: paragraphsAround(bookId, line, sec.start, sec.end),
    figure: figureIn(bookId, line, sec.start, sec.end),
    links,
    topicFile: field('Topic file').replace(/\s*\(.*$/, ''),
    topic: field('Topic'),
  })
}
if (weeks.length !== 20) problems.push(`Expected 20 weeks, found ${weeks.length}`)
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }

const text = JSON.stringify(weeks, null, 1) + '\n'
if (process.argv.includes('--check')) {
  if (!existsSync(OUT) || readFileSync(OUT, 'utf8') !== text) {
    console.error(`${OUT} is out of date: run node scripts/gen-quotes.mjs`)
    process.exit(1)
  }
  console.log(`${OUT} is up to date (${weeks.length} weeks).`)
} else {
  writeFileSync(OUT, text)
  console.log(`${OUT}: ${weeks.length} weeks written.`)
}
