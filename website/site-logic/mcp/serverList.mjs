// The one list of what the MCP server offers (the table of spec/requirements/mcp.md, section The list). The smoke test
// (R-MCP-012) and the page's check (R-MCP-013) compare themselves with it, and the page draws its groups from it.
// `pending` names the requirement that builds an entry that the server does not offer yet.

export const GROUPS = ['Read the Book', 'Look up terms', 'Ask', 'Score an estate']

export const LIST = [
  { name: 'search_book', kind: 'tool', group: 'Read the Book', model: false, inputs: 'query, kind?, regex?', call: '{ "query": "co-stop" }', sample: 'Up to 10 results. Each has a section ID such as part-3/cpu#cpu-vs-vcpu, a title, a short snippet and a link.' },
  { name: 'read_section', kind: 'tool', group: 'Read the Book', model: false, inputs: 'id, next?', call: '{ "id": "part-3/cpu#cpu-vs-vcpu" }', sample: 'The section as the Book has it, with the path to it and the sections before and after. A long section comes in parts: pass next to read on.' },
  { name: 'list_courses', kind: 'tool', group: 'Read the Book', model: false, inputs: 'none', call: '{}', sample: 'Each topic that has a course, with its name. A course that is still a draft says so.' },
  { name: 'read_course', kind: 'tool', group: 'Read the Book', model: false, inputs: 'topic', call: '{ "topic": "cpu" }', sample: 'The lessons of the course in order, each with the sections and the technical notes to read.' },
  { name: 'site_map', kind: 'tool', group: 'Read the Book', model: false, inputs: 'none', call: '{}', sample: 'Each page of this site, with its address, its name and who it is for.' },
  { name: 'isvara://index', kind: 'resource', group: 'Read the Book', model: false, inputs: 'none', call: 'isvara://index', sample: 'Every section of the Book with its section ID and a link to it.' },
  { name: 'isvara://edition', kind: 'resource', group: 'Read the Book', model: false, inputs: 'none', call: 'isvara://edition', sample: 'The edition of the Book, and the version of Agent E2\'s knowledge this site was built from.' },
  { name: 'isvara://book/{id}', kind: 'template', group: 'Read the Book', model: false, inputs: 'id', call: 'isvara://book/part-3', sample: 'The outline of one Part: each section with its ID, its title and its word count.' },
  { name: 'lookup_term', kind: 'tool', group: 'Look up terms', model: false, inputs: 'word', call: '{ "word": "co-stop" }', sample: 'The glossary entry, the common misreadings and the metric names that match, each with the ID of its knowledge file.' },
  { name: 'read_knowledge', kind: 'tool', group: 'Look up terms', model: false, inputs: 'id, next?', call: '{ "id": "vsphere/technology/cpu/metrics/virtual-motherboard/co-stop" }', sample: 'The knowledge file as Agent E2 reads it, with its fingerprint and a note that it is written for an AI model.' },
  { name: 'isvara://catalog', kind: 'resource', group: 'Look up terms', model: false, inputs: 'none', call: 'isvara://catalog', sample: 'The first page of 40 catalog rows, and how many pages there are. A catalog row is one metric, threshold or object that Agent E2 keeps in a table.' },
  { name: 'isvara://catalog/{page}', kind: 'template', group: 'Look up terms', model: false, inputs: 'page', call: 'isvara://catalog/2', sample: 'One page of 40 catalog rows.' },
  { name: 'ask_isvara', kind: 'tool', group: 'Ask', model: true, inputs: 'question, chapter?', call: '{ "question": "When is CPU ready a problem?" }', sample: 'An answer from Agent E2, with its sources as links to the knowledge files it used. It can take minutes.' },
  { name: 'get_answer', kind: 'tool', group: 'Ask', model: false, inputs: 'handle', call: '{ "handle": "…" }', sample: 'The answer of a question that was still running when ask_isvara returned.', pending: 'R-MCP-007' },
  { name: 'health_check', kind: 'tool', group: 'Score an estate', model: false, inputs: 'vms, period?, source?', call: '{ "vms": [{ "name": "app-01", "cluster": "prod", "cpu_ready": 6.2 }] }', sample: 'The estate score by cluster, the findings, and a link that opens the full report.' },
  { name: 'fleet_view', kind: 'tool', group: 'Score an estate', model: false, inputs: 'vcenters, clusters, hosts, vms, datastores, period?', call: '{ "vms": [{ "name": "app-01", "cluster": "prod", "cpu_ready": 6.2 }] }', sample: 'The estate score for every cluster, and a link that opens the estate in a report.' },
  { name: 'ops_score', kind: 'tool', group: 'Score an estate', model: false, inputs: 'metric, value', call: '{ "metric": "disk_latency", "value": 40 }', sample: 'A score from 0 to 100 and its band for one reading.' },
  { name: 'isvara://thresholds', kind: 'resource', group: 'Score an estate', model: false, inputs: 'none', call: 'isvara://thresholds', sample: 'The four indicators, their thresholds and the way to measure a VM: the 99th percentile of 5-minute averages over a month.' },
  { name: 'score_my_estate', kind: 'prompt', group: 'Score an estate', model: false, inputs: 'period?', call: '{ "period": "last 30 days" }', sample: 'Steps for an agent: read the four counters from VCF Operations as the thresholds resource states, then call health_check.' },
  { name: 'answer_with_citations', kind: 'prompt', group: 'Ask', model: false, inputs: 'question', call: '{ "question": "How do I size a VM?" }', sample: 'Steps for an agent: search the Book, read the sections, then answer with the section addresses.' },
]

/** The entries the server offers now. */
export const OFFERED = LIST.filter((e) => !e.pending)

/** The names of one kind, as the server lists them. */
export const namesOf = (kind, list = OFFERED) => list.filter((e) => e.kind === kind).map((e) => e.name).sort()

/** Words no name may hold, and words only the table's own names may hold (T-MCP-010a). */
export const NEVER = ['exam', 'quiz', 'admin', 'feedback', 'usage']
export const ONLY_THE_TABLES = ['answer', 'score']
export const ALLOWED_WITH_THEM = ['get_answer', 'ops_score', 'score_my_estate', 'answer_with_citations']

/** The word that makes a tool, resource or prompt name one the server keeps out, or null (T-MCP-010a). */
export function forbiddenWord(name) {
  const n = String(name).toLowerCase()
  const never = NEVER.find((w) => n.includes(w))
  if (never) return never
  if (ALLOWED_WITH_THEM.includes(n)) return null
  return ONLY_THE_TABLES.find((w) => n.includes(w)) ?? null
}

/** What differs between two lists of names: what the server lacks and what the list lacks. */
export function compare(offeredNames, expectedNames) {
  const have = new Set(offeredNames)
  const want = new Set(expectedNames)
  return { missing: [...want].filter((n) => !have.has(n)).sort(), extra: [...have].filter((n) => !want.has(n)).sort() }
}
