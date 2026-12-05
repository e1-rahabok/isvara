// The search of the Book (R-CONTENT-013): pure functions over plain data, so a unit test can run them on fixtures.
// The server module search.ts reads the Book's Markdown and the export's search terms (book/search-terms.json) and calls these.
// Nothing here is written by a model: a result is the author's text, a figure of the Book, or a row of Agent E2's export.

// Word's automatic alt text ends in boilerplate that says nothing about the figure.
const BOILERPLATE = /\s*(AI-generated content may be incorrect\.?|Description automatically generated( with (low|medium|high) confidence)?\.?)\s*/gi

export function cleanAlt(alt) {
  return (alt ?? '').replace(BOILERPLATE, ' ').replace(/\s+/g, ' ').trim()
}

const plain = (s) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** The key of a figure: its file name without the extension. `/book-media/part-3/image3.png` is `image3`. */
export function figureKey(src) {
  return (src.split('/').pop() ?? '').replace(/\.[a-z0-9]+$/i, '')
}

/** The anchor of a figure on its page. The reader puts the same id on the image. */
export const figureAnchor = (src) => `fig-${figureKey(src)}`

/**
 * The figures of one section's Markdown lines. A figure is found by its alt text and the words around it:
 * the paragraph before it and the paragraph after it, each cut to 240 characters.
 */
export function extractFigures(lines) {
  const out = []
  for (let i = 0; i < lines.length; i++) {
    for (const m of lines[i].matchAll(/<img\b[^>]*>/g)) {
      const tag = m[0]
      const src = tag.match(/\bsrc="([^"]+)"/)?.[1]
      if (!src) continue
      const alt = cleanAlt(tag.match(/\balt="([^"]*)"/)?.[1])
      // The text on the same line, then the nearest line of text above and below.
      const same = plain(lines[i].replace(tag, ' '))
      const near = (from, step) => {
        for (let j = from; j >= 0 && j < lines.length && Math.abs(j - i) <= 6; j += step) {
          const t = plain(lines[j].replace(/<img\b[^>]*>/g, ' '))
          if (t && !/^#+\s/.test(lines[j])) return t.slice(0, 240)
        }
        return ''
      }
      const before = same || near(i - 1, -1)
      const after = near(i + 1, 1)
      out.push({ src, key: figureKey(src), alt, around: [before, after].filter(Boolean).join(' ') })
    }
  }
  return out
}

/** Three examples for the help line of the regular-expression switch (Q-WS-131). */
export const REGEX_EXAMPLES = ['co-?stop', 'ballo+n', '\\b(drs|vmotion)\\b']

const MAX_REGEX = 80

/**
 * A regular expression typed by a reader runs on the server, so a pattern that could run for ever is refused:
 * longer than 80 characters, a back-reference, or a group that repeats something already repeating, such as `(a+)+`.
 * Returns the regular expression, or null.
 */
export function safeRegex(source) {
  if (!source || source.length > MAX_REGEX) return null
  if (/\\[1-9]/.test(source)) return null
  if (/\([^)]*[*+}][^)]*\)[*+{]/.test(source)) return null
  try {
    return new RegExp(source, 'i')
  } catch {
    return null
  }
}

// Little words that say nothing about the subject ("my vm is slow" is about "vm" and "slow"). A query made only of them keeps them.
const STOP = new Set(['a', 'an', 'and', 'are', 'am', 'as', 'at', 'be', 'by', 'can', 'do', 'does', 'for', 'from', 'how', 'i', 'if', 'in', 'is', 'it', 'its', 'me', 'my', 'of', 'on', 'or', 'our', 'so', 'than', 'that', 'the', 'then', 'there', 'this', 'to', 'we', 'what', 'when', 'where', 'which', 'why', 'with', 'you', 'your'])

const words = (q) => {
  const all = [...new Set(q.toLowerCase().split(/\s+/).filter((t) => t.length >= 2))]
  const kept = all.filter((t) => !STOP.has(t))
  return kept.length ? kept : all
}

/**
 * The spellings of one query word that count as the same word in the Book: the word itself, without a plural or an ending
 * ("ballooning" finds "balloon", "latencies" finds "latency"), and in the other English ("neighbour" finds "neighbor", "utilisation" finds "utilization").
 */
export function variants(t) {
  const out = new Set([t])
  const american = t.replace(/our(s|ed|ing)?$/, 'or$1').replace(/is(e|es|ed|ing|ation|ations)$/, 'iz$1').replace(/yse(s|d)?$/, 'yze$1')
  const british = t.replace(/or(s)?$/, 'our$1').replace(/iz(e|es|ed|ing|ation|ations)$/, 'is$1')
  for (const w of [t, american, british]) {
    out.add(w)
    if (w.length >= 5) {
      const stem = w.replace(/(ies)$/, 'y').replace(/(ing|ed|es|s)$/, '')
      if (stem.length >= 4) out.add(stem)
      if (/ies$/.test(w)) out.add(w.replace(/ies$/, 'y'))
    }
  }
  return [...out]
}

