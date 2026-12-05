// The article check of the knowledge export (R-EXPORT-001, R-EXPORT-002, R-CONTENT-017): npm run check:export, and the first step of npm run build.
//
//   1. The snapshot in book/export/ holds every file of the schema and validates against it; a difference stops the build.
//   2. The schema copy is the one the pin names, and every file the pin lists is the file in the repository (no hand edit).
//   3. The Book's Markdown (book/books/) and the notes (book/notes/) are the bytes Agent E2's records fingerprint.
//   4. The reader asks only for fields the schema names (T-EXPORT-002a), and nothing else reads book/export/.
//   Self-tests first, on fixtures: a record without `fingerprint` stops the build (T-EXPORT-001b); a reader that asks for a field
//   the schema lacks fails and names it (T-EXPORT-002a).
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { loadSchema, validateExport } from './lib/export-schema.mjs'
import { readExport } from './lib/export-reader.mjs'

const sha = (buf) => createHash('sha256').update(buf).digest('hex')

/** Names of fields the schema holds, anywhere. */
export function schemaFields(schema) {
  const names = new Set()
  const walk = (node) => {
    if (!node || typeof node !== 'object') return
    for (const [k, v] of Object.entries(node.properties ?? {})) { names.add(k); walk(v) }
    if (node.items) walk(node.items)
    for (const n of node.anyOf ?? []) walk(n)
    if (node.additionalProperties && typeof node.additionalProperties === 'object') walk(node.additionalProperties)
  }
  for (const def of Object.values(schema.$defs)) walk(def)
  return names
}

/** Fields a reader's source asks for: each `field(x, 'name')`. */
export function fieldsRead(source) {
  return [...source.matchAll(/\bfield\(\s*[\w.\[\]]+\s*,\s*'([\w-]+)'\s*\)/g)].map((m) => m[1])
}

export function unknownFields(source, schema) {
  const known = schemaFields(schema)
  return [...new Set(fieldsRead(source))].filter((f) => !known.has(f))
}

function selfTests(schema) {
  const problems = []
  const record = {
    id: 'a/b', title: 'T', sections: [], misconceptions: '', retriever_guide: ['metric-meaning'], technology: [], pillar: [], product: [],
    object: [], layer: [], metric_class: [], related: [], internal_derive: [], images: [], source_path: '', catalog_rows: [],
    fingerprint: 'a'.repeat(64), changed: '2026-12-01',
  }
  const good = { 'ai-knowledge/records.json': { records: [record] } }
  const only = { files: { 'ai-knowledge/records.json': 'aiRecords' }, $defs: schema.$defs }
  if (validateExport(only, (f) => good[f]).length) problems.push('self-test: a fixture export that matches the schema fails')
  const { fingerprint, ...broken } = record
  const bad = validateExport(only, () => ({ records: [broken] }))
  if (!bad.some((m) => m.includes('a/b') && m.includes('fingerprint'))) problems.push('self-test T-EXPORT-001b: a fixture record without fingerprint did not fail and name the record')
  const unknown = unknownFields("const x = field(r, 'fingerprint'); const y = field(r, 'tier')", schema)
  if (unknown.join() !== 'tier') problems.push('self-test T-EXPORT-002a: a reader of a field the schema lacks did not fail and name it')
  return problems
}

const codeFiles = (dir) => readdirSync(dir).flatMap((n) => {
  if (['node_modules', '.next', 'book', 'public', 'fixtures'].includes(n)) return []
  const p = join(dir, n)
  return statSync(p).isDirectory() ? codeFiles(p) : /\.(m?[jt]sx?|py|json)$/.test(n) ? [p.split('\\').join('/')] : []
})

export function checkExport() {
  const problems = []
  const schema = loadSchema()
  problems.push(...selfTests(schema))
  if (!existsSync('book/export-pin.json')) return [...problems, 'book/export-pin.json: missing; run node scripts/take-export.mjs']
  const pin = JSON.parse(readFileSync('book/export-pin.json', 'utf8'))
  if (!/^[0-9a-f]{40}$/.test(pin.agent_e2_commit ?? '')) problems.push('book/export-pin.json: agent_e2_commit is not a commit')
  if (sha(readFileSync('book/export/knowledge_export_schema.json')) !== pin.schema_sha256) problems.push('book/export/knowledge_export_schema.json: differs from the schema the pin names')
  for (const [file, fingerprint] of Object.entries(pin.files ?? {})) {
    if (!existsSync(file)) problems.push(`${file}: listed by the pin, missing`)
    else if (sha(readFileSync(file)) !== fingerprint) problems.push(`${file}: differs from the export the pin names`)
  }
  let exp
  try { exp = readExport() } catch (e) { problems.push(e.message) }
  if (exp) {
    if (exp.manifest.commit !== pin.agent_e2_commit) problems.push('book/export/manifest.json: written from another commit than the pin names')
    const byName = new Map(exp.humanRecords.map((r) => [r.name, r.fingerprint]))
    for (const [name, want] of byName) {
      const file = name === 'books/books-version.json' ? 'book/books-version.json' : name.startsWith('books/') ? `book/${name}` : `book/notes/${name.startsWith('notes/') ? name.slice(6) : name}`
      if (name === 'books/books.json') continue
      if (!existsSync(file)) problems.push(`${file}: Agent E2 records ${name}; the file is missing`)
      else if (sha(readFileSync(file)) !== want) problems.push(`${file}: differs from Agent E2's record of ${name}`)
    }
  }
  const unknown = unknownFields(readFileSync('scripts/lib/export-reader.mjs', 'utf8'), schema)
  for (const f of unknown) problems.push(`scripts/lib/export-reader.mjs: reads field ${f}, which the schema does not name`)
  const allowed = new Set(['scripts/lib/export-reader.mjs', 'scripts/lib/export-schema.mjs', 'scripts/take-export.mjs', 'scripts/check-export.mjs', '../../qa/test-search-terms.mjs'])
  for (const f of [...codeFiles('.'), ...(existsSync('../../qa') ? codeFiles('../../qa') : [])]) {
    if (allowed.has(f)) continue
    if (/book\/export[\/'"]/.test(readFileSync(f, 'utf8'))) problems.push(`${f}: reads book/export/ outside scripts/lib/export-reader.mjs`)
  }
  return problems
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const problems = checkExport()
  for (const p of problems) console.error('FAIL', p)
  console.log(problems.length ? `check:export: ${problems.length} problem(s)` : 'check:export: the export snapshot matches its schema and its pin')
  process.exit(problems.length ? 1 : 0)
}
