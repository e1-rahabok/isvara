// Question source and selection (R-E2-036, R-EXAM-002, R-EXAM-003, R-EXAM-012, R-PRACTICE-009): npm run test:questions
// Fixtures first, then the pinned export itself.
import assert from 'node:assert/strict'
import { readExport, field } from '../scripts/lib/export-reader.mjs'
import { parseQuestion, eligible, examSelection, quizSelection, scoreAnswer } from '../site-logic/practice/questions.mjs'

const rec = (id, words, over = {}) => ({ id, text: '', knowledge: [{ id: 'k', fingerprint: 'f' }], cites_no_file: false, attachments: 0,
  options: 6, correct: 2, scenario_words: words, longest_option_words: 10, ...over })

// T-EXAM-012a: the 10 shortest, ties by id; too few is an error that names the count.
const fixture = [...Array(12).keys()].map((i) => rec(`L4-${String(i).padStart(3, '0')}`, 20 + i))
assert.deepEqual(examSelection(fixture).map((r) => r.id), fixture.slice(0, 10).map((r) => r.id))
assert.throws(() => examSelection(fixture.slice(0, 9)), /needs 10 questions.*holds 9/)
// Left out: no knowledge file, an attachment, over 70 words, an option over 25 words.
const left = [rec('a', 10, { cites_no_file: true }), rec('b', 10, { attachments: 1 }), rec('c', 71), rec('d', 10, { longest_option_words: 26 })]
assert.equal(eligible([...fixture, ...left], { maxWords: 70, maxOption: 25 }).length, 12)
assert.equal(quizSelection([rec('e', 100), rec('f', 101)]).length, 1)

// T-EXAM-003a: exact match +3, another ticked set -1, none ticked 0.
assert.equal(scoreAnswer(['A', 'C'], ['C', 'A']), 3)
assert.equal(scoreAnswer(['A', 'C'], ['A']), -1)
assert.equal(scoreAnswer(['A', 'C'], ['A', 'C', 'D']), -1)
assert.equal(scoreAnswer(['A', 'C'], []), 0)

// The parser keeps the words and leaves the key, notes and metadata out of the scenario.
const sample = '# T\n\n## Prompt\n- Scenario line.\n\nWhich are right?\n\n- A. First option.\n- B. Second option.\n\n## Answers\nB\n\n## Explanation\n- B is right.\n\n## Notes\n- secret\n'
const q = parseQuestion(sample)
assert.deepEqual(q.options.map((o) => o.letter + o.text), ['AFirst option.', 'BSecond option.'])
assert.deepEqual(q.answers, ['B'])
assert.ok(!q.scenario.includes('First option') && !q.explanation.includes('secret'))

// T-EXAM-012b: in the pinned export, 10 exam questions exist, each parses, and its counts agree with its text.
const { questions, records } = readExport()
const prints = new Map(records.map((r) => [field(r, 'id'), field(r, 'fingerprint')]))
const exam = examSelection(questions)
const quiz = quizSelection(questions)
assert.ok(exam.length === 10 && quiz.length >= exam.length, `exam ${exam.length}, quiz ${quiz.length}`)
for (const r of new Set([...exam, ...quiz])) {
  const p = parseQuestion(field(r, 'text'))
  for (const k of field(r, 'knowledge')) assert.equal(prints.get(k.id), k.fingerprint, `${r.id}: ${k.id} changed`)
  assert.equal(p.options.length, field(r, 'options'), r.id)
  assert.equal(p.answers.length, field(r, 'correct'), r.id)
  assert.ok(p.options.length >= 4 && p.answers.length >= 1, r.id)
  assert.ok(p.answers.every((a) => p.options.some((o) => o.letter === a)), r.id)
  assert.ok(!/\]\(\d{4}\//.test(p.scenario), `${r.id} links an attachment`)
}
console.log(`questions ok: exam ${exam.length}, quiz ${quiz.length}`)
