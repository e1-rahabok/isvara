// The words of the Book's search (R-CONTENT-013): pure functions over plain data, so a unit test can run them on fixtures.
// searchEngine.mjs holds the query language and the scan; corpus.mjs reads the Book's Markdown and the export's search terms (book/search-terms.json).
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
export const STOP = new Set(['a', 'an', 'and', 'are', 'am', 'as', 'at', 'be', 'by', 'can', 'do', 'does', 'for', 'from', 'how', 'i', 'if', 'in', 'is', 'it', 'its', 'me', 'my', 'of', 'on', 'or', 'our', 'so', 'than', 'that', 'the', 'then', 'there', 'this', 'to', 'we', 'what', 'when', 'where', 'which', 'why', 'with', 'you', 'your'])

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

export function countOf(hay, t, cap = 12) {
  let c = 0
  for (const v of variants(t)) {
    let idx = hay.indexOf(v)
    let n = 0
    while (idx !== -1 && n < cap) { n++; idx = hay.indexOf(v, idx + v.length) }
    c = Math.max(c, n)
  }
  return Math.min(c, cap)
}

export const hasAny = (hay, t) => variants(t).some((v) => hay.includes(v))

// How rare each word is in the Book's sections: a word in every other section ("vm") counts for little, a word in a few ("steal") counts for much.
const frequency = new WeakMap()
export function weightOf(index, t) {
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
