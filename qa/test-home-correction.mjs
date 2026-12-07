// T-SITE-002i (unit part), the author's ruling of 2026-12-07: the correction block under the home page's quote.
//   - a week with no common belief (a method) has no correction;
//   - a week with a belief has a correction of two or three sentences;
//   - the correction is the author's text only: for a belief that the CIO brief's eleven corrections answer, that correction's line,
//     and for any other belief, the Book's sentences of the quote and the ones that follow it in the same paragraph;
//   - the opening words are not part of the text: the page adds "The above is wrong. Reason is" from wording/home.md.
// Run: node ../../qa/test-home-correction.mjs   (from build/website)
import { readFileSync } from 'node:fs'
import { correctionFor, sentencesOf } from '../build/website/site-logic/practice/correction.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const weeks = JSON.parse(readFileSync('book/quote-weeks.json', 'utf8'))
const leaders = JSON.parse(readFileSync('book/leaders.json', 'utf8'))
const norm = (s) => s.replace(/[“”"]/g, '').replace(/\s+/g, ' ').trim()

for (const w of weeks) {
  const c = correctionFor(w, leaders)
  if (!w.strike) { expect(c === null, `week ${w.n} has no belief, so no correction (${c})`); continue }
  expect(typeof c === 'string' && c.length > 0, `week ${w.n} has a belief and a correction`)
  if (typeof c !== 'string') continue
  const n = sentencesOf(c).length
  expect(n >= 2 && n <= 3, `week ${w.n}: the correction has two or three sentences (${n}): ${c}`)
  expect(!/^(The above is wrong|Reason is)/.test(c) && !/Wrong/.test(c), `week ${w.n}: the correction holds no opening words and no label`)
  const leader = leaders.find((l) => l.strike === w.strike)
  const pool = norm([leader ? leader.line : '', ...w.paragraphs].join(' '))
  for (const s of sentencesOf(c)) expect(pool.includes(norm(s).replace(/\.$/, '')), `week ${w.n}: the sentence "${s}" is the author's text`)
  if (leader) expect(norm(c).startsWith(norm(leader.line).split(/(?<=[.?!])\s/)[0].replace(/\.$/, '').slice(0, 12)) || /\?"/.test(leader.line), `week ${w.n}: the correction starts from the CIO brief's line`)
  else expect(w.paragraphs.some((p) => norm(p).includes(norm(sentencesOf(c)[0]).replace(/\.$/, ''))), `week ${w.n}: the correction starts in a Book paragraph`)
}
// The belief of week 1 is answered by the CIO brief's first correction, and week 9 by no correction of it.
const w1 = correctionFor(weeks[0], leaders), w9 = correctionFor(weeks[8], leaders)
expect(w1 && w1.startsWith('SLA is not measured on infrastructure.') && w1.includes('It has 1000 SLA.'), `week 1 uses the CIO brief's line (${w1})`)
expect(w9 && !leaders.some((l) => l.strike === weeks[8].strike), `week 9 comes from the Book (${w9})`)
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log(`test:home-correction: ${weeks.filter((w) => w.strike).length} corrections of two or three sentences, from the author's text only`)
