// T-DIAGRAM-008d (R-DIAGRAM-008): every flow that the performance Level 1 file names has a page, and a planted missing flow fails and names it.
//   node ../../qa/check-flow-links.mjs
import { level1Content, level1Record, exportRecords } from '../build/website/site-logic/infographics/performanceLevel1.mjs'
import { missingFlows } from '../build/website/site-logic/infographics/performanceLevel1Model.mjs'

const records = exportRecords()
const problems = missingFlows(null, records).map((m) => `the Level 1 box "${m.box}" names the flow ${m.id}, which has no page in the export`)
const named = Object.values(level1Content(level1Record(null, records)).flows).flat()
if (named.length === 0) problems.push('the Level 1 file names no flow in its section Next flow of each box')

// A planted missing flow fails and names the box and the flow.
const planted = JSON.parse(JSON.stringify(level1Record(null, records)))
const section = planted.sections.find((s) => s.heading === 'Next flow of each box')
section.text += '\n- Cluster: `vsphere/object-types/cluster/planted-missing-flow`.'
const got = missingFlows(planted, records)
if (!got.some((m) => m.id.endsWith('planted-missing-flow') && m.box === 'Cluster')) problems.push('a planted missing flow was not reported')

if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1) }
console.log(`check:flow-links: the ${named.length} flows of the Level 1 file all have a page`)
