// The quiz data check on fixtures (T-PRACTICE-003a, 009a, 002c, 004c, 009b): npm run test:quiz-data
import assert from 'node:assert/strict'
import { checkAgainstExport, checkFingerprints, publishable, counts, leftOut, judgeQuestion, runJudge, sha } from '../site-logic/practice/quizData.mjs'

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
const q = (id, ...files) => ({ id, text: `body ${id}`, topic: 't', lens: null, knowledge: files.map((f) => ({ id: f })) })
const known = new Map([['f1', 'x1'], ['f2', 'x2']])
const ok = { q1: { fingerprints: { f1: 'x1' }, text_sha: sha('body q1'), judge: 'pass' }, q2: { fingerprints: { f2: 'x2' }, text_sha: sha('body q2'), judge: 'reject' } }
{
  const r = checkFingerprints([q('q1', 'f1'), q('q2', 'f2')], known, ok)
  assert.deepEqual(r.problems, []); assert.deepEqual(r.rejected, ['q2'])
  assert.deepEqual(publishable([q('q1', 'f1'), q('q2', 'f2')], ok).map((x) => x.id), ['q1'])
}
assert.match(checkFingerprints([q('q1', 'f1')], new Map([['f1', 'changed']]), ok).problems[0], /^q1: the file f1 changed/)
assert.match(checkFingerprints([q('q1', 'f1')], new Map(), ok).problems[0], /^q1: the file f1 no longer exists/)
assert.match(checkFingerprints([q('q9', 'f1')], known, ok).problems[0], /^q9: no judge verdict/)
// T-PRACTICE-012c: a planted change to a question's text fails the check, names the question, and leaves it unpublished until it is judged again
{
  const edited = { ...q('q1', 'f1'), text: 'body q1, one word changed' }
  assert.match(checkFingerprints([edited], known, ok).problems[0], /^q1: its text changed/)
  assert.deepEqual(publishable([edited], ok), [])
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

// the judge reads the model's verdict: it passes only when all three checks are true, and takes no part of the author's notes
{
  let seen = ''
  const model = (verdict) => async (_s, u) => { seen = u; return `Here: ${JSON.stringify(verdict)}` }
  const q1 = { text: '## Prompt\nx\n## Answers\nA\n## Notes\n- secret note', files: [{ id: 'f', text: 'body' }] }
  const good = { marked_right: true, others_wrong: true, reasoning_supported: true, no_calculation: true, tests_mechanism: true, note: '' }
  const r = await judgeQuestion(q1, model(good))
  assert.equal(r.judge, 'pass'); assert.deepEqual(r.class, { no_calculation: true, tests_mechanism: true })
  assert.equal((await judgeQuestion(q1, model({ ...good, no_calculation: false }))).judge, 'reject')
  assert.equal((await judgeQuestion(q1, model({ ...good, tests_mechanism: false }))).judge, 'reject')
  assert.ok(!seen.includes('secret note') && seen.includes('### f'))
  assert.equal((await judgeQuestion(q1, model({ ...good, others_wrong: false, note: 'B is right' }))).judge, 'reject')
  assert.equal((await judgeQuestion(q1, model({ ...good, reasoning_supported: false }))).judge, 'reject')
  await assert.rejects(judgeQuestion(q1, async () => 'no json'))
}

// T-PRACTICE-012b, 012c, 012d: a run keeps a verdict for every pool question; a second run calls the judge only for what changed; a rejected question leaves the pool
{
  const pool = [1, 2, 3].map((n) => ({ id: `p${n}`, text: `text ${n}`, topic: 't', lens: null, knowledge: [{ id: `f${n}` }] }))
  const files = new Map([1, 2, 3].map((n) => [`f${n}`, { fingerprint: `fp${n}`, text: `file ${n}` }]))
  const calls = []
  const stub = async (_s, u) => { calls.push(u); const bad = u.includes('text 2'); return JSON.stringify({ marked_right: !bad, others_wrong: true, reasoning_supported: true, no_calculation: true, tests_mechanism: true, note: bad ? 'bad' : '' }) }
  const first = await runJudge(pool, files, {}, stub)
  assert.equal(first.calls, 3)
  assert.ok(pool.every((q) => first.checks[q.id]?.judge && first.checks[q.id].class)) // 012b
  assert.deepEqual(publishable(pool, first.checks).map((q) => q.id), ['p1', 'p3']) // 012d
  assert.equal(checkFingerprints(pool, new Map([...files].map(([k, v]) => [k, v.fingerprint])), first.checks).rejected.length, 1)
  calls.length = 0
  assert.equal((await runJudge(pool, files, first.checks, stub)).calls, 0) // 012c: nothing changed, no call
  const changedFile = new Map(files); changedFile.set('f1', { fingerprint: 'new', text: 'file 1 new' })
  assert.equal((await runJudge(pool, changedFile, first.checks, stub)).calls, 1) // a changed fingerprint
  const changedText = pool.map((q) => (q.id === 'p3' ? { ...q, text: 'text 3 edited' } : q))
  assert.equal((await runJudge(changedText, files, first.checks, stub)).calls, 1) // changed text
  assert.equal((await runJudge(pool.slice(0, 1), files, first.checks, stub)).calls, 0)
  assert.deepEqual(Object.keys((await runJudge(pool.slice(0, 1), files, first.checks, stub)).checks), ['p1']) // a question gone from the pool drops out
}
console.log('test-quiz-data: ok')
