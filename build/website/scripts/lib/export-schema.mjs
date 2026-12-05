// The schema of Agent E2's knowledge export (contract C4) and the validator both sides run (R-EXPORT-001).
// The schema file is the workspace's contract-checks/knowledge_export_schema.json; build/website/book/export/ holds a copy, and the
// workspace's check C4 fails when the copy differs. The keywords read here are the subset the Python check reads too:
// type, enum, pattern, minLength, minItems, required, properties, additionalProperties (false or a schema), items, anyOf, $ref.
import { readFileSync } from 'node:fs'

export const SCHEMA_PATH = 'book/export/knowledge_export_schema.json'

export function loadSchema(path = SCHEMA_PATH) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

const typeOk = (value, name) => {
  switch (name) {
    case 'string': return typeof value === 'string'
    case 'integer': return Number.isInteger(value)
    case 'number': return typeof value === 'number'
    case 'boolean': return typeof value === 'boolean'
    case 'array': return Array.isArray(value)
    case 'object': return value !== null && typeof value === 'object' && !Array.isArray(value)
    case 'null': return value === null
    default: return false
  }
}

/** One message per difference, each with its path (`$.records[3].fingerprint`). */
export function validate(value, node, defs, where = '$') {
  if (node.$ref) return validate(value, defs[node.$ref.split('/').pop()], defs, where)
  if (node.anyOf) {
    const trials = node.anyOf.map((n) => validate(value, n, defs, where))
    return trials.some((t) => t.length === 0) ? [] : [`${where}: matches none of the allowed shapes`]
  }
  const out = []
  if (node.type && !typeOk(value, node.type)) return [`${where}: expected ${node.type}, found ${value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value}`]
  if (node.enum && !node.enum.includes(value)) out.push(`${where}: ${JSON.stringify(value)} is not one of ${JSON.stringify(node.enum)}`)
  if (typeof value === 'string') {
    if (node.pattern && !new RegExp(node.pattern).test(value)) out.push(`${where}: ${JSON.stringify(value)} does not match ${node.pattern}`)
    if (node.minLength !== undefined && value.length < node.minLength) out.push(`${where}: shorter than ${node.minLength}`)
  }
  if (Array.isArray(value)) {
    if (node.minItems !== undefined && value.length < node.minItems) out.push(`${where}: fewer than ${node.minItems} items`)
    if (node.items) value.forEach((item, i) => out.push(...validate(item, node.items, defs, `${where}[${i}]`)))
  }
  if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
    for (const key of node.required ?? []) if (!(key in value)) out.push(`${where}: missing field ${key}`)
    const props = node.properties ?? {}
    const extra = node.additionalProperties ?? true
    for (const [key, sub] of Object.entries(value)) {
      if (key in props) out.push(...validate(sub, props[key], defs, `${where}.${key}`))
      else if (extra === false) out.push(`${where}: field ${key} is not in the schema`)
      else if (typeof extra === 'object') out.push(...validate(sub, extra, defs, `${where}.${key}`))
    }
  }
  return out
}

/** Name the record a `$.records[i]...` message belongs to, by its id or name. */
export function labelled(data, file, message) {
  const m = /^\$\.records\[(\d+)\]/.exec(message)
  if (m && data && Array.isArray(data.records)) {
    const rec = data.records[Number(m[1])]
    const ident = rec && (rec.id ?? rec.name)
    if (ident) return `${file}: record ${ident}: ${message.slice(m[0].length).replace(/^\./, '') || 'record'}`
  }
  return `${file}: ${message}`
}

/** Every file of the export folder against its definition. `read(file)` returns the parsed JSON of a file or undefined. */
export function validateExport(schema, read) {
  const problems = []
  for (const [file, root] of Object.entries(schema.files)) {
    let data
    try { data = read(file) } catch (e) { problems.push(`${file}: not readable (${e.message})`); continue }
    if (data === undefined) { problems.push(`${file}: missing from the export`); continue }
    for (const msg of validate(data, schema.$defs[root], schema.$defs)) {
      const m = /^(\$[^:]*): (.*)$/.exec(msg)
      problems.push(m ? labelled(data, file, `${m[1]}: ${m[2]}`) : `${file}: ${msg}`)
    }
  }
  return problems
}
