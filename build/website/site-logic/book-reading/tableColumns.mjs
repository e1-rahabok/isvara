// Column widths of a table in the Book (R-CONTENT-033). The browser's own layout gave one column too little room, so its short label wrapped
// to three lines, and left another column half empty. The widths are set from the text of each column instead:
//   - the first column, when it holds short labels, takes 16 to 26 percent, about the length of its longest label;
//   - the other columns share the rest in proportion to the length of their text (to the power 0.75, so a very long column does not squeeze the others),
//     and none goes under 10 percent;
//   - the table is never narrower than 6.5rem a column, and no column is under 5rem wide, so a phone scrolls the table inside its box
//     instead of squeezing a column until a word breaks in the middle.
// A table of one column, of more than 8, or with no row is left to the browser.

const MAX_COLUMNS = 8
const LABEL_LENGTH = 40
const LONGEST = 120

const isCell = (n) => n.type === 'element' && (n.tagName === 'td' || n.tagName === 'th')
const kids = (n) => (n.children ?? []).filter((c) => c.type === 'element')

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
  for (const row of rows) {
    let c = 0
    for (const cell of kids(row).filter(isCell)) {
      while ((taken[c] ?? 0) > 0) c++
      const span = num(cell.properties?.colSpan ?? cell.properties?.colspan)
      const down = num(cell.properties?.rowSpan ?? cell.properties?.rowspan)
      for (let k = 0; k < span; k++) taken[c + k] = down
      if (span === 1) lengths[c] = Math.max(lengths[c] ?? 0, Math.min(textLength(cell), LONGEST))
      else for (let k = 0; k < span; k++) lengths[c + k] = lengths[c + k] ?? 0
      c += span
    }
    for (let k = 0; k < taken.length; k++) if (taken[k] > 0) taken[k]--
  }
  return { rows: rows.length, lengths: Array.from({ length: Math.max(lengths.length, taken.length) }, (_, i) => lengths[i] ?? 0) }
}

/** { widths: percent of each column, minRem } or null when the browser should lay the table out. */
export function columnWidths(table) {
  const { rows, lengths } = columnLengths(table)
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
  // Nobody under 10 percent: lift the narrow ones and take the difference from the widest.
  for (let guard = 0; guard < n; guard++) {
    const low = shares.findIndex((s) => s < 10 - 1e-9)
    if (low < 0) break
    const widest = shares.indexOf(Math.max(...shares))
    const give = 10 - shares[low]
    shares[low] = 10
    shares[widest] -= give
  }
  const widths = [head, ...shares].map((w) => Math.round(w * 10) / 10)
  const drift = Math.round((100 - widths.reduce((a, b) => a + b, 0)) * 10) / 10
  widths[widths.length - 1] = Math.round((widths[widths.length - 1] + drift) * 10) / 10
  const narrowest = Math.min(...widths)
  return { widths, minRem: Math.round(Math.min(60, Math.max(n * 6.5, 5 / (narrowest / 100))) * 10) / 10 }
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
