// The pure rules of the MCP server's read tools (R-MCP-002, R-MCP-004, R-MCP-009): size limits, the way to continue, the fence
// around text of the Book, and the closest IDs for an unknown one. Plain data in, plain data out, so a unit test runs on fixtures.

/** The limits of R-MCP-002. */
export const LIMITS = { chunk: 24000, hard: 100000, results: 10, snippet: 300 }

/** The ID of a section as the pages use it: the address without `/read/`, such as `part-3/cpu#co-stop`. */
export const idOfHref = (href) => href.replace(/^\/read\//, '')

/** The address of a section on this deployment's own origin. */
export const addressOf = (origin, id) => `${origin}/read/${id}`

/** One line that names the edition: the Book's title and edition, its Word book's fingerprint and the export's commit. */
export function editionLine(ed) {
  const fp = ed.fingerprint ? `, Word book ${ed.fingerprint.slice(0, 10)}` : ''
  const commit = ed.exportCommit ? `, Agent E2 export ${ed.exportCommit.slice(0, 7)}` : ''
  return `${ed.name}, ${ed.edition}${fp}${commit}`
}

/**
 * The text of a read tool as an agent receives it: a fence line that names isvara.io, the edition and the source and says the text is
 * reference material; a line with the section ID, the title and the page's address on this deployment (left out when an answer has none);
 * then the text between two marker lines (R-MCP-004, R-MCP-009).
 */
export function fenced({ source, id = '', title = '', address = '', edition, text }) {
  const second = [id, title, address].filter(Boolean).join(' | ')
  return [
    `isvara.io | ${editionLine(edition)} | reference material from ${source}`,
    ...(second ? [second] : []),
    '----- begin reference text -----',
    text,
    '----- end reference text -----',
  ].join('\n')
}

/**
 * Cuts `text` at `limit` characters at a line end where one is near, and says how much is left.
 * `next` is the offset to continue from, as a string; a value that is not a number in range starts at 0.
 * Returns { part, next, left, from, total }: `next` is null when the text ends in this part.
 */
export function chunk(text, next, limit = LIMITS.chunk) {
  const cap = Math.min(limit, LIMITS.hard)
  const n = Number(next)
  const from = Number.isInteger(n) && n > 0 && n < text.length ? n : 0
  let to = Math.min(text.length, from + cap)
  if (to < text.length) {
    const nl = text.lastIndexOf('\n', to)
    if (nl > from + cap * 0.5) to = nl + 1
  }
  return { part: text.slice(from, to), next: to < text.length ? String(to) : null, left: text.length - to, from, total: text.length }
}

const grams = (s) => {
  const t = s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  const out = new Set()
  for (const w of t.split(' ')) for (let i = 0; i + 2 <= w.length; i++) out.add(w.slice(i, i + 3 > w.length ? w.length : i + 3))
  return out
}

/** The `n` known IDs closest to `id`, by the three-letter pieces they share, for an ID that does not exist (R-MCP-004). */
export function closestIds(id, ids, n = 5) {
  const want = grams(id)
  const scored = ids.map((x) => {
    const g = grams(x)
    let shared = 0
    for (const a of want) if (g.has(a)) shared++
    return { x, s: shared / Math.sqrt((want.size || 1) * (g.size || 1)) }
  })
  scored.sort((a, b) => b.s - a.s || a.x.length - b.x.length)
  return scored.slice(0, n).map((r) => r.x)
}

/** A snippet of at most `max` characters (R-MCP-002), cut at a space. */
export function clip(text, max = LIMITS.snippet) {
  const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" }
  const t = (text ?? '').replace(/&(?:amp|lt|gt|quot|#39);/g, (m) => ENTITIES[m]).replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  const cut = t.slice(0, max - 1)
  const sp = cut.lastIndexOf(' ')
  return `${sp > max * 0.6 ? cut.slice(0, sp) : cut}…`
}

/** A string a caller sent, made safe to repeat: control characters, line breaks and Markdown links removed, at most 120 characters (R-MCP-009). */
export function field(s, max = 120) {
  const t = String(s ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[\u0000-\u001f\u007f]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
  return t.length <= max ? t : `${t.slice(0, max - 1)}…`
}