function countOf(hay, t, cap = 12) {
  let c = 0
  for (const v of variants(t)) {
    let idx = hay.indexOf(v)
    let n = 0
    while (idx !== -1 && n < cap) { n++; idx = hay.indexOf(v, idx + v.length) }
    c = Math.max(c, n)
  }
  return Math.min(c, cap)
}

const hasAny = (hay, t) => variants(t).some((v) => hay.includes(v))

// How rare each word is in the Book's sections: a word in every other section ("vm") counts for little, a word in a few ("steal") counts for much.
const frequency = new WeakMap()
function weightOf(index, t) {
  const sections = index.sections ?? []
  if (!sections.length) return 1
  let cache = frequency.get(sections)
  if (!cache) frequency.set(sections, (cache = new Map()))
  let w = cache.get(t)
  if (w === undefined) {
    let df = 0
    for (const s of sections) if (hasAny(s.textLower, t)) df++
    w = Math.max(0.15, Math.log(1 + sections.length / (df + 1)) / Math.log(1 + sections.length / 20))
    cache.set(t, w)
  }
  return w
}

/**
 * Scores one item (title and text, both lowercased) for the words of a query. Zero means no match.
 * `weights` maps a word to how much it counts; a word without a weight counts 1.
 */
export function score(titleLower, textLower, terms, q, weights = null) {
  let s = 0
  let matched = 0
  for (const t of terms) {
    const w = weights?.get(t) ?? 1
    if (hasAny(titleLower, t)) s += 8 * w
    const c = countOf(textLower, t)
    if (c > 0) matched++
    s += c * w
  }
  s += matched * 4
  if (terms.length > 1 && q) {
    if (matched === terms.length) s += 10
    if (titleLower.includes(q)) s += 20
    s += countOf(textLower, q) * 6
  }
  return s
}

/** The words a reader uses, mapped to Agent E2's terms: the rows of the export's `user-terms` whose pattern matches the query. */
export function mappedRows(userTerms, query) {
  const rows = []
  for (const row of userTerms) {
    for (const p of row.match ?? []) {
      let re
      try { re = new RegExp(p, 'i') } catch { continue }
      if (re.test(query)) { rows.push(row); break }
    }
  }
  return rows
}

export function snippetFor(text, lower, terms, phrase = '', regex = null) {
  let pos = -1
  let len = 0
  if (regex) {
    const m = regex.exec(text)
    if (m) { pos = m.index; len = m[0].length }
  } else {
    pos = phrase ? lower.indexOf(phrase) : -1
    if (pos === -1) for (const t of terms) {
      const i = lower.indexOf(t)
      if (i !== -1 && (pos === -1 || i < pos)) pos = i
    }
  }
  void len
  if (pos === -1) return text.slice(0, 180).trim()
  const start = Math.max(0, pos - 70)
  const body = text.slice(start, start + 210).trim()
  return (start > 0 ? '… ' : '') + body + (start + 210 < text.length ? ' …' : '')
}

/**
 * Searches the prepared index.
 *   index.sections  [{ bookTitle, title, href, text, textLower, titleLower }]
 *   index.notes     [{ noteTitle, title (heading), href (the note page and a heading), text, textLower, titleLower }], optional
 *   index.figures   [{ bookTitle, title (section), href (page#fig-key), src, alt, around, textLower }]
 *   index.terms     { glossary, misreadings, metricNames, userTerms } as in book/search-terms.json
 * Options: { regex: boolean, limit: number, test(re, text) }. `test` runs a reader's regular expression; the server passes one that stops it after a time limit. Returns results in this order: sections, glossary, figures, misreadings, metric names.
 */
export function searchIndex(index, query, opts = {}) {
  const { regex = false, test } = opts
  // A time-limited test that can take all texts at once (timedRegex.mjs) does: a first pass records every text the scan would test,
  // one run tests them all, and the second pass looks the answers up.
  if (regex && typeof test?.matchAll === 'function') {
    const re = safeRegex((query ?? '').trim())
    if (re) {
      const seen = new Set()
      scan(index, query, { ...opts, test: (_r, s) => { seen.add(s); return false } })
      const texts = [...seen]
      const answers = test.matchAll(re, texts)
      const known = new Map(texts.map((t, i) => [t, answers[i]]))
      return scan(index, query, { ...opts, test: (r, s) => known.get(s) ?? test(r, s) })
    }
  }
  return scan(index, query, opts)
}

