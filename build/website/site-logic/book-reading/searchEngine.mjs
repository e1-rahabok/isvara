// The query language and the scan of the site search (R-SEARCH-001 to R-SEARCH-004, R-SEARCH-006, R-SEARCH-008, R-CONTENT-013).
// Pure functions over plain data, so a unit test runs them on fixtures and on the real index (corpus.mjs). Nothing here calls a model.
import targets from './glossaryTargets.json' with { type: 'json' }
import { countOf, mappedRows, safeRegex, score, STOP, variants, weightOf } from './searchIndex.mjs'

export const MAX_QUERY = 200
export const MAX_ITEMS = 8
export const FILTER_NAMES = ['chapter', 'part', 'type']
export const TYPE_VALUES = ['section', 'note', 'figure', 'term', 'myth', 'metric', 'tool', 'tutorial', 'app']
const TYPE_OF = { section: 'section', note: 'note', figure: 'figure', glossary: 'term', misreading: 'myth', metric: 'metric', tool: 'tool', tutorial: 'tutorial', app: 'app' }
const CAPS = { section: 12, note: 4, glossary: 3, figure: 3, misreading: 2, metric: 2, tool: 20, tutorial: 20, app: 20 }
const FILTER_CAP = 20

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// ---- the query ----

/**
 * Reads a query written with the language of R-SEARCH-001: words, "phrases", OR, -exclusions, stars and name:value filters.
 * Returns { cut, dropped, starsLeftOut, items }; an item is { kind: word|star|phrase|filter, neg, or, src, ... }.
 */
export function parseQuery(raw) {
  const text = String(raw ?? '')
  const cut = text.length > MAX_QUERY
  const s = text.slice(0, MAX_QUERY)
  const out = { cut, dropped: 0, starsLeftOut: [], items: [] }
  let orNext = false
  const push = (item) => {
    if (out.items.length >= MAX_ITEMS) { out.dropped++; orNext = false; return }
    out.items.push({ ...item, or: orNext })
    orNext = false
  }
  let i = 0
  while (i < s.length) {
    if (/\s/.test(s[i])) { i++; continue }
    let neg = false
    if (s[i] === '-' && i + 1 < s.length && !/\s/.test(s[i + 1])) { neg = true; i++ }
    const sign = neg ? '-' : ''
    if (s[i] === '"') {
      // A phrase; an unclosed quote makes a phrase of the rest of the query.
      let j = s.indexOf('"', i + 1)
      const closed = j !== -1
      if (!closed) j = s.length
      const body = s.slice(i + 1, j)
      i = j + 1
      const words = body.toLowerCase().split(/[^a-z0-9*]+/).filter(Boolean)
      if (words.length) push({ kind: 'phrase', neg, words, src: `${sign}"${body}"` })
      continue
    }
    const quoted = /^([a-z]{2,20}):"([^"]*)("|$)/i.exec(s.slice(i))
    if (quoted) {
      i += quoted[0].length
      if (quoted[2].trim()) push({ kind: 'filter', neg, name: quoted[1].toLowerCase(), value: quoted[2].trim().toLowerCase(), src: `${sign}${quoted[1]}:"${quoted[2]}"` })
      continue
    }
    let j = i
    while (j < s.length && !/\s/.test(s[j])) j++
    const token = s.slice(i, j).replace(/"/g, '')
    i = j
    if (token === 'OR' && !neg) { orNext = true; continue }
    const f = /^([a-z]{2,20}):(.+)$/i.exec(token)
    if (f) { push({ kind: 'filter', neg, name: f[1].toLowerCase(), value: f[2].toLowerCase(), src: `${sign}${token}` }); continue }
    const word = token.toLowerCase().replace(/^[^a-z0-9*]+|[^a-z0-9*]+$/g, '').replace(/\*+/g, '*')
    if (!word) continue
    if (word.includes('*')) {
      const letters = word.replace(/\*/g, '')
      if (letters.length < 2 || (word.match(/\*/g) ?? []).length > 4) { out.starsLeftOut.push(token); continue }
      push({ kind: 'star', neg, text: word, src: `${sign}${token}` })
    } else if (word.length >= 2) {
      push({ kind: 'word', neg, text: word, src: `${sign}${token}` })
    }
  }
  return out
}

