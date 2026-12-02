// No exam question shares a run of 12 or more words with a question of Agent E2's benchmark (R-EXAM-012, T-EXAM-012a).
// It reads a clone of agent-e2: the path is the first argument or AGENT_E2_DIR. It runs in CI outside the build, beside the clone of the other repositories.
// The fixture run below always runs first: a fixture question copied from a benchmark question fails and is named; a question of its own words passes.
// Run: node tests/check-exam-overlap.mjs /path/to/agent-e2   (from website/)
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { longestSharedRun } from '../site-logic/practice/exam.mjs'

export const RUN = 12

/** Problems: each exam question (text and options) against each benchmark text. `benchmark` is a list of { name, text }. */
export function overlaps(questions, benchmark) {
  const problems = []
  for (const q of questions) {
    const mine = [q.text, ...q.options.map((o) => o.text)].join(' ')
    for (const b of benchmark) {
      const run = longestSharedRun(mine, b.text)
      if (run >= RUN) problems.push(`${q.id} shares a run of ${run} words with ${b.name}`)
    }
  }
  return problems
}

/** The benchmark's question files: every Markdown file under benchmark/questions/ and benchmark/answer-set/. */
export function benchmarkTexts(clone) {
  const out = []
  const walk = (dir) => {
    if (!existsSync(dir)) return
    for (const n of readdirSync(dir)) {
      const p = path.join(dir, n)
      if (statSync(p).isDirectory()) walk(p)
      else if (/\.(md|yaml|yml|json)$/.test(n)) out.push({ name: path.relative(clone, p), text: readFileSync(p, 'utf8') })
    }
  }
  walk(path.join(clone, 'benchmark', 'questions'))
  walk(path.join(clone, 'benchmark', 'answer-set'))
  return out
}

const real = JSON.parse(readFileSync('site-logic/practice/exam.json', 'utf8'))

// Fixtures (T-EXAM-012a)
{
  const bench = [{ name: 'fixture.md', text: 'Which statement about the balloon driver is correct when the host has free memory and the guest keeps its pages mapped' }]
  const copied = [{ id: 'F1', text: 'Which statement about the balloon driver is correct when the host has free memory and the guest keeps its pages mapped today', options: [] }]
  const own = [{ id: 'F2', text: 'A flat balloon after the pressure ended means what', options: [{ text: 'the target held' }] }]
  if (overlaps(copied, bench).length !== 1) { console.error('check-exam-overlap: FAIL a question copied from the benchmark was not found'); process.exit(1) }
  if (overlaps(own, bench).length !== 0) { console.error('check-exam-overlap: FAIL a question of its own words was reported'); process.exit(1) }
}

const clone = process.argv[2] || process.env.AGENT_E2_DIR
if (!clone || !existsSync(path.join(clone, 'benchmark'))) {
  console.error('check-exam-overlap: fixtures ok; give the path of a clone of agent-e2 (argument or AGENT_E2_DIR) to check the real file')
  process.exit(2)
}
const bench = benchmarkTexts(clone)
const problems = overlaps(real.questions, bench)
if (problems.length) { console.error('check-exam-overlap: FAIL\n' + problems.map((p) => ' - ' + p).join('\n')); process.exit(1) }
console.log(`check-exam-overlap: ok (${real.questions.length} questions against ${bench.length} benchmark files)`)
