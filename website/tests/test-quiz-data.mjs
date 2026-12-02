// The quiz data check on fixtures (T-PRACTICE-003a, 009a, 002c, 004c, 009b): npm run test:quiz-data
import assert from 'node:assert/strict'
import { checkAgainstExport, checkFingerprints, publishable, counts, leftOut, judgeQuestion } from '../site-logic/practice/quizData.mjs'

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

// T-PRACTICE-003a: a changed fingerprint fails and names the question; a missing file fails; unchanged files pass; a question the judge rejected is left out and counted
const q = (id, ...files) => ({ id, topic: 't', lens: null, knowledge: files.map((f) => ({ id: f })) })
const known = new Map([['f1', 'x1'], ['f2', 'x2']])
const ok = { q1: { fingerprints: { f1: 'x1' }, judge: 'pass' }, q2: { fingerprints: { f2: 'x2' }, judge: 'reject' } }
{
  const r = checkFingerprints([q('q1', 'f1'), q('q2', 'f2')], known, ok)
  assert.deepEqual(r.problems, []); assert.deepEqual(r.rejected, ['q2'])
  assert.deepEqual(publishable([q('q1', 'f1'), q('q2', 'f2')], ok).map((x) => x.id), ['q1'])
}
assert.match(checkFingerprints([q('q1', 'f1')], new Map([['f1', 'changed']]), ok).problems[0], /^q1: the file f1 changed/)
assert.match(checkFingerprints([q('q1', 'f1')], new Map(), ok).problems[0], /^q1: the file f1 no longer exists/)
assert.match(checkFingerprints([q('q9', 'f1')], known, ok).problems[0], /^q9: no judge verdict/)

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

// the judge reads the model's verdict: it passes only when all three checks are true, and takes no part of the author's notes
{
  let seen = ''
  const model = (verdict) => async (_s, u) => { seen = u; return `Here: ${JSON.stringify(verdict)}` }
  const q1 = { text: '## Prompt\nx\n## Answers\nA\n## Notes\n- secret note', files: [{ id: 'f', text: 'body' }] }
  assert.equal((await judgeQuestion(q1, model({ marked_right: true, others_wrong: true, reasoning_supported: true, note: '' }))).judge, 'pass')
  assert.ok(!seen.includes('secret note') && seen.includes('### f'))
  assert.equal((await judgeQuestion(q1, model({ marked_right: true, others_wrong: false, reasoning_supported: true, note: 'B is right' }))).judge, 'reject')
  assert.equal((await judgeQuestion(q1, model({ marked_right: true, others_wrong: true, reasoning_supported: false, note: '' }))).judge, 'reject')
  await assert.rejects(judgeQuestion(q1, async () => 'no json'))
}
console.log('test-quiz-data: ok')
