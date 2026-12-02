// The judge battery of the quiz pool (R-PRACTICE-003; T-PRACTICE-003b). It needs AI_GATEWAY_API_KEY and spends a few dollars at most.
// A strong model reads each question with its four options, the marked answer and the misconception lines of the knowledge file it cites, and says
// whether the marked option is the right reply to the claim by the file, and whether each other option is a wrong reply to that claim.
// A question the judge rejects must not be in the pool.
//   node tests/check-quiz-judge.mjs                          the pool must pass; a fixture whose marked option is a wrong one must be rejected
//   node tests/check-quiz-judge.mjs --prune <in> <out>       write the questions of <in> that the judge accepts to <out>
// Run from website/.
import { readFileSync, writeFileSync } from 'node:fs'
import { generateText } from 'ai'
import { readExport } from '../scripts/lib/export-reader.mjs'

const JUDGE = process.argv.includes('--model') ? process.argv[process.argv.indexOf('--model') + 1] : 'anthropic/claude-sonnet-4.5'
if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) { console.error('check-quiz-judge: not run, no AI_GATEWAY_API_KEY'); process.exit(2) }
const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
const records = Object.fromEntries(readExport().records.map((r) => [r.id, r]))

async function judge(q) {
  const files = q.sources.files.map((f) => `### ${f.id}\n${records[f.id].misconceptions}\n${records[f.id].sections.map((s) => s.text).join('\n').slice(0, 6000)}`)
  const prompt = [
    'You check one multiple-choice question of a quiz about VMware vSphere and VCF operations against the knowledge file it rests on. Use only the file. Answer with one JSON object and nothing else.',
    `A colleague makes a claim, and the question asks for the right reply. ${q.text}`,
    ...q.options.map((o) => `OPTION ${o.id}${o.id === q.correct ? ' (marked correct)' : ''}: ${o.text}`),
    'KNOWLEDGE FILE:',
    ...files,
    'Return {"marked_option_right": boolean, "other_options_wrong": boolean, "problems": string[]}. marked_option_right: the marked option is a correct reply to this claim by the file. other_options_wrong: each other option is a wrong reply to this claim by the file, and none of them could also be called a correct reply. Be strict: an option that is only loosely related to the claim, or that is true but answers a different claim, counts as wrong; a marked option that does not answer the claim counts as not right.',
  ].join('\n\n')
  const { text } = await generateText({ model: JUDGE, prompt, temperature: 0 })
  const m = text.match(/\{[\s\S]*\}/)
  if (!m) throw new Error('the judge answered no JSON: ' + text.slice(0, 200))
  return JSON.parse(m[0])
}
const accepted = (v) => v.marked_option_right === true && v.other_options_wrong === true
async function all(qs) {
  const out = []
  for (let i = 0; i < qs.length; i += 8) out.push(...(await Promise.all(qs.slice(i, i + 8).map(async (q) => { try { return { q, v: await judge(q) } } catch (e) { return { q, v: { problems: [String(e.message)] } } } }))))
  return out
}

const pruneAt = process.argv.indexOf('--prune')
if (pruneAt >= 0) {
  const [inp, outp] = [process.argv[pruneAt + 1], process.argv[pruneAt + 2]]
  const res = await all(read(inp).questions)
  const keep = res.filter((r) => accepted(r.v)).map((r) => r.q)
  writeFileSync(outp, JSON.stringify({ questions: keep }, null, 1))
  console.log(`check-quiz-judge: kept ${keep.length} of ${res.length}`)
  process.exit(0)
}

let bad = 0
const pool = read('site-logic/practice/quiz-pool.json').questions
// T-PRACTICE-003b: a fixture whose marked option contradicts its file is rejected
{
  const f = JSON.parse(JSON.stringify(pool[0]))
  f.correct = f.options.find((o) => o.id !== f.correct).id
  const v = await judge(f)
  if (accepted(v)) { bad++; console.error('FAIL 003b: the judge accepted a question whose marked option is wrong') } else console.log('003b fixture rejected:', v.problems?.[0] ?? '')
}
for (const { q, v } of await all(pool)) if (!accepted(v)) { bad++; console.error(`FAIL ${q.id}: rejected ${JSON.stringify(v.problems ?? [])}`) }
if (bad) { console.error(`check-quiz-judge: ${bad} failure(s)`); process.exit(1) }
console.log(`check-quiz-judge: ok (${pool.length} questions, ${JUDGE})`)
