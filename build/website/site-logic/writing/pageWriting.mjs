// The writing rules of a page a person reads (R-WS-039): pure functions over plain text, so a test can run them on planted pages.
// The lists are the workspace's (writing/flagged-phrases.yaml); this file keeps no copy of them.

/** Reads the three lists from the workspace's flagged-phrases.yaml: two maps (pattern to advice) and one list of patterns. */
export function parseLists(yamlText) {
  const unquote = (s) => {
    s = s.trim()
    if (s.startsWith("'")) return s.slice(1, s.lastIndexOf("'")).replaceAll("''", "'")
    if (s.startsWith('"')) return s.slice(1, s.lastIndexOf('"'))
    return s
  }
  const lists = { flagged_phrases: [], page_phrases: [], page_id_patterns: [] }
  let key = null
  for (const raw of yamlText.split('\n')) {
    if (/^\s*#/.test(raw) || !raw.trim()) continue
    const top = /^([a-z_]+):\s*$/.exec(raw)
    if (top) { key = top[1] in lists ? top[1] : null; continue }
    if (!key) continue
    if (key === 'page_id_patterns') {
      const item = /^\s+-\s+(.*)$/.exec(raw)
      if (item) lists[key].push({ pattern: unquote(item[1]), advice: 'an internal ID: say the plain fact' })
    } else {
      const m = /^\s+('(?:[^']|'')*'|"[^"]*"):\s*(.*)$/.exec(raw)
      if (m) lists[key].push({ pattern: unquote(m[1]), advice: unquote(m[2]) })
    }
  }
  lists.abbreviations = parseAbbreviations(yamlText)
  for (const k of ['flagged_phrases', 'page_phrases', 'page_id_patterns']) if (!lists[k].length) throw new Error(`the list ${k} is empty or missing in the flagged-phrases file`)
  return lists
}

