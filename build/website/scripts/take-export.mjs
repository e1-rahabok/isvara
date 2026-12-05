// Take Agent E2's knowledge export at one commit into this repository (R-E2-027, R-EXPORT-001, R-CONTENT-017, DESIGN-37).
//
//   node scripts/take-export.mjs [--from ../../agent-e2] [--schema ../../private-cloud-workspace/contract-checks/knowledge_export_schema.json]
//
// Runs agent-e2's export tool on a clean clone, validates the result against the workspace's schema, and writes:
//   book/books/<book>.md        the author's Word books as Agent E2 converts them (byte copies; the Book reads these files)
//   book/books-version.json     the fingerprint of the Word file each came from
//   book/notes/...              the author's technical notes, with their evidence under book/notes/evidence/
//   book/export/...             the manifest, a copy of the schema, the records, the catalog, the glossary, the user-terms rows and the questions
//   book/search-terms.json      what search and the tools read from the export (R-CONTENT-017)
//   book/export-pin.json        the agent-e2 commit, the schema's fingerprint and the fingerprint of each file written
// The build never reaches agent-e2: Vercel reads only this repository (no token). scripts/check-export.mjs checks the pin.
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { readExport, searchTerms } from './lib/export-reader.mjs'
import { validateExport, validate } from './lib/export-schema.mjs'

const sha = (buf) => createHash('sha256').update(buf).digest('hex')

/** The files to write for an export folder: [{ path, bytes }] relative to build/website/. Pure: nothing is written. */
export function planTake(exportDir, schemaBytes, commit) {
  const schema = JSON.parse(schemaBytes.toString('utf8'))
  const read = (file) => JSON.parse(readFileSync(join(exportDir, file), 'utf8'))
  const problems = validateExport(schema, (f) => read(f))
  if (problems.length) throw new Error(`the export differs from the schema:\n  ${problems.join('\n  ')}`)
  const manifest = read('manifest.json')
  if (manifest.commit !== commit) throw new Error(`the export was written from ${manifest.commit}, not from ${commit}`)
  const plan = []
  const put = (path, bytes) => plan.push({ path, bytes: Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes) })
  const human = read('human-knowledge/records.json').records
  for (const r of human) {
    const bytes = readFileSync(join(exportDir, 'human-knowledge', r.name))
    if (sha(bytes) !== r.fingerprint) throw new Error(`human-knowledge/${r.name} differs from its record`)
    if (/^books\/[a-z0-9-]+\.md$/.test(r.name)) put(`book/books/${r.name.slice('books/'.length)}`, bytes)
    else if (r.name === 'books/books-version.json') put('book/books-version.json', bytes)
    else if (r.name.startsWith('notes/')) put(`book/notes/${r.name.slice('notes/'.length)}`, bytes)
    else if (r.name.startsWith('evidence/')) put(`book/notes/${r.name}`, bytes)
    // books/books.json is Agent E2's own list of the books; isvara keeps its own book/books.json with the site's names.
  }
  for (const f of ['manifest.json', 'ai-knowledge/records.json', 'ai-knowledge/catalog.json', 'ai-knowledge/glossary.json',
    'ai-knowledge/user-terms.json', 'human-knowledge/records.json', 'questions/records.json']) put(`book/export/${f}`, readFileSync(join(exportDir, f)))
  put('book/export/knowledge_export_schema.json', schemaBytes)
  const terms = JSON.stringify(searchTermsOf(exportDir, schemaBytes), null, 1) + '\n'
  put('book/search-terms.json', terms)
  const files = Object.fromEntries(plan.map((p) => [p.path, sha(p.bytes)]))
  put('book/export-pin.json', JSON.stringify({ agent_e2_commit: commit, schema_sha256: sha(schemaBytes), files }, null, 1) + '\n')
  return plan
}

function searchTermsOf(exportDir, schemaBytes) {
  const tmp = mkdtempSync(join(tmpdir(), 'export-'))
  try {
    for (const f of ['manifest.json', 'ai-knowledge/records.json', 'ai-knowledge/catalog.json', 'ai-knowledge/glossary.json',
      'ai-knowledge/user-terms.json', 'human-knowledge/records.json', 'questions/records.json']) {
      mkdirSync(dirname(join(tmp, f)), { recursive: true })
      writeFileSync(join(tmp, f), readFileSync(join(exportDir, f)))
    }
    writeFileSync(join(tmp, 'knowledge_export_schema.json'), schemaBytes)
    return searchTerms(readExport(tmp))
  } finally { rmSync(tmp, { recursive: true, force: true }) }
}

/** Write a plan under `root`; the notes folder is rebuilt so a note Agent E2 dropped leaves. */
export function applyPlan(plan, root = '.') {
  rmSync(join(root, 'book/notes'), { recursive: true, force: true })
  for (const { path, bytes } of plan) {
    mkdirSync(dirname(join(root, path)), { recursive: true })
    writeFileSync(join(root, path), bytes)
  }
}

function main() {
  const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : dflt }
  const from = arg('--from', '../../../agent-e2')
  const schemaFile = arg('--schema', '../../../private-cloud-workspace/contract-checks/knowledge_export_schema.json')
  const git = (...a) => execFileSync('git', ['-C', from, ...a], { encoding: 'utf8' }).trim()
  if (git('status', '--porcelain')) throw new Error(`${from} has changes that are not committed: the export must come from one commit`)
  const commit = git('rev-parse', 'HEAD')
  const out = mkdtempSync(join(tmpdir(), 'agent-e2-export-'))
  try {
    execFileSync('python3', ['project/tools/knowledge_export.py', '--out', out], { cwd: from, stdio: 'inherit' })
    const plan = planTake(out, readFileSync(schemaFile), commit)
    applyPlan(plan)
    console.log(`took the export of agent-e2 ${commit.slice(0, 12)}: ${plan.length} files written`)
  } finally { rmSync(out, { recursive: true, force: true }) }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main()
export { validate }
