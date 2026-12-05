// T-CONTENT-017a: the search index's glossary entries equal the export's at the pinned commit, and the Book's pages are
// unchanged when the pin moves (npm run test:search-terms).
//   Part 1 runs on the snapshot in book/export/: every glossary entry of book/search-terms.json is the export's entry, and the
//   other way round; misreadings and metric names come from the export's records, user-terms rows from its rows.
//   Part 2 takes two fixture exports that differ only in Agent E2's knowledge: the plan writes the same Book files, and
//   a different search-terms file.
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { planTake } from '../build/website/scripts/take-export.mjs'
import { readExport, searchTerms } from '../build/website/scripts/lib/export-reader.mjs'

const sha = (b) => createHash('sha256').update(b).digest('hex')

// Part 1: the snapshot.
const exp = readExport()
const terms = JSON.parse(readFileSync('book/search-terms.json', 'utf8'))
assert.equal(terms.commit, exp.manifest.commit)
assert.deepEqual(terms.glossary.map((g) => g.term), exp.glossary.map((g) => g.term))
assert.deepEqual(terms, searchTerms(exp), 'book/search-terms.json is what the reader makes of the snapshot')
assert.ok(terms.glossary.length > 0 && terms.misreadings.length > 0 && terms.metricNames.length > 0 && terms.userTerms.length > 0)

// Part 2: two fixture exports whose knowledge differs, with the same books.
const COMMIT = 'c'.repeat(40)
const record = (id, guide, fingerprint) => ({
  id, title: id, sections: [{ heading: 'Intro', text: 'x' }], misconceptions: '- "a" → b.', retriever_guide: [guide], technology: [], pillar: [],
  product: [], object: [], layer: [], metric_class: [], related: [], internal_derive: [], images: [], source_path: '', catalog_rows: [],
  fingerprint, changed: '2026-12-01',
})
function fixture(glossaryMeaning) {
  const dir = mkdtempSync(join(tmpdir(), 'fixture-export-'))
  const book = Buffer.from('# PART 1\n\nThe author\'s words.\n')
  const files = {
    'manifest.json': { schema_version: 1, commit: COMMIT, ai_knowledge_records: 1, human_knowledge_records: 1, question_records: 1 },
    'ai-knowledge/records.json': { records: [record('m/one', 'metric-meaning', 'a'.repeat(64))] },
    'ai-knowledge/catalog.json': { 'thresholds-x': { id: 'catalog/x', title: 'X', sections: { kpi: [{ metric: 'M', kb: 'm/one' }] } } },
    'ai-knowledge/glossary.json': { entries: [{ term: 'Demand', meaning: glossaryMeaning, area: 'CPU', also: [], confusable: null, file: '', label: '', invites: '', better: null }] },
    'ai-knowledge/user-terms.json': { rows: [{ id: 'want', match: ['want'], means: 'Demand' }] },
    'questions/records.json': { records: [{
      id: 'L4-001-x', text: '# X\n\n## Prompt\n- A fact.\n\nWhich is correct?\n\n- A. One.\n- B. Two.\n\n## Answers\nA\n',
      options: 2, correct: 1, attachments: 0, scenario_words: 5, longest_option_words: 1, cites_no_file: false,
      knowledge: [{ id: 'm/one', fingerprint: 'a'.repeat(64) }],
    }] },
    'human-knowledge/records.json': { records: [{ name: 'books/part-1.md', fingerprint: sha(book), changed: '2026-12-01' }] },
  }
  for (const [f, data] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), JSON.stringify(data)) }
  mkdirSync(join(dir, 'human-knowledge/books'), { recursive: true })
  writeFileSync(join(dir, 'human-knowledge/books/part-1.md'), book)
  return dir
}
const schemaBytes = readFileSync('book/export/knowledge_export_schema.json')
const a = fixture('What a VM would use.')
const b = fixture('What a VM would use if nothing waited.')
try {
  const pa = planTake(a, schemaBytes, COMMIT)
  const pb = planTake(b, schemaBytes, COMMIT)
  const byPath = (plan) => Object.fromEntries(plan.map((p) => [p.path, p.bytes.toString('utf8')]))
  const A = byPath(pa), B = byPath(pb)
  assert.equal(A['book/books/part-1.md'], B['book/books/part-1.md'], 'the Book is the same when the knowledge moves')
  assert.notEqual(A['book/search-terms.json'], B['book/search-terms.json'], 'search terms follow the export')
  assert.equal(JSON.parse(A['book/search-terms.json']).glossary[0].meaning, 'What a VM would use.')
  assert.equal(JSON.parse(B['book/search-terms.json']).glossary[0].meaning, 'What a VM would use if nothing waited.')
  assert.deepEqual(Object.keys(A).filter((p) => p.startsWith('book/books/')), ['book/books/part-1.md'])
  // An export from another commit than the one asked for is refused.
  assert.throws(() => planTake(a, schemaBytes, 'd'.repeat(40)), /not from/)
} finally { rmSync(a, { recursive: true, force: true }); rmSync(b, { recursive: true, force: true }) }
console.log('test:search-terms: the search terms equal the export, and the Book does not move with the knowledge')