/** The abbreviations of the lists: `page_abbreviations` (the Book's terms with the wording of their first use) and `allowed_abbreviations`. */
export function parseAbbreviations(yamlText) {
  const out = { terms: {}, allowed: [], figures: [] }
  const unq = (s) => { s = s.trim(); return /^'.*'$/.test(s) ? s.slice(1, -1).replaceAll("''", "'") : s }
  const a = /^allowed_abbreviations:\s*\[(.*)\]\s*$/m.exec(yamlText)
  if (a) out.allowed = a[1].split(',').map((x) => x.trim()).filter(Boolean)
  const figs = /^book_figures:\s*\n((?:[ \t]+.*\n?)+)/m.exec(yamlText)
  if (figs) for (const l of figs[1].split('\n')) { const m = /^\s+([^\s:#][^:]*):/.exec(l); if (m) out.figures.push(m[1].trim()) }
  let term = null
  let inBlock = false
  for (const raw of yamlText.split('\n')) {
    if (/^page_abbreviations:\s*$/.test(raw)) { inBlock = true; continue }
    if (!inBlock) continue
    if (/^\S/.test(raw) && !/^\s*#/.test(raw)) break
    const t = /^  ([A-Za-z0-9]+):\s*$/.exec(raw)
    if (t) { term = t[1]; out.terms[term] = {}; continue }
    const f = /^    (first_use|later):\s*(.*)$/.exec(raw)
    if (f && term) out.terms[term][f[1]] = unq(f[2])
  }
  return out
}

/** A Python pattern of the lists as a JavaScript one: a leading (?i) and a (?i:...) group become the i flag. */
export function toRegExp(pattern) {
  let flags = 'g'
  let src = pattern
  if (src.startsWith('(?i)')) { flags += 'i'; src = src.slice(4) }
  if (src.includes('(?i:')) { flags += 'i'; src = src.replaceAll('(?i:', '(?:') }
  return new RegExp(src, flags)
}

// The forms of "X, not Y" (R-WS-039): a clause, a comma, then "not" with its word.
const FORMS = [
  { rule: 'the form "X, not Y"', re: /[^\s.!?:;][^.!?\n]*,\s+not\s+(?:a|an|the|just|only|\w+)\b[^.!?\n]*/gi },
  { rule: 'the form "not X, but Y"', re: /\bnot\s+[^.!?,\n]{1,120},\s+but\b[^.!?\n]*/gi },
  { rule: 'the form "X and not Y"', re: /[^\s.!?:;][^.!?\n]*?\band\s+not\s+(?!yet\b)(?:a|an|the|just|only|\w+)\b[^.!?\n]*/gi },
  { rule: 'the form "X rather than Y"', re: /[^\s.!?:;][^.!?\n]*?\brather\s+than\b[^.!?\n]*/gi },
  { rule: 'the form "not only X but Y"', re: /\bnot\s+only\b[^.!?\n]{1,160}\bbut\b[^.!?\n]*/gi },
]

const NAMED = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘' }
/** Decodes the entities in one pass, so a decoded "&" never starts a second entity. */
export const decode = (s) =>
  s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (all, hex, dec, name) => {
    if (hex) return String.fromCodePoint(parseInt(hex, 16))
    if (dec) return String.fromCodePoint(+dec)
    return NAMED[name.toLowerCase()] ?? all
  })

const BLOCKS = new Set(['p', 'div', 'li', 'ul', 'ol', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'section', 'article', 'header', 'footer', 'nav', 'main', 'tr', 'td', 'th', 'table', 'figure', 'figcaption', 'details', 'summary', 'br', 'button', 'label', 'blockquote', 'pre', 'a'])
// Tags that sit inside one word: any other tag separates the text on each side of it, as the eye reads it.
const SAME_WORD = new Set(['b', 'i', 'em', 'strong', 'u', 'mark', 'sup', 'sub', 'small'])
const HIDDEN = new Set(['script', 'style', 'template', 'noscript'])
// A tag between two letters of one name, such as a logo set in two spans (ISV and ara), joins them; any other tag separates.
const JOIN = '\u0003'
const CODE_OPEN = '\u0001'
const CODE_CLOSE = '\u0002'

/** Walks the markup once and returns the text between the tags, with a newline at each block tag. Hidden elements are skipped. */
function textOf(html, { block = true, marks = null } = {}) {
  let out = ''
  let hidden = null
  // The Book's own text shown inside another page is marked data-source="book", "author" or "knowledge": it is the author's text and is not read (CONSTRAINT-11).
  let book = null
  let code = 0
  let i = 0
  while (i < html.length) {
    const lt = html.indexOf('<', i)
    if (lt === -1) { if (!hidden && !book) out += html.slice(i); break }
    if (!hidden && !book) out += html.slice(i, lt)
    if (html.startsWith('<!--', lt)) { const end = html.indexOf('-->', lt + 4); i = end === -1 ? html.length : end + 3; continue }
    const gt = html.indexOf('>', lt)
    if (gt === -1) break
    const m = /^<(\/?)([a-z][a-z0-9-]*)/i.exec(html.slice(lt, gt + 1))
    if (m && book) {
      if (m[2].toLowerCase() === book.name) {
        if (m[1]) { if (--book.depth === 0) { marks?.push({ kind: book.kind, text: html.slice(book.from, lt) }); book = null } }
        else if (!/\/>$/.test(html.slice(lt, gt + 1))) book.depth++
      }
    } else if (m) {
      const name = m[2].toLowerCase()
      const mark = !m[1] && !hidden ? /\sdata-source=["']?(book|author|knowledge)["']?(?=[\s>/])/.exec(html.slice(lt, gt + 1)) : null
      if (mark) book = { name, depth: 1, kind: mark[1], from: gt + 1 }
      else if (hidden) { if (m[1] && name === hidden) hidden = null }
      else if (block && (name === 'code' || name === 'pre')) { if (m[1]) { if (code > 0 && --code === 0) out += CODE_CLOSE } else if (code++ === 0) out += CODE_OPEN }
      else if (!m[1] && HIDDEN.has(name)) hidden = name
      else if (block && BLOCKS.has(name)) out += '\n'
      else if (block && !SAME_WORD.has(name)) out += JOIN
    }
    i = gt + 1
  }
  return out
}

/** The visible text of an HTML page, one block element for each line. Scripts, styles and templates are dropped. */
export function visibleText(html, marks = null) {
  const at = html.search(/<body[\s>]/i)
  return decode(textOf(at === -1 ? html : html.slice(at), { marks })).replace(/(\p{Lu})\u0003+(\p{Ll})/gu, '$1$2').replace(/\u0003+/g, ' ').split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
}

/** The text of an SVG: each text element is one line. */
export function svgText(svg) {
  const out = []
  for (const m of svg.matchAll(/<(text|tspan|title|desc)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const t = decode(textOf(m[2], { block: false })).replace(/\s+/g, ' ').trim()
    if (t) out.push(t)
  }
  return out
}

const LABELS = /^(Does|Sends|Reads)\b/

/** The lists of an HTML page that hold three or more items beginning with Does, Sends or Reads. */
export function templateLists(html) {
  const found = []
  for (const m of html.matchAll(/<(ul|ol)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const items = [...m[2].matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/gi)].map((i) => decode(textOf(i[1], { block: false })).replace(/\s+/g, ' ').trim())
    const labelled = items.filter((t) => LABELS.test(t))
    if (labelled.length >= 3) found.push(labelled.slice(0, 3).join(' | '))
  }
  return found
}

/** The same rule on a Markdown-like list: lines that begin "- Does", "- Sends", "- Reads". */
export function templateLines(lines) {
  const hits = []
  let run = []
  const flush = () => { if (run.length >= 3) hits.push(run[0]); run = [] }
  for (const l of lines) { if (/^[-*]\s+(Does|Sends|Reads)\b/.test(l)) run.push(l); else flush() }
  flush()
  return hits
}

/** The lines with the text of code and pre elements blanked: a pre element that spans lines keeps its state from line to line. */
export function proseOf(lines) {
  let inCode = false
  return lines.map((l) => {
    let out = ''
    for (const ch of l) {
      if (ch === CODE_OPEN) { inCode = true; out += ' '; continue }
      if (ch === CODE_CLOSE) { inCode = false; out += ' '; continue }
      out += inCode ? ' ' : ch
    }
    return out
  })
}

/** The abbreviations of one page (R-WS-039): a listed term follows its first-use wording, any other needs a definition on the page or a place in the allowed list. */
export function checkAbbreviations(lines, abbreviations, { drawing = false, context = '' } = {}) {
  const problems = []
  if (!abbreviations) return problems
  const text = context + '\n' + lines.map((l) => l.replace(/[\u0001\u0002]/g, '')).join('\n')
  const prose = proseOf(lines).map((t, i) => ({ i, t }))
  const allowed = new Set(abbreviations.allowed)
  const seen = new Set()
  for (const { i, t } of prose) {
    for (const m of t.matchAll(/(?<![\w-])[A-Z][A-Z0-9]+(?![\w-])/g)) {
      const ab = m[0]
      if (allowed.has(ab)) continue
      // A token that ends in a file extension, such as README.md, is a file name.
      if (/^\.[a-z][a-z0-9]{0,4}\b/.test(t.slice(m.index + ab.length))) continue
      // A name that holds a digit, such as E2, is a product name, not an abbreviation.
      if (/\d/.test(ab) && !abbreviations.terms[ab]) continue
      const term = abbreviations.terms[ab]
      // A word inside the wording of a listed first use is covered by that wording.
      if (!term && Object.values(abbreviations.terms).some((x) => x.first_use && t.toLowerCase().includes(x.first_use.toLowerCase()) && m.index >= t.toLowerCase().indexOf(x.first_use.toLowerCase()) && m.index < t.toLowerCase().indexOf(x.first_use.toLowerCase()) + x.first_use.length)) continue
      if (term) {
        const rest = t.slice(m.index)
        const first = !drawing && !seen.has(ab)
        seen.add(ab)
        const lead = t.slice(0, m.index)
        const wording = first ? term.first_use : term.later
        const at = first && /^the\s+$/i.test(lead.slice(-4)) ? m.index - 4 : m.index
        const here = t.slice(at)
        if (!here.toLowerCase().startsWith(wording.toLowerCase())) problems.push({ line: i + 1, rule: first ? `the first use of ${ab} must read "${term.first_use}"` : `a later use of ${ab} must read "${term.later}"`, text: rest.slice(0, 80) })
        continue
      }
      const defined = new RegExp(`\\(${ab}\\)|\\b${ab}\\s+(stands for|means|is short for)\\b|\\(${ab},|\\b${ab}\\s+\\([a-z]`).test(text)
      if (!defined && !seen.has(ab)) problems.push({ line: i + 1, rule: `an abbreviation that is in no list and is defined nowhere on the page: ${ab}`, text: t.slice(0, 80) })
      seen.add(ab)
    }
  }
  return problems
}

/**
 * The problems of the lines of one page: { line, rule, text }. `lines` are the visible lines;
 * `lists` is parseLists's result.
 */
export function checkLines(lines, lists) {
  const problems = []
  const compiled = [
    ...lists.flagged_phrases.map((p) => ({ ...p, kind: 'flagged phrase', re: toRegExp(p.pattern) })),
    ...lists.page_phrases.map((p) => ({ ...p, kind: 'page phrase', re: toRegExp(p.pattern) })),
    ...lists.page_id_patterns.map((p) => ({ ...p, kind: 'internal ID', re: toRegExp(p.pattern) })),
  ]
  const proses = proseOf(lines)
  lines.forEach((raw, i) => {
    const text = raw.replace(/[\u0001\u0002]/g, '')
    for (const c of compiled) {
      c.re.lastIndex = 0
      const m = c.re.exec(text)
      if (m) problems.push({ line: i + 1, rule: c.pattern === '\\bn[1-6]\\b' ? `node tag ${c.pattern}: write the part's name` : `${c.kind} ${c.pattern}: ${c.advice}`, text: m[0].trim() })
    }
    const prose = proses[i]
    for (const f of FORMS) {
      f.re.lastIndex = 0
      const m = f.re.exec(prose)
      if (m) problems.push({ line: i + 1, rule: f.rule, text: m[0].trim().slice(0, 120) })
    }
  })
  return problems
}

/** Everything the check reads of one HTML page. */
/** The letters and digits of a text in lower case: what a Markdown file and its rendered page share. */
export const alnum = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')

/** The text a knowledge file shows on its page: its title, its headings (not "Intro") and its sections, links as their words. */
export function knowledgeText(record) {
  const md = (t) => (t ?? '').replace(/^\s*(```|~~~)[^\n]*$/gm, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  return [record.title, ...(record.sections ?? []).flatMap((s) => [s.heading && s.heading !== 'Intro' ? s.heading : '', md(s.text)])].join(' ')
}

/** The lines and table cells of a knowledge file, Markdown syntax removed: what an excerpt of the file shows (R-WS-039). */
export function knowledgeParts(record) {
  const out = []
  const clean = (t) => t.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/^\s*(#+|[-*+]|\d+[.)]|>)\s+/, '').replace(/[*_`]/g, '').trim()
  for (const s of record.sections ?? []) {
    if (s.heading && s.heading !== 'Intro') out.push(s.heading)
    for (const raw of (s.text ?? '').split('\n')) {
      if (/^\s*\|/.test(raw)) {
        if (/^\s*\|[\s:|-]+\|?\s*$/.test(raw)) continue
        for (const c of raw.split('|')) if (clean(c)) out.push(clean(c))
      } else if (clean(raw)) out.push(clean(raw))
    }
  }
  return out
}

export function checkHtml(html, lists, authorTexts = [], knowledgeTexts = [], knowledgeLines = [], fileIds = [], bookText = null) {
  const marks = []
  const lines = visibleText(html, marks)
  const problems = [...checkLines(lines, lists), ...checkAbbreviations(lines, lists.abbreviations)]
  // A bare file ID as the text of a link or a line, outside a marked excerpt, is an internal ID (R-WS-039).
  const idSet = new Set(fileIds)
  lines.forEach((l, i) => { const t = l.replace(/[\u0001\u0002]/g, '').trim(); if (idSet.has(t)) problems.push({ line: i + 1, rule: 'file ID: show the file by its title', text: t }) })
  // An author mark is honoured only for text that is one of the author's own strings (or the start of one, as the game types its text).
  const norm = (t) => decode(textOf(t, { block: false })).replace(/\s+/g, ' ').trim()
  const known = authorTexts.map(norm)
  // A knowledge mark is honoured only for the text of a file of the pinned export (R-WS-039).
  const files = knowledgeTexts.map(alnum)
  const parts = new Set(knowledgeLines.map(alnum))
  for (const mk of marks) {
    if (mk.kind === 'knowledge') {
      const k = alnum(norm(mk.text))
      if (!k || !(files.includes(k) || parts.has(k))) problems.push({ line: 0, rule: 'a data-source="knowledge" mark on text that is not the text, a line or a table cell of a knowledge file of the export', text: norm(mk.text).slice(0, 120) })
      continue
    }
    if (mk.kind === 'book') {
      // A book mark is honoured only for text that the Book's export holds (R-WS-039); a page that passes no Book text is read without this test.
      // A marked block holds several paragraphs, table cells and footnote numbers: each line of it must be in the export.
      const parts = decode(textOf(mk.text.replace(/<sup>\s*<a[^>]*data-footnote-ref[\s\S]*?<\/a>\s*<\/sup>/gi, '').replace(/<section[^>]*data-footnotes[\s\S]*?<\/section>/gi, ''))).split('\n').map((l) => alnum(l.replace(/\s+/g, ' ').trim())).filter((l) => l && !/^\d{1,3}$/.test(l))
      const bad = parts.find((l) => !bookText?.includes(l))
      if (bookText !== null && (!parts.length || bad !== undefined)) problems.push({ line: 0, rule: 'a data-source="book" mark on text that is not in the Book export', text: norm(mk.text).slice(0, 120) + (bad ? ' | line: ' + bad.slice(0, 80) : '') })
      continue
    }
    if (mk.kind !== 'author') continue
    const t = norm(mk.text)
    if (t && !known.some((a) => a.startsWith(t))) problems.push({ line: 0, rule: 'a data-source="author" mark on text that is not one of the author\'s own strings', text: t.slice(0, 120) })
  }
  for (const t of templateLists(html)) {
    const line = lines.findIndex((l) => LABELS.test(l)) + 1
    problems.push({ line, rule: 'three or more list items that begin with Does, Sends or Reads', text: t })
  }
  return problems
}

/** Everything the check reads of one SVG file. */
export function checkSvg(svg, lists, name = '', { abbreviations = true, context = '' } = {}) {
  // A drawing listed in book_figures is the author's text from the Book (CONSTRAINT-11).
  if (name && lists.abbreviations?.figures.includes(name.split('/').pop())) return []
  const lines = svgText(svg)
  // A standalone drawing relies on the text of the page that shows it for the definition of an abbreviation (R-WS-039): `context` is that text.
  return [...checkLines(lines, lists), ...(abbreviations ? checkAbbreviations(lines, lists.abbreviations, { drawing: true, context }) : [])]
}

/** The lines of a text a page builds in code (a string that may hold markup): one line for each block, or the string itself. */
export function linesOfString(str) {
  return /<[a-z]/i.test(str) ? visibleText(str) : [str.replace(/\s+/g, ' ').trim()].filter(Boolean)
}

/** Every string of a data structure, with the path that reaches it. */
export function stringsOf(value, where = '') {
  if (typeof value === 'string') return [{ where, text: value }]
  if (Array.isArray(value)) return value.flatMap((v, i) => stringsOf(v, `${where}[${i}]`))
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => stringsOf(v, where ? `${where}.${k}` : k))
  return []
}

// The fields of a 2am incident that are the author's own: title, headline, counters and story. The rest (the debrief, the answers, the labels) is read.
const AUTHOR_KEYS = new Set(['chapter', 'em', 'h1', 'lede', 'body'])
const isAuthorField = (where) => AUTHOR_KEYS.has(where) || /^counters\[\d+\]\.(l|v|n)$/.test(where)

/** The author's own strings of the incidents, whole as the page shows them. */
export function authorStrings(incidents) {
  return incidents.flatMap((inc) => stringsOf(inc).filter((s) => isAuthorField(s.where)).map((s) => s.text))
}

/** The problems of the incident texts of the 2am game, read from their source data: { where, line, rule, text }. */
export function checkIncidents(incidents, lists) {
  const out = []
  for (const inc of incidents) {
    for (const { where, text } of stringsOf(inc)) {
      if (isAuthorField(where)) continue
      for (const p of checkLines(linesOfString(text), lists)) out.push({ where: `2am incident ${inc.no} ${where}`, ...p })
    }
  }
  return out
}

/** The markup without its script elements, found by scanning, whatever the case of the tag and whatever follows its name. */
export function withoutScripts(html, to = '') {
  const lower = html.toLowerCase()
  let out = ''
  let i = 0
  for (;;) {
    const open = lower.indexOf('<script', i)
    if (open === -1 || /[a-z0-9-]/.test(lower[open + 7] ?? '')) { if (open !== -1) { out += html.slice(i, open + 7); i = open + 7; continue } out += html.slice(i); return out }
    out += html.slice(i, open) + to
    const close = lower.indexOf('</script', open)
    if (close === -1) return out
    const end = lower.indexOf('>', close)
    i = end === -1 ? html.length : end + 1
  }
}