const sepRe = '(?:\\s+|\\s*[^\\w\\s]\\s*)'
const starPart = (w) => w.split('*').map(esc).join(`${'[a-z0-9-]'}*`)
const wordPart = (w) => (w.includes('*') ? starPart(w) : `(?:${[...variants(w)].sort((a, b) => b.length - a.length).map(esc).join('|')})`)

function compileItem(it) {
  if (it.kind === 'word') {
    const vs = variants(it.text)
    return { kind: 'word', text: it.text, vs, src: it.src, mark: new RegExp([...vs].sort((a, b) => b.length - a.length).map(esc).join('|'), 'gi') }
  }
  if (it.kind === 'star') {
    const body = `(?<!${'[a-z0-9-]'})${starPart(it.text)}(?!${'[a-z0-9-]'})`
    return { kind: 'star', text: it.text, src: it.src, re: new RegExp(body, 'i'), mark: new RegExp(body, 'gi') }
  }
  if (it.kind === 'phrase') {
    const lastStar = it.words[it.words.length - 1].includes('*') ? `(?!${'[a-z0-9-]'})` : ''
    const body = `(?<![a-z0-9])${it.words.map(wordPart).join(sepRe)}${lastStar}`
    return { kind: 'phrase', text: it.words.join(' '), src: it.src, re: new RegExp(body, 'i'), mark: new RegExp(body, 'gi') }
  }
  return null
}

// ---- what the index knows: the words, and the best section of a term ----

const prepared = new WeakMap()
function prep(index) {
  const key = index.sections ?? index
  let p = prepared.get(key)
  if (!p) prepared.set(key, (p = { vocab: null, known: new Map(), best: new Map(), parts: null }))
  return p
}

function vocabulary(index) {
  const p = prep(index)
  if (p.vocab) return p.vocab
  const vocab = new Map()
  const add = (lower) => {
    for (const w of lower.match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) ?? []) {
      if (w.length < 3) continue
      vocab.set(w, (vocab.get(w) ?? 0) + 1)
      if (w.includes('-')) for (const part of w.split('-')) if (part.length >= 3) vocab.set(part, (vocab.get(part) ?? 0) + 1)
    }
  }
  for (const s of index.sections ?? []) add(s.textLower)
  for (const s of index.notes ?? []) add(s.textLower)
  for (const s of index.figures ?? []) add(s.textLower)
  for (const e of index.entries ?? []) add(e.textLower)
  for (const g of index.terms?.glossary ?? []) add(`${g.term} ${(g.also ?? []).join(' ')} ${g.meaning}`.toLowerCase())
  for (const r of index.terms?.misreadings ?? []) add(`${r.title} ${r.text ?? ''}`.toLowerCase())
  for (const r of index.terms?.metricNames ?? []) add(r.title.toLowerCase())
  p.vocab = vocab
  return vocab
}

/** Whether a word, or one of its spellings of R-CONTENT-013, is inside a word of the index. */
function isKnown(index, word) {
  const p = prep(index)
  let k = p.known.get(word)
  if (k === undefined) {
    const vs = variants(word)
    k = false
    for (const w of vocabulary(index).keys()) if (vs.some((v) => w.includes(v))) { k = true; break }
    p.known.set(word, k)
  }
  return k
}

/** Edit distance with swaps of two neighbours, or max + 1 when it is more than `max`. */
export function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1
  const prev2 = new Array(b.length + 1).fill(0)
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const cur = [i]
    let best = i
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let v = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 1)
      cur[j] = v
      if (v < best) best = v
    }
    if (best > max) return max + 1
    for (let j = 0; j <= b.length; j++) prev2[j] = prev[j]
    prev = cur
  }
  return prev[b.length]
}

/** The words of the index one edit away (two for a word of nine letters or more), the commonest first, at most `n`. */
export function nearestWords(index, word, n = 5, firstLetter = true) {
  const max = word.length >= 9 ? 2 : 1
  const found = []
  for (const [w, c] of vocabulary(index)) {
    if (w === word || (firstLetter && w[0] !== word[0]) || Math.abs(w.length - word.length) > max) continue
    if (editDistance(word, w, max) <= max) found.push([w, c])
  }
  found.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
  return found.slice(0, n).map((x) => x[0])
}