function scan(index, query, { regex = false, limit = 12, test = (r, s) => r.test(s) } = {}) {
  const q = (query ?? '').trim().toLowerCase()
  if (q.length < 2) return []
  const re = regex ? safeRegex(query.trim()) : null
  if (regex && !re) return []

  const mapped = re ? [] : mappedRows(index.terms.userTerms, q)
  const mappedWords = words(mapped.map((r) => r.means).join(' '))
  const terms = re ? [] : words(q)
  if (!re && !terms.length) return []
  // The reader's own words weigh most; the words an export row maps them to widen the search, at a lower weight, and count even when the reader's own words match.
  const own = new Map(terms.map((t) => [t, weightOf(index, t)]))
  const extra = mappedWords.filter((t) => !own.has(t))
  const weights = new Map(own)
  for (const t of extra) weights.set(t, weightOf(index, t) * 0.6)

  const hit = (title, text, lower, titleLower) => {
    if (re) return test(re, title) || test(re, text) ? 10 : 0
    const base = score(titleLower, lower, terms, q, weights)
    if (!mapped.length) return base
    return base + score(titleLower, lower, extra, '', weights) * 0.8
  }

  const results = []

  const secs = []
  for (const s of index.sections) {
    const sc = hit(s.title, s.text, s.textLower, s.titleLower)
    if (sc > 0) secs.push({ s, sc })
  }
  secs.sort((a, b) => b.sc - a.sc)
  for (const { s } of secs.slice(0, limit)) {
    results.push({
      kind: 'section',
      bookTitle: s.bookTitle,
      title: s.title,
      href: s.href,
      snippet: snippetFor(s.text, s.textLower, terms, terms.length > 1 ? q : '', re),
    })
  }

  // The technical notes (R-CONTENT-013, R-CONTENT-025): a note's section ranks after the Book's own, and opens the note at its heading.
  const noteHits = []
  for (const n of index.notes ?? []) {
    const sc = hit(n.title, n.text, n.textLower, n.titleLower)
    if (sc > 0) noteHits.push({ n, sc })
  }
  noteHits.sort((a, b) => b.sc - a.sc)
  for (const { n } of noteHits.slice(0, 4)) {
    results.push({
      kind: 'note',
      bookTitle: `Technical note: ${n.noteTitle}`,
      title: n.title,
      href: n.href,
      snippet: snippetFor(n.text, n.textLower, terms, terms.length > 1 ? q : '', re),
    })
  }

  // The best section for a term, so a glossary entry, a misreading or a metric opens the Book where it is explained.
  const bestSection = (title) => {
    const t = title.toLowerCase()
    let best = null
    let bs = 0
    for (const s of index.sections) {
      const sc = s.titleLower.includes(t) ? 1000 : countOf(s.textLower, t, 30)
      if (sc > bs) { bs = sc; best = s }
    }
    return best
  }

  const glossary = []
  for (const g of index.terms.glossary) {
    const names = [g.term, ...(g.also ?? [])]
    const hay = `${names.join(' ')} ${g.meaning}`
    const lower = hay.toLowerCase()
    let sc = 0
    if (re) sc = names.some((n) => test(re, n)) || test(re, g.meaning) ? 10 : 0
    else {
      sc = score(g.term.toLowerCase(), lower, terms, q, weights)
      if (names.some((n) => n.toLowerCase() === q)) sc += 40
      // A word people use that the export maps to this term.
      if (mappedWords.length && mapped.some((r) => r.means.toLowerCase().split(/\s+/).includes(g.term.toLowerCase()) || r.means.toLowerCase().includes(g.term.toLowerCase()))) sc += 15
    }
    if (sc > 0) glossary.push({ g, sc })
  }
  glossary.sort((a, b) => b.sc - a.sc)
  for (const { g } of glossary.slice(0, 3)) {
    const sec = bestSection(g.term)
    if (!sec) continue
    results.push({ kind: 'glossary', bookTitle: sec.bookTitle, title: g.term, href: sec.href, snippet: g.meaning })
  }

  const figs = []
  for (const f of index.figures) {
    const sc = re ? (test(re, f.alt) || test(re, f.around) ? 10 : 0) : score('', f.textLower, terms, q, weights)
    if (sc > 0) figs.push({ f, sc })
  }
  figs.sort((a, b) => b.sc - a.sc)
  for (const { f } of figs.slice(0, 3)) {
    results.push({
      kind: 'figure',
      bookTitle: f.bookTitle,
      title: f.title,
      href: f.href,
      snippet: f.alt || f.around.slice(0, 160),
      image: f.src,
    })
  }

  const listed = (rows, kind, text) => {
    const found = []
    for (const r of rows) {
      const lower = `${r.title} ${text(r)}`.toLowerCase()
      const sc = re ? (test(re, r.title) || test(re, text(r)) ? 10 : 0) : score(r.title.toLowerCase(), lower, terms, q, weights)
      if (sc > 0) found.push({ r, sc })
    }
    found.sort((a, b) => b.sc - a.sc)
    for (const { r } of found.slice(0, 2)) {
      const sec = bestSection(r.title)
      if (!sec) continue
      results.push({ kind, bookTitle: sec.bookTitle, title: r.title, href: sec.href, snippet: text(r) || r.title })
    }
  }
  listed(index.terms.misreadings, 'misreading', (r) => r.text ?? '')
  listed(index.terms.metricNames, 'metric', () => '')

  return results
}
