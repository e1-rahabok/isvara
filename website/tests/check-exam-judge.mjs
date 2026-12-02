// The judge battery of the exam (R-EXAM-009, R-EXAM-010; T-EXAM-009a, T-EXAM-009b, T-EXAM-010a). It needs AI_GATEWAY_API_KEY and spends a few cents.
// A strong model reads each question with its options, the marked answer, the reasoning and the text of the knowledge files it lists, and says
//   - whether the marked option is right by the files and each other option wrong by them,
//   - whether the reasoning claims anything the files do not support,
//   - whether answering needs arithmetic, and whether it asks about a mechanism or a reading that misleads.
// A question the judge rejects must not be published. The fixture runs first: a question whose marked option is a wrong one must be rejected.
// Run: AI_GATEWAY_API_KEY=... node tests/check-exam-judge.mjs [--model provider/model]   (from website/)
import { readFileSync } from 'node:fs'
import { generateText } from 'ai'
import { readExport } from '../scripts/lib/export-reader.mjs'

const JUDGE = process.argv.includes('--model') ? process.argv[process.argv.indexOf('--model') + 1] : 'anthropic/claude-sonnet-4.5'
if (!process.env.AI_GATEWAY_API_KEY && !process.env.VERCEL_OIDC_TOKEN) { console.error('check-exam-judge: not run, no AI_GATEWAY_API_KEY'); process.exit(2) }
const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
const real = read('site-logic/practice/exam.json')
const records = Object.fromEntries(readExport().records.map((r) => [r.id, r]))
const fileText = (id) => `### ${id}\n` + records[id].sections.map((s) => `## ${s.heading}\n${s.text}`).join('\n')

async function judge(q) {
  const prompt = [
    'You check one multiple-choice question of an exam about VMware vSphere and VCF operations against the knowledge files it rests on. Use only the files. Answer with one JSON object and nothing else.',
    `QUESTION: ${q.text}`,
    ...q.options.map((o) => `OPTION ${o.id}${o.id === q.correct ? ' (marked correct)' : ''}: ${o.text}\n  REASONING SHOWN: ${o.why}`),
    'KNOWLEDGE FILES:',
    ...q.sources.files.map((f) => fileText(f.id)),
    'Return {"marked_option_right": boolean, "other_options_wrong": boolean, "reasoning_supported": boolean, "needs_arithmetic": boolean, "tests_mechanism_or_misleading_reading": boolean, "problems": string[]}.',
    'marked_option_right: the marked option is correct by the files. other_options_wrong: every other option is wrong by the files and none could also be called correct. reasoning_supported: no reasoning line claims anything the files do not support. needs_arithmetic: answering needs a calculation.',
  ].join('\n\n')
  const { text } = await generateText({ model: JUDGE, prompt, temperature: 0 })
  const m = text.match(/\{[\s\S]*\}/)
  if (!m) throw new Error('the judge answered no JSON: ' + text.slice(0, 200))
  return JSON.parse(m[0])
}
const accepted = (v) => v.marked_option_right && v.other_options_wrong && v.reasoning_supported && !v.needs_arithmetic && v.tests_mechanism_or_misleading_reading

let bad = 0
// T-EXAM-009b: a fixture whose marked option contradicts its file is rejected. T-EXAM-010a: a fixture that asks for a computed value is rejected.
{
  const f = JSON.parse(JSON.stringify(real.questions[2]))
  f.correct = f.options.find((o) => o.id !== f.correct).id
  const v = await judge(f)
  if (accepted(v)) { bad++; console.error('FAIL 009b: the judge accepted a question whose marked option is wrong') } else console.log('009b fixture rejected:', v.problems?.[0] ?? '')
  const calc = JSON.parse(JSON.stringify(real.questions[7]))
  calc.text = 'A 4-vCPU VM shows 787 ms of Run in a 4,000 ms period on one vCPU and the same on the other three. What is its Run percentage, to one decimal place?'
  const v2 = await judge(calc)
  if (accepted(v2)) { bad++; console.error('FAIL 010a: the judge accepted a question that asks for a computed value') } else console.log('010a fixture rejected:', v2.problems?.[0] ?? '')
}
// T-EXAM-009a, T-EXAM-010a: the ten published questions
for (const q of real.questions) {
  const v = await judge(q)
  const ok = accepted(v)
  console.log(`${q.id}: ${ok ? 'accepted' : 'REJECTED'}${v.problems?.length ? ' ' + JSON.stringify(v.problems) : ''}`)
  if (!ok) bad++
}
if (bad) { console.error(`check-exam-judge: ${bad} failure(s)`); process.exit(1) }
console.log('check-exam-judge: ok (' + JUDGE + ')')
