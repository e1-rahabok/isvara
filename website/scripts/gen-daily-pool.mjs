// Builds book/daily-pool.json, the pool of the daily question (R-PRACTICE-006), from the misconception lines of Agent E2's
// knowledge files (R-PRACTICE-003). Each line of a file reads `- "what people say" → what is right`. A question quotes the
// saying and offers four readings: the right one, and three taken from other files of the same technology. No sentence is
// written here, and no fact is added: every option is a line of a file, with the file's name and fingerprint kept beside it.
// The file is fixed (one question for each of the files that have such a line), so the question of a day never depends on the build.
//   node scripts/gen-daily-pool.mjs            writes the file
//   node scripts/gen-daily-pool.mjs --check    fails and names the files that changed, or no longer exist, since the pool was written
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { field, readExport } from './lib/export-reader.mjs'

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined }
export const OUT = arg('--pool') ?? 'book/daily-pool.json'
const hash = (s) => createHash('sha1').update(s).digest('hex')
// A product name that starts with a lower-case letter (vSphere, vCenter) keeps it.
const upper = (s) => (/^v[A-Z]/.test(s) ? s : s.charAt(0).toUpperCase() + s.slice(1))
// A reading that leans on the saying ("It is weighted by command count.") cannot stand as an option beside others.
const LEANS = /^(wrong|correct|right|it|its|they|their|this|that|these|those|both|each|the same|same|only|no|not|yes|then|so|because|but|and|or|check|read|see|use|plan|look|keep|do not|don't|never|always)\b/i
const PAIR = /^- "(.+?)"\s*(?:→|->)\s*(.+)$/

/** The saying and the right reading of each misconception line of a record. */
export function pairsOf(text) {
  return text.split('\n').map((l) => PAIR.exec(l.trim())).filter(Boolean).map((m) => ({ claim: m[1].trim(), right: m[2].trim() }))
}

/** Questions from the export's records. Pure: the same export gives the same pool. */
export function buildPool(records) {
  const rows = []
  for (const r of records) {
    const id = field(r, 'id')
    const pairs = pairsOf(field(r, 'misconceptions') ?? '').filter((p) => p.claim.length >= 12 && p.claim.length <= 150 && p.right.length >= 40 && p.right.length <= 220 && !LEANS.test(p.right) && !/[`]|\b[a-z0-9-]+\/[a-z0-9-]+\/|^example/i.test(p.right) && !/[`]/.test(p.claim))
    if (pairs.length === 0) continue
    // One question for each file: the first saying that fits.
    rows.push({ id, title: field(r, 'title'), fingerprint: field(r, 'fingerprint'), technology: [...(field(r, 'technology') ?? [])].sort().join(','), ...pairs[0] })
  }
  const byHash = [...rows].sort((a, b) => hash(a.id).localeCompare(hash(b.id)))
  // How often each file's reading is offered as a wrong option: no reading may be offered so often that a visitor learns to drop it.
  const used = new Map()
  const MOST = 6
  return byHash.map((row) => {
    // Wrong options: readings of other files, the same technology first, never the same folder, never the same text, in a fixed order.
    const seg = (o) => o.id.split('/').slice(0, 3).join('/')
    const shares = (o) => o.technology.split(',').some((t) => t && row.technology.split(',').includes(t))
    // A file of the same folder may say something true of the same saying, so its readings are never offered as wrong.
    const others = byHash.filter((o) => seg(o) !== seg(row) && o.right.toLowerCase() !== row.right.toLowerCase())
    const rank = (o) => (o.technology === row.technology ? 0 : shares(o) ? 1 : 2)
    const wrong = [...others]
      .filter((o) => (used.get(o.id) ?? 0) < MOST)
      .sort((a, b) => rank(a) - rank(b) || (used.get(a.id) ?? 0) - (used.get(b.id) ?? 0) || hash(row.id + a.id).localeCompare(hash(row.id + b.id)))
      .slice(0, 3)
    for (const w of wrong) used.set(w.id, (used.get(w.id) ?? 0) + 1)
    const options = [{ text: upper(row.right), right: true, file: row.id }, ...wrong.map((w) => ({ text: upper(w.right), right: false, file: w.id }))]
      .sort((a, b) => hash(row.id + a.text).localeCompare(hash(row.id + b.text)))
    return {
      id: row.id,
      title: row.title,
      claim: row.claim,
      options: options.map((o) => o.text),
      answer: options.findIndex((o) => o.right),
      files: [...new Set([row.id, ...wrong.map((w) => w.id)])].map((f) => ({ id: f, fingerprint: byHash.find((b) => b.id === f).fingerprint })),
    }
  })
}

const main = () => {
  const pool = buildPool(readExport(arg('--export')).records)
  const text = JSON.stringify(pool, null, 1) + '\n'
  if (process.argv.includes('--check')) {
    if (!existsSync(OUT)) { console.error(`${OUT} is missing: run node scripts/gen-daily-pool.mjs`); process.exit(1) }
    const old = JSON.parse(readFileSync(OUT, 'utf8'))
    const now = readExport(arg('--export')).records
    const fp = new Map(now.map((r) => [field(r, 'id'), field(r, 'fingerprint')]))
    const problems = []
    for (const q of old) for (const f of q.files) {
      if (!fp.has(f.id)) problems.push(`question "${q.id}": file "${f.id}" no longer exists`)
      else if (fp.get(f.id) !== f.fingerprint) problems.push(`question "${q.id}": file "${f.id}" has changed`)
    }
    if (problems.length === 0 && readFileSync(OUT, 'utf8') !== text) problems.push(`${OUT} differs from the export: run node scripts/gen-daily-pool.mjs`)
    if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
    console.log(`daily pool: ${old.length} questions, every file they cite is unchanged.`)
  } else {
    writeFileSync(OUT, text)
    console.log(`${OUT}: ${pool.length} questions written.`)
  }
}
if (import.meta.url === `file://${process.argv[1]}`) main()