/** The names a glossary term is looked up by: the whole name, then its base name (before a bracket) and each part of "A, B". */
function termNames(title) {
  const base = title.replace(/\s*\([^)]*\)\s*$/, '').trim()
  const names = [title, base, ...base.split(/\s*,\s*/)].map((n) => n.trim()).filter((n) => n.length >= 2)
  return [...new Set(names.map((n) => n.toLowerCase()))]
}

const WORD = /[a-z0-9]/
/** How many times `name` stands in `hay` as whole words ("active" is not in "proactive"), up to `cap`. */
function wholeWords(hay, name, cap = 30) {
  let n = 0
  let at = hay.indexOf(name)
  while (at !== -1 && n < cap) {
    const before = at === 0 ? '' : hay[at - 1]
    const after = hay[at + name.length] ?? ''
    if (!WORD.test(before) && !WORD.test(after)) n++
    at = hay.indexOf(name, at + 1)
  }
  return n
}

const STUB = 300 // a section shorter than this is a stub: it explains nothing

/**
 * The section that explains a glossary term. A reviewed target (glossaryTargets.json) wins. Otherwise the rule: the section that
 * names the term in its title as whole words, else the one that uses it most as whole words, never a stub. A qualified name such as
 * "Contention (VCF Operations)" is looked up by the whole name first, then by its base name; a name no section holds whole is looked up
 * by its words, in the section that holds all of them most often.
 */
export function bestSectionOf(index, title) {
  const p = prep(index)
  const key = title.toLowerCase()
  if (p.best.has(key)) return p.best.get(key)
  const sections = (index.sections ?? []).filter((s) => s.text.length >= STUB)
  const pick = (score) => {
    let best = null
    let bs = 0
    for (const s of sections) { const sc = score(s); if (sc > bs) { bs = sc; best = s } }
    return best
  }
  let best = null
  const reviewed = Object.hasOwn(targets, title) ? targets[title] : undefined
  if (typeof reviewed === 'string') best = (index.sections ?? []).find((s) => s.href === reviewed) ?? null
  if (!best && reviewed !== null) {
    for (const name of termNames(title)) {
      best = pick((s) => (wholeWords(s.titleLower, name, 1) ? 1000 : wholeWords(s.textLower, name)))
      if (best) break
    }
  }
  if (!best && reviewed !== null) {
    const words = [...new Set(key.replace(/\([^)]*\)/g, ' ').split(/[^a-z0-9%-]+/).filter((w) => w.length >= 2))]
    if (words.length > 1) {
      best = pick((s) => {
        let total = 0
        for (const w of words) {
          const c = wholeWords(s.textLower, w) + (wholeWords(s.titleLower, w, 1) ? 20 : 0)
          if (!c) return 0
          total += c
        }
        return total
      })
    }
  }
  p.best.set(key, best)
  return best
}

// ---- filters ----

const partMatches = (loc, v) => {
  if (!loc?.part) return false
  const id = loc.part.toLowerCase()
  const title = (loc.partTitle ?? '').toLowerCase()
  const altitude = (loc.partAltitude ?? '').toLowerCase()
  const num = v.replace(/^part\s*/, '')
  return v === id || id === `part-${num}` || v === title || title === `part ${num}` || (altitude && v === altitude) || (v.length >= 4 && (title.includes(v) || altitude.includes(v)))
}

const chapterMatches = (loc, v) => {
  if (!loc?.part) return false
  if (/^\d+(\.\d+)*$/.test(v)) return loc.num === v || (loc.num ?? '').startsWith(`${v}.`)
  return (loc.chapterTitle ?? '').toLowerCase().includes(v)
}

function resolveFilter(index, a) {
  if (!FILTER_NAMES.includes(a.name)) return { problem: 'name', names: FILTER_NAMES }
  if (a.name === 'type') return TYPE_VALUES.includes(a.value) ? null : { problem: 'value', names: TYPE_VALUES }
  const sections = index.sections ?? []
  const ok = a.name === 'part' ? sections.some((s) => partMatches(s, a.value)) : sections.some((s) => chapterMatches(s, a.value))
  return ok ? null : { problem: 'value', names: [] }
}

const filterTest = (a, kind, loc) => {
  if (a.name === 'type') return TYPE_OF[kind] === a.value
  return a.name === 'part' ? partMatches(loc, a.value) : chapterMatches(loc, a.value)
}

