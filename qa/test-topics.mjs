// The lens function and the topic names (T-PRACTICE-004b, T-PRACTICE-002a names): npm run test:topics
import assert from 'node:assert/strict'
import { lensOf, topicOf, topicName, topicNamed, lensPhrase } from '../build/website/site-logic/practice/topics.mjs'

// one fixture id for each row of the table of R-PRACTICE-004
const rows = [
  ['vsphere/technology/cpu/metrics/x', 'measured'], ['catalog/x', 'measured'],
  ['vsphere/technology/cpu/concepts/x', 'works'], ['vsphere/architecture/x', 'works'],
  ['guest-os/system/troubleshooting/x', 'fails'],
  ['sp5-framework/x', 'managed'], ['vsphere/x/configuration/y', 'managed'], ['vsphere/x/decision-tree/y', 'managed'],
]
for (const [id, lens] of rows) assert.equal(lensOf(id), lens, id)
// an id that matches no row has no lens
assert.equal(lensOf('vsphere/technology/cpu/glossary/x'), null); assert.equal(lensOf(''), null); assert.equal(lensOf(undefined), null)
// an id that fits two rows takes the first row in the order written
assert.equal(lensOf('vsphere/technology/cpu/metrics/concepts/x'), 'measured')
assert.equal(lensOf('sp5-framework/concepts/x'), 'works')
assert.equal(lensOf('vsphere/x/troubleshooting/configuration/y'), 'fails')
// the topic is the first three segments
assert.equal(topicOf('vsphere/technology/cpu/metrics/virtual-motherboard/latency'), 'vsphere/technology/cpu')
// names by the table; a topic not in the table is its last segment with hyphens as spaces and a capital letter
const names = { cpu: 'CPU', memory: 'Memory', storage: 'Storage', network: 'Network', gpu: 'GPU', cluster: 'Cluster', esxi: 'ESXi host', vm: 'Virtual machine', datastore: 'Datastore', 'resource-pool': 'Resource pool', esxtop: 'esxtop' }
for (const [k, v] of Object.entries(names)) { assert.equal(topicName(`vsphere/technology/${k}`), v); assert.ok(topicNamed(`vsphere/technology/${k}`)) }
const more = { 'vsphere/architecture/resource-controls': 'Resource controls', 'vcf-operations/features/peak-20-second-metrics': 'Peak 20-second metrics', 'vsphere/architecture/vm-vs-guest-os': 'VM versus Guest OS', 'guest-os/system/troubleshooting': 'Guest OS troubleshooting', 'guest-os/storage/disk-queue': 'Guest OS disk queue', 'guest-os/memory/sql-server-memory': 'SQL Server memory' }
for (const [k, v] of Object.entries(more)) { assert.equal(topicName(k), v); assert.ok(topicNamed(k)) }
assert.equal(topicName('vsphere/technology/ha-and-drs'), 'Ha and drs'); assert.ok(!topicNamed('vsphere/technology/ha-and-drs'))
assert.equal(lensPhrase('vsphere/technology/cpu', 'works'), 'how CPU works')
assert.equal(lensPhrase('vsphere/technology/cpu', 'measured'), 'how CPU is measured')
console.log('test-topics: ok')
