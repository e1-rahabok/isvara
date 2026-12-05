// The one reader of Agent E2's knowledge export in isvara's build (R-EXPORT-002, R-CONTENT-017). It reads the snapshot in
// book/export/, validates it against the schema first, and takes only fields the schema names. Every field is read through
// `field(record, 'name')`; scripts/check-export.mjs finds each name in this file and fails when the schema lacks it.
import { readFileSync } from 'node:fs'
import { loadSchema, validateExport } from './export-schema.mjs'

export const EXPORT_DIR = 'book/export'

export function field(record, name) {
  return record[name]
}

/** The snapshot of the export, validated. Throws with every difference when the snapshot differs from the schema. */
export function readExport(dir = EXPORT_DIR, schemaPath = `${dir}/knowledge_export_schema.json`) {
  const schema = loadSchema(schemaPath)
  const read = (file) => {
    try { return JSON.parse(readFileSync(`${dir}/${file}`, 'utf8')) } catch (e) { if (e.code === 'ENOENT') return undefined; throw e }
  }
  const problems = validateExport(schema, read)
  if (problems.length) throw new Error(`the export differs from its schema:\n  ${problems.join('\n  ')}`)
  return {
    manifest: read('manifest.json'),
    records: read('ai-knowledge/records.json').records,
    catalog: read('ai-knowledge/catalog.json'),
    glossary: read('ai-knowledge/glossary.json').entries,
    userTerms: read('ai-knowledge/user-terms.json').rows,
    humanRecords: read('human-knowledge/records.json').records,
    questions: read('questions/records.json').records,
  }
}

/** What search and the tools read from the export (R-CONTENT-017): the glossary, the misreadings, the metric names,
 *  the user-terms rows and the catalog numbers. Nothing here is a page of the Book. */
export function searchTerms(exp) {
  return {
    commit: field(exp.manifest, 'commit'),
    glossary: exp.glossary.map((g) => ({
      term: field(g, 'term'), meaning: field(g, 'meaning'), also: field(g, 'also'), file: field(g, 'file'),
    })),
    misreadings: exp.records
      .filter((r) => field(r, 'misconceptions') !== '')
      .map((r) => ({ id: field(r, 'id'), title: field(r, 'title'), text: field(r, 'misconceptions') })),
    metricNames: exp.records
      .filter((r) => field(r, 'retriever_guide').includes('metric-meaning'))
      .map((r) => ({ id: field(r, 'id'), title: field(r, 'title') })),
    userTerms: exp.userTerms.map((t) => ({ id: field(t, 'id'), match: field(t, 'match'), means: field(t, 'means') })),
    catalog: Object.fromEntries(Object.entries(exp.catalog).map(([name, doc]) => [name, field(doc, 'sections')])),
  }
}
