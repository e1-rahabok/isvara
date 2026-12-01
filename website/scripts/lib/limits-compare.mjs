// R-CONTENT-004: where a page of the Book states a limit that differs from Agent E2's catalog, the author is told.
// Pure: the pages and the catalog rows are passed in. The page is never changed; the author decides which one to correct.

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const ABBREV = /\(([^)]+)\)/g
const CUE = /\b(limit|threshold|above|over|exceeds?|exceeding|more than|greater than|below|under|less than|at least|up to|breach|red|alert)\b/i
const NUMBER = /(\d+(?:\.\d+)?)\s?(%|ms)(?![a-z])/gi
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** The catalog rows that state one number for a named metric: { id, metric, value, unit }. Units: % and ms only. */
export function limitRows(catalog) {
  const rows = []
  for (const [file, sections] of Object.entries(catalog ?? {})) {
    for (const [section, list] of Object.entries(sections ?? {})) {
      if (!Array.isArray(list)) continue
      for (const r of list) {
        if (!r || typeof r.metric !== 'string' || typeof r.value !== 'number') continue
        if (r.unit !== '%' && r.unit !== 'ms') continue
        // 0% and 100% are the ends of a range, not a limit: a row at one of them is not compared.
        if (r.unit === '%' && (r.value === 0 || r.value === 100)) continue
        rows.push({ id: r.id ?? `${file}/${section}`, metric: r.metric, value: r.value, unit: r.unit })
      }
    }
  }
  return rows
}

/** The names a page may use for a metric: its name without the bracketed part, and the bracketed part when it is a word such as KAVG. */
export function namesOf(metric) {
  const base = metric.replace(ABBREV, '').replace(/\s+/g, ' ').trim()
  const abbrevs = [...metric.matchAll(ABBREV)].map((m) => m[1].trim()).filter((a) => /^[A-Za-z][A-Za-z0-9]{2,}$/.test(a))
  return [...new Set([base, ...abbrevs].filter((n) => n.length >= 3))]
}

/** The technical notes of a folder (book/notes), as pages of the Book: { 'notes/<file without .md>': markdown }. A note is the author's text, a page like any other. */
export function noteTexts(dir) {
  const out = {}
  if (!existsSync(dir)) return out
  for (const name of readdirSync(dir).sort()) {
    if (name.endsWith('.md')) out[`notes/${name.slice(0, -3)}`] = readFileSync(join(dir, name), 'utf8')
  }
  return out
}

/**
 * pages: Map or object of { '<book>/<page>': markdown }. rows: limitRows(catalog).
 * Returns [{ page, section, metric, pageNumber, catalogNumber, unit, row }]: a sentence that names the metric and states a limit
 * in the row's unit, where no number of the sentence equals the row's.
 */
export function compareLimits(pages, rows) {
  const out = []
  const seen = new Set()
  const matchers = rows.map((r) => ({ r, re: new RegExp(`(?<![\\w])(${namesOf(r.metric).map(escapeRe).join('|')})(?![\\w])`, 'i') }))
  for (const [page, text] of pages instanceof Map ? pages : Object.entries(pages)) {
    let section = ''
    for (const line of text.split('\n')) {
      const h = /^#{1,6}\s+(.+?)\s*$/.exec(line)
      if (h) { section = h[1].replace(/<[^>]+>/g, '').replace(/[*_`~]/g, '').trim(); continue }
      const plain = line.replace(/<[^>]+>/g, ' ').replace(/[*_`~|]/g, ' ')
      for (const sentence of plain.split(/(?<=[.!?])\s+/)) {
        if (!CUE.test(sentence)) continue
        const numbers = [...sentence.matchAll(NUMBER)].map((m) => ({ n: parseFloat(m[1]), unit: m[2].toLowerCase() }))
        if (!numbers.length) continue
        for (const { r, re } of matchers) {
          if (!re.test(sentence)) continue
          // 0% and 100% are the ends of a range, not a limit.
          const same = numbers.filter((x) => x.unit === r.unit && !(x.unit === '%' && (x.n === 0 || x.n === 100)))
          if (!same.length || same.some((x) => x.n === r.value)) continue
          const key = `${page}|${section}|${r.id}|${same[0].n}`
          if (seen.has(key)) continue
          seen.add(key)
          out.push({ page, section, metric: r.metric, pageNumber: same[0].n, catalogNumber: r.value, unit: r.unit, row: r.id })
        }
      }
    }
  }
  return out
}

export const formatDifference = (d) => `${d.page}, section "${d.section}": ${d.metric}: the page says ${d.pageNumber}${d.unit}, the catalog row ${d.row} says ${d.catalogNumber}${d.unit}`
