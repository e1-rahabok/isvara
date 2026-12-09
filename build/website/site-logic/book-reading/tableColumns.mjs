// Column widths of a table in the Book (R-CONTENT-032). The browser's own layout gave one column too little room, so its short label wrapped
// to three lines, and left another column half empty. The widths are set from the text of each column instead:
//   - the first column, when it holds short labels, takes 16 to 26 percent, about the length of its longest label;
//   - the other columns share the rest in proportion to the length of their text (to the power 0.75, so a very long column does not squeeze the others),
//     and none goes under 10 percent;
//   - no column is narrower than its longest word, and the table is never narrower than 6.5rem a column, so a phone scrolls the table
//     inside its box instead of squeezing a column until a word breaks in the middle.
// A table of one column, of more than 8, or with no row is left to the browser.

const MAX_COLUMNS = 8
const LABEL_LENGTH = 40
const LONGEST = 120
const CHAR_PX = 9 // a letter of the Book's table text in bold, the widest it gets
const CAP_PX = 10.5 // a capital, a digit or a sign
const WORD_CAP_PX = 270 // a word longer than this (a file path) cannot be kept whole and wraps
const LIST_PX = 66 // the indent and the marker of a list inside a cell
const PAD_PX = 24 // padding of a cell on a desktop, a little over
const PHONE_PAD_PX = 18
const TEXT_PX = 800

const isCell = (n) => n.type === 'element' && (n.tagName === 'td' || n.tagName === 'th')
const kids = (n) => (n.children ?? []).filter((c) => c.type === 'element')

/** The letters of the longest word under a node: a column must be wide enough for it, or the word breaks in the middle. */
const hasList = (n) => n.type === 'element' && (['ul', 'ol'].includes(n.tagName) || (n.children ?? []).some(hasList))
/** Pixels the longest word under a node needs, with the indent of a list it sits in. */
function wordPx(node) {
  return longestWord(node) + (hasList(node) ? LIST_PX : 0)
}

function longestWord(node) {
  const text = (n) => (n.type === 'text' ? n.value : (n.children ?? []).map(text).join(' '))
  const px = (w) => [...w.replace(/\u00ad/g, '')].reduce((n, ch) => n + (/[A-Z0-9%_\\/]/.test(ch) ? CAP_PX : CHAR_PX), 0)
  return Math.min(WORD_CAP_PX, Math.max(0, ...text(node).split(/\s+/).map(px)))
}

function textLength(node) {
  if (node.type === 'text') return node.value.replace(/\s+/g, ' ').length
  return (node.children ?? []).reduce((n, c) => n + textLength(c), 0)
}

/** The rows of the table's own body: `thead`, `tbody` and `tfoot` rows, never a nested table's. */
function rowsOf(table) {
  const rows = []
  for (const k of kids(table)) {
    if (k.tagName === 'tr') rows.push(k)
    else if (['thead', 'tbody', 'tfoot'].includes(k.tagName)) rows.push(...kids(k).filter((r) => r.tagName === 'tr'))
  }
  return rows
}

const num = (v) => { const n = parseInt(Array.isArray(v) ? v[0] : v, 10); return n > 0 ? n : 1 }

/** The longest text in each grid column, counting only cells that sit in one column. */
export function columnLengths(table) {
  const rows = rowsOf(table)
  const taken = [] // taken[c] = rows still covered by a rowspan in column c
  const lengths = []
  const words = []
  for (const row of rows) {
    let c = 0
    for (const cell of kids(row).filter(isCell)) {
      while ((taken[c] ?? 0) > 0) c++
      const span = num(cell.properties?.colSpan ?? cell.properties?.colspan)
      const down = num(cell.properties?.rowSpan ?? cell.properties?.rowspan)
      for (let k = 0; k < span; k++) taken[c + k] = down
      if (span === 1) {
        lengths[c] = Math.max(lengths[c] ?? 0, Math.min(textLength(cell), LONGEST))
        words[c] = Math.max(words[c] ?? 0, wordPx(cell))
      }
      else for (let k = 0; k < span; k++) lengths[c + k] = lengths[c + k] ?? 0
      c += span
    }
    for (let k = 0; k < taken.length; k++) if (taken[k] > 0) taken[k]--
  }
  const n = Math.max(lengths.length, taken.length)
  return { rows: rows.length, lengths: Array.from({ length: n }, (_, i) => lengths[i] ?? 0), words: Array.from({ length: n }, (_, i) => words[i] ?? 0) }
}

/** { widths: percent of each column, minRem } or null when the browser should lay the table out. */
export function columnWidths(table) {
  const { rows, lengths, words } = columnLengths(table)
  const n = lengths.length
  if (!rows || n < 2 || n > MAX_COLUMNS) return null
  const first = lengths[0]
  const rest = lengths.slice(1).map((l) => Math.max(l, 8) ** 0.75)
  let head
  if (first <= LABEL_LENGTH) head = Math.min(26, Math.max(16, 3.2 + first * 0.9))
  else head = Math.max(10, (Math.min(first, LONGEST) ** 0.75 / (Math.min(first, LONGEST) ** 0.75 + rest.reduce((a, b) => a + b, 0))) * 100)
  const room = 100 - head
  const total = rest.reduce((a, b) => a + b, 0)
  let shares = rest.map((w) => (w / total) * room)
  // Nobody under 10 percent, and each column wide enough for its longest word on a text of 800 px: lift the narrow ones, take from the widest.
  const floors = [head, ...shares].map((_, i) => Math.max(i === 0 ? 0 : 10, ((words[i] + PAD_PX) / TEXT_PX) * 100))
  const all = [head, ...shares]
  for (let guard = 0; guard < n * 2; guard++) {
    const low = all.findIndex((w, i) => w < floors[i] - 1e-9)
    if (low < 0) break
    const donors = all.map((w, i) => (w - floors[i] > 0.5 ? i : -1)).filter((i) => i >= 0)
    if (!donors.length) break
    const widest = donors.reduce((a, b) => (all[a] - floors[a] >= all[b] - floors[b] ? a : b))
    const give = Math.min(floors[low] - all[low], all[widest] - floors[widest])
    all[low] += give
    all[widest] -= give
  }
  const widths = all.map((w) => Math.round(w * 10) / 10)
  const drift = Math.round((100 - widths.reduce((a, b) => a + b, 0)) * 10) / 10
  widths[widths.length - 1] = Math.round((widths[widths.length - 1] + drift) * 10) / 10
  // The least width of the table: every column holds its longest word, on a phone's padding of 16 px.
  const need = widths.map((w, i) => (((words[i] + PHONE_PAD_PX) / (w / 100)) / 16))
  return { widths, minRem: Math.round(Math.min(80, Math.max(n * 6.5, ...need)) * 10) / 10 }
}

/** Put the widths on a hast table: a `colgroup` first, a class and the least width. */
export function sizeTable(table) {
  const sized = columnWidths(table)
  if (!sized || kids(table).some((k) => k.tagName === 'colgroup')) return
  const cols = sized.widths.map((w) => ({ type: 'element', tagName: 'col', properties: { style: `width:${w}%` }, children: [] }))
  table.children.unshift({ type: 'element', tagName: 'colgroup', properties: {}, children: cols })
  const cls = table.properties?.className
  table.properties = {
    ...(table.properties ?? {}),
    className: [...(Array.isArray(cls) ? cls : cls ? [cls] : []), 'prose-sized'],
    style: `min-width:${sized.minRem}rem;${table.properties?.style ?? ''}`,
  }
}
