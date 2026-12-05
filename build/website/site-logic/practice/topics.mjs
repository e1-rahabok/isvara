// Topic and lens of a quiz question, both taken from the question's main knowledge id in Agent E2's export (R-PRACTICE-002, R-PRACTICE-004, R-E2-036). Plain functions: no React,
// no network, shared by the page, the mastery map, the data check and the tests.

/** The topic: the first three segments of the main knowledge id, for example vsphere/technology/cpu. An id with fewer segments is its own topic. */
export const topicOf = (id) => String(id ?? '').split('/').slice(0, 3).join('/')

const NAMES = {
  cpu: 'CPU', memory: 'Memory', storage: 'Storage', network: 'Network', gpu: 'GPU', cluster: 'Cluster', esxi: 'ESXi host', vm: 'Virtual machine',
  datastore: 'Datastore', 'resource-pool': 'Resource pool', esxtop: 'esxtop',
  'resource-controls': 'Resource controls', 'peak-20-second-metrics': 'Peak 20-second metrics', 'vm-vs-guest-os': 'VM versus Guest OS',
  troubleshooting: 'Guest OS troubleshooting', 'disk-queue': 'Guest OS disk queue', 'sql-server-memory': 'SQL Server memory',
}

/** True when the table of names has the topic (R-PRACTICE-002); the data check lists the topics it lacks, so the author can name them. */
export const topicNamed = (topic) => Object.hasOwn(NAMES, topic.split('/').pop())

/** A reader sees a topic by the last segment of its id, written by the table; a topic not in the table is the last segment with hyphens as spaces and a capital letter. */
export function topicName(topic) {
  const last = topic.split('/').pop() ?? ''
  if (Object.hasOwn(NAMES, last)) return NAMES[last]
  const spaced = last.replace(/-/g, ' ')
  return spaced.charAt(0).toUpperCase() + spaced.slice(1)
}

/** The four lenses, in the order of the table of R-PRACTICE-004; `phrase` completes "how <topic> ...". */
export const LENSES = [
  { id: 'measured', label: 'How it is measured', verb: 'is measured' },
  { id: 'works', label: 'How it works', verb: 'works' },
  { id: 'fails', label: 'How it fails', verb: 'fails' },
  { id: 'managed', label: 'How it is managed', verb: 'is managed' },
]

/** The lens of a main knowledge id, by the table of R-PRACTICE-004 in the order written; the first row that fits wins; any other id has no lens (null). */
export function lensOf(id) {
  const s = String(id ?? '')
  if (s.includes('/metrics/') || s.startsWith('catalog/')) return 'measured'
  if (s.includes('/concepts/') || s.includes('/architecture/')) return 'works'
  if (s.includes('/troubleshooting/')) return 'fails'
  if (s.startsWith('sp5-framework/') || s.includes('/configuration/') || s.includes('/decision-tree/')) return 'managed'
  return null
}

/** "how CPU works", "how CPU is measured": a lens of a topic in a sentence. */
export const lensPhrase = (topic, lens) => `how ${topicName(topic)} ${LENSES.find((l) => l.id === lens)?.verb ?? ''}`.trim()

/** Where a question sits in the quiz: its topic and lens from its main knowledge id; null with no id, which leaves the question out of the quiz (R-PRACTICE-002). */
export const place = (mainKnowledge) => (typeof mainKnowledge === 'string' && mainKnowledge ? { topic: topicOf(mainKnowledge), lens: lensOf(mainKnowledge) } : null)
