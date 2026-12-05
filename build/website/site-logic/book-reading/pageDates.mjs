// R-CONTENT-008: the dates of the pages. Server and script only (it hashes with node:crypto).
import { createHash } from 'node:crypto'

const sha = (s) => createHash('sha256').update(s).digest('hex')

/**
 * R-CONTENT-008, T-CONTENT-008a: the dates of the pages. `previous` is book/page-dates.json as it was,
 * `pages` is { key: text } for this refresh, `today` is YYYY-MM-DD, `corrections` is the list of page keys the refresh marks a correction.
 * A page whose text hash changed gets `changed: today`, and `corrected: today` when it is in `corrections`.
 * A new page gets `changed: today`. A page whose text did not change keeps both dates.
 */
export function updatePageDates(previous, pages, today, corrections = []) {
  const out = {}
  for (const key of Object.keys(pages).sort()) {
    const hash = sha(pages[key])
    const was = previous[key]
    if (was && was.hash === hash) { out[key] = was; continue }
    const entry = { hash, changed: today }
    if (corrections.includes(key)) entry.corrected = today
    else if (was?.corrected) entry.corrected = was.corrected
    out[key] = entry
  }
  return out
}
