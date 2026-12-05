// T-DIAGRAM-003d (R-DIAGRAM-003): the review times (Live, Daily, Weekly, Monthly) of the cadence drawing and the pillar names of the pillar drawing, stored in
// site-logic/infographics/facts.json, equal Agent E2's knowledge in the export at the pinned commit.
//   node ../../qa/check-diagram-facts.mjs     the real facts against the export, then a planted wrong time, which must fail
import { readFileSync } from 'node:fs'
import { readExport, field } from '../build/website/scripts/lib/export-reader.mjs'

const TIMES = { live: /noc live screen[^\n]*?\babout\s+(\d+)\s+(\w+)/i, daily: /daily check[^\n]*?\babout\s+(\d+)\s+(\w+)/i, weekly: /weekly check[^\n]*?\babout\s+(\d+)\s+(\w+)/i, monthly: /monthly review[^\n]*?\babout\s+(\d+)\s+(\w+)/i }

/** What the export says: the three review times and the five pillars, or the problems that stop it being read. */
export function factsOfExport(records) {
  const problems = []
  const section = (id, heading) => {
    const r = records.find((x) => field(x, 'id') === id)
    if (!r) { problems.push(`the export has no record ${id}`); return '' }
    const s = field(r, 'sections').find((x) => field(x, 'heading') === heading)
    if (!s) { problems.push(`the record ${id} has no section "${heading}"`); return '' }
    return field(s, 'text')
  }
  const day = section('sp5-framework/concepts/proactive-operations', 'A 24-hour day')
  const times = {}
  for (const [k, re] of Object.entries(TIMES)) {
    const m = re.exec(day)
    if (!m) problems.push(`the record proactive-operations gives no ${k} time in "A 24-hour day"`)
    else times[k] = `${m[1]} ${m[2]}`
  }
  const five = section('sp5-framework/concepts/overview', 'The five pillars').split('\n')[0] ?? ''
  const pillars = five.replace(/^-\s*/, '').split('.')[0].split(',').map((p) => p.trim()).filter(Boolean).map((p) => p[0].toUpperCase() + p.slice(1))
  if (pillars.length !== 5) problems.push(`the record overview names ${pillars.length} pillars in "The five pillars", not 5`)
  return { times, pillars, problems }
}

/** The differences between facts.json and the export, each naming the drawing and the value. */
export function differences(facts, found) {
  const out = [...found.problems]
  const norm = (t = '') => t.trim().toLowerCase().replace(/s$/, '')
  for (const k of ['live', 'daily', 'weekly', 'monthly']) {
    if (norm(facts.cadence?.[k]) !== norm(found.times[k])) out.push(`the cadence drawing: ${k} is "${facts.cadence?.[k]}" in facts.json, Agent E2 says "${found.times[k]}"`)
  }
  if (JSON.stringify(facts.pillars) !== JSON.stringify(found.pillars)) out.push(`the pillar drawing: the pillars are ${JSON.stringify(facts.pillars)} in facts.json, Agent E2 says ${JSON.stringify(found.pillars)}`)
  return out
}

const facts = JSON.parse(readFileSync(new URL('../build/website/site-logic/infographics/facts.json', import.meta.url), 'utf8'))
const found = factsOfExport(readExport().records)
const problems = differences(facts, found)

// A planted wrong Live time, as the original drawing had it before Agent E2 corrected it, must fail too.
const wrongLive = differences({ ...facts, cadence: { ...facts.cadence, live: '10 seconds' } }, found)
if (!wrongLive.some((p) => p.includes('cadence drawing') && p.includes('live') && p.includes('10 seconds'))) problems.push(`a planted live time of 10 seconds does not fail and name the drawing (got ${JSON.stringify(wrongLive)})`)
const wrongMonthly = differences({ ...facts, cadence: { ...facts.cadence, monthly: '0.5 day' } }, found)
if (!wrongMonthly.some((p) => p.includes('cadence drawing') && p.includes('monthly') && p.includes('0.5 day'))) problems.push(`a planted monthly time of 0.5 day does not fail and name the drawing (got ${JSON.stringify(wrongMonthly)})`)

// A planted wrong time and a planted wrong pillar must fail, and name the drawing and the value.
const wrongTime = differences({ ...facts, cadence: { ...facts.cadence, weekly: '2 hours' } }, found)
if (!wrongTime.some((p) => p.includes('cadence drawing') && p.includes('weekly') && p.includes('2 hours'))) problems.push(`a planted weekly time of 2 hours does not fail and name the drawing (got ${JSON.stringify(wrongTime)})`)
const wrongPillar = differences({ ...facts, pillars: ['Availability', 'Performance', 'Compliance', 'Capacity', 'Cost + Price'] }, found)
if (!wrongPillar.some((p) => p.includes('pillar drawing') && p.includes('Compliance'))) problems.push(`planted pillar names do not fail and name the drawing (got ${JSON.stringify(wrongPillar)})`)

if (problems.length) { console.error(`check:diagram-facts: ${problems.length} problem(s)\n  - ${problems.join('\n  - ')}`); process.exit(1) }
console.log(`check:diagram-facts: the times ${Object.entries(found.times).map(([k, v]) => `${k} ${v}`).join(', ')} and the pillars ${found.pillars.join(', ')} equal Agent E2's export; planted wrong values fail`)
