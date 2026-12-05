// The quiz data check on fixtures (T-PRACTICE-003a, 009a, 002c, 004c, 009b): npm run test:quiz-data
import assert from 'node:assert/strict'
import { buildPool } from '../build/website/site-logic/practice/quizPool.mjs'
import { checkAgainstExport, checkFingerprints, publishable, counts, leftOut, leftOutList } from '../build/website/site-logic/practice/quizData.mjs'

const exp = (id, over = {}) => ({ id, text: `text of ${id}`, attachments: 0, cites_no_file: false, scenario_words: 40, longest_option_words: 12, ...over })
const exported = new Map([exp('a'), exp('att', { attachments: 1 }), exp('long', { scenario_words: 140 }), exp('nofile', { cites_no_file: true })].map((e) => [e.id, e]))
const names = (p) => p.map((s) => s.split(':')[0])

// T-PRACTICE-009a: an attachment, a changed word, fresh text, an unknown id, a question that is not short or cites no file fail and are named; a fresh question on the author's word with a date passes
assert.deepEqual(checkAgainstExport([{ id: 'a', text: 'text of a' }], exported), [])
assert.deepEqual(names(checkAgainstExport([{ id: 'att', text: 'text of att' }], exported)), ['att'])
assert.deepEqual(names(checkAgainstExport([{ id: 'a', text: 'text of a, changed' }], exported)), ['a'])
assert.deepEqual(names(checkAgainstExport([{ id: 'fresh', text: 'new', fresh: {} }], exported)), ['fresh'])
assert.deepEqual(names(checkAgainstExport([{ id: 'nope', text: 'x' }], exported)), ['nope'])
assert.deepEqual(names(checkAgainstExport([{ id: 'long', text: 'text of long' }], exported)), ['long'])
assert.deepEqual(names(checkAgainstExport([{ id: 'nofile', text: 'text of nofile' }], exported)), ['nofile'])
assert.deepEqual(checkAgainstExport([{ id: 'w', text: 'written', fresh: { date: '2026-12-02' } }], exported), [])

// T-PRACTICE-003a: a changed fingerprint fails and names the question; a missing file fails; a question with no fingerprints recorded fails; unchanged files pass
const q = (id, ...files) => ({ id, text: `body ${id}`, topic: 't', lens: null, knowledge: files.map((f) => ({ id: f })) })
const known = new Map([['f1', 'x1'], ['f2', 'x2']])
const data = { fingerprints: { q1: { f1: 'x1' }, q2: { f2: 'x2' } } }
assert.deepEqual(checkFingerprints([q('q1', 'f1'), q('q2', 'f2')], known, data).problems, [])
assert.match(checkFingerprints([q('q1', 'f1')], new Map([['f1', 'changed']]), data).problems[0], /^q1: the file f1 changed/)
assert.match(checkFingerprints([q('q1', 'f1')], new Map(), data).problems[0], /^q1: the file f1 no longer exists/)
assert.match(checkFingerprints([q('q9', 'f1')], known, data).problems[0], /^q9: no fingerprints recorded/)


// T-PRACTICE-012a and 012b: every question of the pool is published; the generated left-out list holds exactly what the free rules exclude, each with its reason
assert.deepEqual(publishable([q('q1', 'f1'), q('q2', 'f2')]).map((x) => x.id), ['q1', 'q2'])
{
  const all = [exp('a'), exp('att', { attachments: 1 }), exp('long', { scenario_words: 140 }), exp('nofile', { cites_no_file: true })]
  assert.deepEqual(leftOutList(all, ['a']), [
    { id: 'att', reason: 'has an attachment' }, { id: 'long', reason: 'is not short' }, { id: 'nofile', reason: 'cites no knowledge file' },
  ])
  assert.deepEqual(leftOutList(all, ['a']), leftOutList(all, ['a'])) // the same input gives the same list
}

// T-PRACTICE-002c and 004c: counts per topic, lens and cell; a topic below 3 has no round; the topics the name table lacks
{
  const pool = [
    ...Array.from({ length: 3 }, () => ({ topic: 'vsphere/technology/cpu', lens: 'works' })),
    { topic: 'vsphere/technology/cpu', lens: 'measured' }, { topic: 'vsphere/technology/cpu', lens: null },
    { topic: 'vsphere/technology/ha-and-drs', lens: 'managed' },
  ]
  const c = counts(pool)
  assert.equal(c.topics['vsphere/technology/cpu'], 5); assert.equal(c.lenses.works, 3); assert.equal(c.lenses.none, 1)
  assert.equal(c.cells['vsphere/technology/cpu | works'], 3)
  assert.deepEqual(c.unnamed, ['vsphere/technology/ha-and-drs']); assert.deepEqual(c.withoutRound, ['vsphere/technology/ha-and-drs'])
}
// T-PRACTICE-009b: the export's questions left out are counted by reason
assert.deepEqual(leftOut([exp('a'), exp('att', { attachments: 1 }), exp('long', { scenario_words: 140 }), exp('nofile', { cites_no_file: true })], ['a']), { notShort: 1, citesNoFile: 1, attachment: 1 })

console.log('test-quiz-data: ok')

// T-PRACTICE-013b: no question of the real pool keeps a fence mark the screen cannot draw. A fenced block in the scenario opens and closes (an even number of fence lines); no option and no explanation holds a fence mark; a single backtick pairs up in every option.
{
  const bad = []
  let fenced = 0
  for (const x of publishable(buildPool())) {
    const fences = (x.scenario.match(/^\s*```/gm) ?? []).length
    if (fences % 2) bad.push(`${x.id}: a fenced block in the scenario never closes`)
    if (fences) fenced++
    if (x.scenario.replace(/^\s*```.*$/gm, '').includes('```')) bad.push(`${x.id}: a fence mark sits inside a line of the scenario`)
    if (x.options.some((o) => o.text.includes('```'))) bad.push(`${x.id}: an option holds a fence mark`)
    if (x.explanation.includes('```')) bad.push(`${x.id}: the explanation holds a fence mark`)
    if (x.options.some((o) => (o.text.match(/`/g) ?? []).length % 2)) bad.push(`${x.id}: an option has a single backtick that never closes`)
  }
  assert.deepEqual(bad, [], 'T-PRACTICE-013b: ' + bad.join('; '))
  console.log(`T-PRACTICE-013b: the real pool holds ${fenced} question(s) with a fenced block, and none keeps a fence mark the screen cannot draw`)
}
