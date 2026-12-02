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
  for (const k of Object.keys(lists)) if (!lists[k].length) throw new Error(`the list ${k} is empty or missing in the flagged-phrases file`)
  return lists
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
  { rule: 'the form "not only X but Y"', re: /\bnot\s+only\b[^.!?\n]{1,160}\bbut\b[^.!?\n]*/gi },
]

const NAMED = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘' }
/** Decodes the entities in one pass, so a decoded "&" never starts a second entity. */
const decode = (s) =>
  s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (all, hex, dec, name) => {
    if (hex) return String.fromCodePoint(parseInt(hex, 16))
    if (dec) return String.fromCodePoint(+dec)
    return NAMED[name.toLowerCase()] ?? all
  })

const BLOCKS = new Set(['p', 'div', 'li', 'ul', 'ol', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'section', 'article', 'header', 'footer', 'nav', 'main', 'tr', 'td', 'th', 'table', 'figure', 'figcaption', 'details', 'summary', 'br', 'button', 'label', 'blockquote', 'pre', 'a'])
const HIDDEN = new Set(['script', 'style', 'template', 'noscript'])

/** Walks the markup once and returns the text between the tags, with a newline at each block tag. Hidden elements are skipped. */
function textOf(html, { block = true } = {}) {
  let out = ''
  let hidden = null
  // The Book's own text shown inside another page is marked data-book-text: it is the author's text and is not read (CONSTRAINT-11).
  let book = null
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
      if (m[2].toLowerCase() === book.name) { if (m[1]) { if (--book.depth === 0) book = null } else if (!/\/>$/.test(html.slice(lt, gt + 1))) book.depth++ }
    } else if (m) {
      const name = m[2].toLowerCase()
      if (!m[1] && !hidden && /\sdata-book-text(?=[\s=>/])/.test(html.slice(lt, gt + 1))) book = { name, depth: 1 }
      else if (hidden) { if (m[1] && name === hidden) hidden = null }
      else if (!m[1] && HIDDEN.has(name)) hidden = name
      else if (block && BLOCKS.has(name)) out += '\n'
    }
    i = gt + 1
  }
  return out
}

/** The visible text of an HTML page, one block element for each line. Scripts, styles and templates are dropped. */
export function visibleText(html) {
  const at = html.search(/<body[\s>]/i)
  return decode(textOf(at === -1 ? html : html.slice(at))).split('\n').map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean)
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
  lines.forEach((text, i) => {
    for (const c of compiled) {
      c.re.lastIndex = 0
      const m = c.re.exec(text)
      if (m) problems.push({ line: i + 1, rule: `${c.kind} ${c.pattern}: ${c.advice}`, text: m[0].trim() })
    }
    for (const f of FORMS) {
      f.re.lastIndex = 0
      const m = f.re.exec(text)
      if (m) problems.push({ line: i + 1, rule: f.rule, text: m[0].trim().slice(0, 120) })
    }
  })
  return problems
}

/** Everything the check reads of one HTML page. */
export function checkHtml(html, lists) {
  const lines = visibleText(html)
  const problems = checkLines(lines, lists)
  for (const t of templateLists(html)) {
    const line = lines.findIndex((l) => LABELS.test(l)) + 1
    problems.push({ line, rule: 'three or more list items that begin with Does, Sends or Reads', text: t })
  }
  return problems
}

/** Everything the check reads of one SVG file. */
export function checkSvg(svg, lists) {
  return checkLines(svgText(svg), lists)
}
