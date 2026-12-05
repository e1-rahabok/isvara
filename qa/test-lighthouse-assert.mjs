// T-PERF-001b: the Lighthouse assertion fails a slow, a shifting and a blocking report, and passes a good one.
// T-PERF-003c: it fails a report with a font from fonts.gstatic.com.
import { readFileSync } from 'node:fs'
import { assertPage, median } from './lighthouse-assert.mjs'

const load = (n) => JSON.parse(readFileSync(new URL(`./fixtures/lighthouse/${n}.json`, import.meta.url), 'utf8'))
const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const run = (n) => assertPage('/read/part-3/cpu', [load(n), load(n), load(n)])

expect(run('good').length === 0, `001b: a good run passes (got ${run('good')})`)
const slow = run('slow-lcp'), shift = run('shifting'), block = run('blocking'), font = run('google-font')
expect(slow.length === 1 && /\/read\/part-3\/cpu: LCP 4000 ms/.test(slow[0]), `001b: LCP of 4 seconds fails and names the page and the measure (got ${slow})`)
expect(shift.length === 1 && /CLS 0\.300/.test(shift[0]), `001b: CLS of 0.3 fails (got ${shift})`)
expect(block.length === 1 && /Total Blocking Time 600 ms/.test(block[0]), `001b: a blocking time of 600 ms fails (got ${block})`)
expect(font.length === 1 && /fonts\.gstatic\.com/.test(font[0]), `003c: a font from fonts.gstatic.com fails (got ${font})`)
// The median decides: one slow run of three does not fail the page, two do.
expect(assertPage('p', [load('good'), load('good'), load('slow-lcp')]).length === 0, '001a: one slow run of three is outvoted')
expect(assertPage('p', [load('good'), load('slow-lcp'), load('slow-lcp')]).length === 1, '001a: two slow runs of three fail')
expect(assertPage('p', [load('good'), load('good'), load('good'), load('slow-lcp'), load('slow-lcp')]).length === 0, '001a: two slow runs of five are outvoted')
expect(assertPage('p', [load('good'), load('good'), load('slow-lcp'), load('slow-lcp'), load('slow-lcp')]).length === 1, '001a: three slow runs of five fail')
expect(median([3, 1, 2]) === 2, 'median of three')
expect(assertPage('p', []).length === 1, 'no report fails')

if (problems.length) { for (const p of problems) console.error(`FAIL ${p}`); process.exit(1) }
console.log('test:lighthouse: T-PERF-001b and T-PERF-003c pass')