// ---- marks and snippets (R-SEARCH-006) ----

/** The ranges [start, end] of `text` that the markers match, one list for each marker. */
function rawRanges(text, markers) {
  const out = []
  markers.forEach((m, id) => {
    if (!m.global) {
      // A reader's own pattern is run as it is, with no copy made of it: on the rest of the text after each match.
      for (let from = 0, n = 0; from < text.length && n < 200; n++) {
        const r = m.exec(text.slice(from))
        if (!r) break
        if (r[0].length === 0) { from += r.index + 1; continue }
        out.push([from + r.index, from + r.index + r[0].length, id])
        from += r.index + r[0].length
      }
      return
    }
    m.lastIndex = 0
    let r
    while ((r = m.exec(text))) {
      if (r[0].length === 0) { m.lastIndex++; continue }
      out.push([r.index, r.index + r[0].length, id])
    }
  })
  return out
}

function mergeRanges(ranges) {
  const sorted = ranges.map((r) => [r[0], r[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const out = []
  for (const r of sorted) {
    const last = out[out.length - 1]
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else out.push(r)
  }
  return out
}

/** About 70 characters before and 140 after the first place where most words of the query meet, cut on whole words. */
function snippetOf(text, markers) {
  const hits = rawRanges(text, markers)
  if (!hits.length) {
    if (text.length <= 180) return text
    const cut = text.slice(0, 180)
    return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), 100)).trim()} …`
  }
  hits.sort((a, b) => a[0] - b[0])
  let bestAt = hits[0][0]
  let bestN = 0
  for (const h of hits.slice(0, 400)) {
    const seen = new Set()
    for (const o of hits) if (o[0] >= h[0] - 70 && o[0] <= h[0] + 140) seen.add(o[2])
    if (seen.size > bestN) { bestN = seen.size; bestAt = h[0] }
  }
  let lo = Math.max(0, bestAt - 70)
  let hi = Math.min(text.length, bestAt + 140)
  if (lo > 0 && text[lo - 1] !== ' ') { const sp = text.indexOf(' ', lo); lo = sp !== -1 && sp < bestAt ? sp + 1 : lo }
  if (hi < text.length && text[hi] !== ' ') { const sp = text.lastIndexOf(' ', hi); hi = sp > bestAt ? sp : hi }
  return `${lo > 0 ? '… ' : ''}${text.slice(lo, hi).trim()}${hi < text.length ? ' …' : ''}`
}

// ---- the search ----

/**
 * Searches the prepared index with the query language. The index is
 *   sections [{ bookTitle, title, href, text, textLower, titleLower, part, partTitle, partAltitude, num, chapterNum, chapterTitle }]
 *   notes    [{ noteTitle, title, href, text, textLower, titleLower }]
 *   figures  [{ bookTitle, title, href, src, alt, around, textLower, part... }]
 *   entries  [{ kind: tool|tutorial|app, group, bookTitle, title, href, text, textLower, titleLower }]   (R-SEARCH-005)
 *   terms    { glossary, misreadings, metricNames, userTerms } as in book/search-terms.json
 * Options: { regex, limit, cap, test(re, text) }; `cap` replaces the number of results of each kind. Returns
 *   { results, total, reason, cut, dropped, starsLeftOut, filterNotes, replaced, suggestions }
 * where `reason` is "add-a-word" when the query holds nothing to search for, and each result carries `marks` ({ title, snippet }, ranges to mark).
 */
export function searchDetailed(index, query, opts = {}) {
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

/** Builds what the first query would build (the words, the best section of each term), so no reader waits for it. */
export function warm(index) {
  vocabulary(index)
  const best = (title) => { const t = title.toLowerCase(); if (!prep(index).best.has(t)) bestSectionOf(index, title) }
  for (const g of index.terms?.glossary ?? []) best(g.term)
  for (const r of index.terms?.misreadings ?? []) best(r.title)
  for (const r of index.terms?.metricNames ?? []) best(r.title)
}

/** The results of the search as a list, in the order of the Book's kinds (the answer of searchDetailed without its notes). */
export const searchIndex = (index, query, opts = {}) => searchDetailed(index, query, opts).results

const EMPTY = (extra = {}) => ({ results: [], total: 0, reason: null, cut: false, dropped: 0, starsLeftOut: [], filterNotes: [], replaced: [], suggestions: null, ...extra })

function scan(index, query, { regex = false, limit = 12, cap = 0, test = (r, s) => r.test(s), noSuggestions = false } = {}) {
  const raw = String(query ?? '')
  if (regex) return scanRegex(index, raw, { limit, test })

  const parsed = parseQuery(raw)
  const base = EMPTY({ cut: parsed.cut, dropped: parsed.dropped, starsLeftOut: parsed.starsLeftOut })

  // The items of the query, as groups: every group must match (AND), and one of its alternatives is enough (OR).
  const filterNotes = []
  const groups = []
  const excl = []
  for (const it of parsed.items) {
    let a
    if (it.kind === 'filter') {
      a = { kind: 'filter', name: it.name, value: it.value, src: it.src }
      const problem = resolveFilter(index, a)
      if (problem) { filterNotes.push({ name: it.name, value: it.value, ...problem }); continue }
    } else a = compileItem(it)
    if (!a) continue
    if (it.neg) { excl.push(a); continue }
    const last = groups[groups.length - 1]
    if (it.or && last) last.alts.push(a)
    else if (a.kind === 'filter' && a.name === 'type' && last && last.alts.every((x) => x.kind === 'filter' && x.name === 'type')) last.alts.push(a)
    else groups.push({ alts: [a] })
  }
  base.filterNotes = filterNotes

  // Little words say nothing about the subject: they go when the query holds another word, and a repeated word counts once.
  const isPlain = (g) => g.alts.length === 1 && g.alts[0].kind === 'word'
  const hasMeaning = groups.some((g) => !(isPlain(g) && STOP.has(g.alts[0].text)))
  const seenWords = new Set()
  const kept = groups.filter((g) => {
    if (!isPlain(g)) return true
    const t = g.alts[0].text
    if (seenWords.has(t) || (hasMeaning && STOP.has(t))) return false
    seenWords.add(t)
    return true
  })

  const wordGroups = kept.filter((g) => !g.alts.every((a) => a.kind === 'filter'))
  const filterGroups = kept.filter((g) => g.alts.every((a) => a.kind === 'filter'))
  if (!wordGroups.length && !filterGroups.length) return { ...base, reason: 'add-a-word' }

  // A word of five letters or more that the Book never writes is replaced by the words one edit away (R-SEARCH-003).
  const replaced = []
  for (const g of wordGroups) {
    const next = []
    for (const a of g.alts) {
      if (a.kind === 'word' && a.text.length >= 5 && /^[a-z0-9-]+$/.test(a.text) && !isKnown(index, a.text)) {
        const near = nearestWords(index, a.text)
        if (near.length) { replaced.push({ from: a.text, to: near }); next.push(...near.map((w) => compileItem({ kind: 'word', text: w, src: w }))); continue }
      }
      next.push(a)
    }
    g.alts = next
  }
  base.replaced = replaced

  const plainOnly = !excl.length && !replaced.length && wordGroups.every(isPlain) && wordGroups.length > 0
  const qLower = raw.trim().toLowerCase()
  const singles = wordGroups.filter(isPlain).map((g) => g.alts[0])
  const terms = singles.map((a) => a.text)
  const others = wordGroups.filter((g) => !isPlain(g))
  const mapped = plainOnly ? mappedRows(index.terms?.userTerms ?? [], qLower) : []
  const mappedWords = mapped.length ? [...new Set(mapped.flatMap((r) => r.means.toLowerCase().split(/\s+/).filter((t) => t.length >= 2 && !STOP.has(t))))] : []
  const own = new Map(terms.map((t) => [t, weightOf(index, t)]))
  const extra = mappedWords.filter((t) => !own.has(t))
  const weights = new Map(own)
  for (const t of extra) weights.set(t, weightOf(index, t) * 0.6)
  const types = new Set()
  for (const g of kept) for (const a of g.alts) if (a.kind === 'filter' && a.name === 'type') types.add(a.value)
  const listing = !wordGroups.length
  const capOf = (kind) => (cap ? cap : listing || types.size ? FILTER_CAP : (kind === 'section' ? limit : CAPS[kind] ?? limit))

  const hasAnyV = (a, hay) => a.vs.some((v) => hay.includes(v))
  const altTest = (a, titleLower, textLower, kind, loc) => {
    if (a.kind === 'word') return hasAnyV(a, titleLower) || hasAnyV(a, textLower)
    if (a.kind === 'filter') return filterTest(a, kind, loc())
    return a.re.test(titleLower) || a.re.test(textLower)
  }
  const groupPass = (g, ...args) => g.alts.some((a) => altTest(a, ...args))
  const altScore = (a, titleLower, textLower, w) => {
    if (a.kind === 'word') return (hasAnyV(a, titleLower) ? 8 * w : 0) + countOf(textLower, a.text) * w + 4
    if (a.kind === 'filter') return 0
    const inTitle = a.re.test(titleLower)
    let c = 0
    a.mark.lastIndex = 0
    while (c < 12 && a.mark.exec(textLower)) c++
    a.mark.lastIndex = 0
    return a.kind === 'phrase' ? (inTitle ? 20 : 0) + c * 6 + 10 : (inTitle ? 8 : 0) + c + 4
  }

  /** The score of one item: 0 when it is left out. `loc` says where it sits in the Book, read only when a filter needs it. */
  const rate = (title, text, titleLower, textLower, kind, loc, bonus = 0) => {
    for (const e of excl) if (altTest(e, titleLower, textLower, kind, loc)) return 0
    for (const g of filterGroups) if (!groupPass(g, titleLower, textLower, kind, loc)) return 0
    let s = 0
    let pass = wordGroups.every((g) => groupPass(g, titleLower, textLower, kind, loc))
    if (pass) {
      if (listing) s = 1
      else {
        if (terms.length) s += score(titleLower, textLower, terms, plainOnly ? qLower : '', weights)
        for (const g of others) s += Math.max(...g.alts.map((a) => altScore(a, titleLower, textLower, 1)))
        if (wordGroups.length > 1 && !plainOnly) s += 10
      }
      s += bonus
    }
    if (mapped.length) {
      const m = score(titleLower, textLower, extra, '', weights) * 0.8
      if (m > 0) s += m
    }
    return s
  }

  const results = []
  let total = 0
  const markers = []
  for (const g of wordGroups) for (const a of g.alts) if (a.mark) markers.push(a.mark)
  for (const t of extra) markers.push(new RegExp([...variants(t)].sort((a, b) => b.length - a.length).map(esc).join('|'), 'gi'))
  const secLoc = (s) => () => s
  const sectionOf = (title) => bestSectionOf(index, title)

  const push = (kind, found, make) => {
    found.sort((a, b) => b.sc - a.sc)
    total += found.length
    let n = 0
    for (const f of found) {
      if (n >= capOf(kind)) break
      const r = make(f)
      if (r) { results.push(r); n++ }
    }
  }
  // Sections.
  const secs = []
  for (const s of index.sections ?? []) {
    const sc = rate(s.title, s.text, s.titleLower, s.textLower, 'section', secLoc(s))
    if (sc > 0) secs.push({ s, sc })
  }
  push('section', secs, ({ s }) => ({ kind: 'section', bookTitle: s.bookTitle, title: s.title, href: s.href, text: s.text }))

  // Technical notes: a note's section ranks after the Book's own, and opens the note at its heading. A note sits in no Part.
  const noteHits = []
  for (const n of index.notes ?? []) {
    const sc = rate(n.title, n.text, n.titleLower, n.textLower, 'note', () => null)
    if (sc > 0) noteHits.push({ n, sc })
  }
  push('note', noteHits, ({ n }) => ({ kind: 'note', bookTitle: `Technical note: ${n.noteTitle}`, title: n.title, href: n.href, text: n.text }))

  // The entries of the tools, the tutorial and the applications (R-SEARCH-005).
  const entryHits = []
  for (const e of index.entries ?? []) {
    const sc = rate(e.title, e.text, e.titleLower, e.textLower, e.kind, () => null)
    if (sc > 0) entryHits.push({ e, sc })
  }
  const byKind = new Map()
  for (const h of entryHits) { const l = byKind.get(h.e.kind) ?? []; l.push(h); byKind.set(h.e.kind, l) }
  for (const [kind, list] of byKind) push(kind, list, ({ e }) => ({ kind, bookTitle: e.bookTitle, title: e.title, href: e.href, text: e.text }))

  // Glossary, figures, misreadings and metric names open the Book where it explains them; they sit in the Part of that section.
  const termLoc = (title) => () => sectionOf(title)
  const glossary = []
  for (const g of index.terms?.glossary ?? []) {
    const names = [g.term, ...(g.also ?? [])]
    const hay = `${names.join(' ')} ${g.meaning}`
    const lower = hay.toLowerCase()
    const tl = g.term.toLowerCase()
    let bonus = 0
    if (names.some((n) => n.toLowerCase() === qLower)) bonus += 40
    if (mappedWords.length && mapped.some((r) => r.means.toLowerCase().split(/\s+/).includes(tl) || r.means.toLowerCase().includes(tl))) bonus += 15
    const sc = rate(g.term, hay, tl, lower, 'glossary', termLoc(g.term), plainOnly ? bonus : 0)
    if (sc > 0) glossary.push({ g, sc })
  }
  push('glossary', glossary, ({ g }) => {
    const sec = sectionOf(g.term)
    return sec ? { kind: 'glossary', bookTitle: sec.bookTitle, title: g.term, href: sec.href, text: g.meaning } : null
  })

  const figs = []
  for (const f of index.figures ?? []) {
    const sc = rate('', `${f.alt} ${f.around}`, '', f.textLower, 'figure', secLoc(f))
    if (sc > 0) figs.push({ f, sc })
  }
  push('figure', figs, ({ f }) => ({ kind: 'figure', bookTitle: f.bookTitle, title: f.title, href: f.href, text: f.alt || f.around.slice(0, 160), image: f.src }))

  const listed = (rows, kind, text) => {
    const found = []
    for (const r of rows ?? []) {
      const lower = `${r.title} ${text(r)}`.toLowerCase()
      const sc = rate(r.title, `${r.title} ${text(r)}`, r.title.toLowerCase(), lower, kind, termLoc(r.title))
      if (sc > 0) found.push({ r, sc })
    }
    push(kind, found, ({ r }) => {
      const sec = sectionOf(r.title)
      return sec ? { kind, bookTitle: sec.bookTitle, title: r.title, href: sec.href, text: text(r) || r.title } : null
    })
  }
  listed(index.terms?.misreadings, 'misreading', (r) => r.text ?? '')
  listed(index.terms?.metricNames, 'metric', () => '')

  const out = results.map((r) => {
    const { text, ...rest } = r
    const snippet = snippetOf(text, markers)
    return { ...rest, snippet, marks: { title: mergeRanges(rawRanges(r.title, markers)), snippet: mergeRanges(rawRanges(snippet, markers)) } }
  })

  const answer = { ...base, results: out, total }
  if (!out.length && !noSuggestions) answer.suggestions = suggest(index, parsed, kept, wordGroups, excl, filterNotes, limit)
  return answer
}

// The old way for a regular expression: one pattern, none of the operators (R-SEARCH-001, last bullet).
function scanRegex(index, raw, { limit, test }) {
  const q = raw.trim()
  const base = EMPTY({ cut: raw.length > MAX_QUERY })
  if (q.length < 1 || q.replace(/\s/g, '').length < 2) return { ...base, reason: 'add-a-word' }
  const re = safeRegex(q.slice(0, MAX_QUERY))
  if (!re) return base
  const hit = (title, text) => (test(re, title) || test(re, text) ? 10 : 0)
  const mark = re
  const results = []
  const take = (kind, rows, make, cap) => {
    let n = 0
    for (const r of rows) {
      if (n >= cap) break
      const m = make(r)
      if (m) { results.push(m); n++ }
    }
  }
  const sectionOf = (title) => bestSectionOf(index, title)
  take('section', (index.sections ?? []).filter((s) => hit(s.title, s.text)), (s) => ({ kind: 'section', bookTitle: s.bookTitle, title: s.title, href: s.href, text: s.text }), limit)
  take('note', (index.notes ?? []).filter((n) => hit(n.title, n.text)), (n) => ({ kind: 'note', bookTitle: `Technical note: ${n.noteTitle}`, title: n.title, href: n.href, text: n.text }), 4)
  for (const kind of ['tool', 'tutorial', 'app']) take(kind, (index.entries ?? []).filter((e) => e.kind === kind && hit(e.title, e.text)), (e) => ({ kind, bookTitle: e.bookTitle, title: e.title, href: e.href, text: e.text }), 5)
  take('glossary', (index.terms?.glossary ?? []).filter((g) => [g.term, ...(g.also ?? [])].some((n) => test(re, n)) || test(re, g.meaning)), (g) => {
    const sec = sectionOf(g.term)
    return sec ? { kind: 'glossary', bookTitle: sec.bookTitle, title: g.term, href: sec.href, text: g.meaning } : null
  }, 3)
  take('figure', (index.figures ?? []).filter((f) => test(re, f.alt) || test(re, f.around)), (f) => ({ kind: 'figure', bookTitle: f.bookTitle, title: f.title, href: f.href, text: f.alt || f.around.slice(0, 160), image: f.src }), 3)
  for (const [kind, rows, text, cap] of [['misreading', index.terms?.misreadings, (r) => r.text ?? '', 2], ['metric', index.terms?.metricNames, () => '', 2]]) {
    take(kind, (rows ?? []).filter((r) => test(re, r.title) || test(re, text(r))), (r) => {
      const sec = sectionOf(r.title)
      return sec ? { kind, bookTitle: sec.bookTitle, title: r.title, href: sec.href, text: text(r) || r.title } : null
    }, cap)
  }
  const out = results.map((r) => {
    const { text, ...rest } = r
    const snippet = snippetOf(text, [mark])
    return { ...rest, snippet, marks: { title: mergeRanges(rawRanges(r.title, [mark])), snippet: mergeRanges(rawRanges(snippet, [mark])) } }
  })
  return { ...base, results: out, total: out.length }
}

// ---- what to offer when nothing is found (R-SEARCH-008) ----

function textOf(parsedItems, skip) {
  let s = ''
  parsedItems.forEach((it, i) => {
    if (skip(it, i)) return
    s += `${s ? (it.or ? ' OR ' : ' ') : ''}${it.src}`
  })
  return s
}

/**
 * Up to four suggestions for a query with no result, computed from the index and the query (no model):
 * the query without its exclusions or one filter, with the count it would find; the nearest words for the longest word that matched
 * nothing; the glossary terms that hold one of the words.
 */
function suggest(index, parsed, kept, wordGroups, excl, filterNotes, limit) {
  const out = []
  const count = (q) => (q.trim() ? scan(index, q, { limit, noSuggestions: true }).total : 0)
  const negs = parsed.items.filter((it) => it.neg)
  if (negs.some((it) => it.kind !== 'filter') && out.length < 4) {
    const query = textOf(parsed.items, (it) => it.neg && it.kind !== 'filter')
    const n = count(query)
    if (n) out.push({ kind: 'without-exclusions', query, count: n })
  }
  for (const it of parsed.items) {
    if (it.kind !== 'filter' || out.length >= 4) continue
    if (filterNotes.some((f) => f.name === it.name && f.value === it.value)) continue
    const query = textOf(parsed.items, (x) => x === it)
    const n = count(query)
    if (n) out.push({ kind: 'without-filter', filter: it.src, query, count: n })
  }
  const plain = parsed.items.filter((it) => it.kind === 'word' && !it.neg).map((it) => it.text)
  const unknown = plain.filter((w) => w.length >= 3 && !isKnown(index, w)).sort((a, b) => b.length - a.length)
  if (unknown.length && out.length < 4) {
    const w = unknown[0]
    for (const near of nearestWords(index, w, 4 - out.length, false)) out.push({ kind: 'did-you-mean', from: w, word: near, query: textOf(parsed.items, () => false).replace(w, near) })
  }
  if (plain.length && out.length < 4) {
    const edits = (a, b) => editDistance(a, b, 1) <= 1
    for (const g of index.terms?.glossary ?? []) {
      if (out.length >= 4) break
      const names = [g.term, ...(g.also ?? [])].map((n) => n.toLowerCase())
      const hay = `${names.join(' ')} ${g.meaning}`.toLowerCase()
      if (plain.some((w) => hay.includes(w) || names.some((n) => w.length >= 3 && edits(w, n)))) { const sec = bestSectionOf(index, g.term); if (sec) out.push({ kind: 'glossary', term: g.term, href: sec.href }) } // a term that no section of the Book explains has nowhere to open: it is not offered, as it is not listed either
    }
  }
  return out.slice(0, 4)
}
