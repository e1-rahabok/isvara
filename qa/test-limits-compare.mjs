// T-CONTENT-004a: a fixture page stating a CPU Ready limit of 10% against a catalog row of 5% is listed with both numbers;
// a page that matches the row is not listed. Then the real Book against the real catalog runs without a failure (npm run test:limits).
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { compareLimits, formatDifference, limitRows, noteTexts } from '../build/website/scripts/lib/limits-compare.mjs'

const catalog = { 'thresholds-x': { rules: [{ id: 'cpu-ready-red', metric: 'CPU Ready (%)', value: 5, unit: '%' }, { id: 'kavg', metric: 'ESXi Disk Kernel Latency (KAVG)', value: 0.5, unit: 'ms' }, { id: 'count', metric: 'Queue', value: 20, unit: 'number' }] } }
const rows = limitRows(catalog)
assert.equal(rows.length, 2, 'only rows in % or ms with one number are limits')

const differing = { 'part-3/cpu': '## CPU Ready\n\nThe limit for CPU Ready is 10% over 5 minutes.\n' }
const found = compareLimits(differing, rows)
assert.equal(found.length, 1)
assert.deepEqual([found[0].pageNumber, found[0].catalogNumber, found[0].page, found[0].section], [10, 5, 'part-3/cpu', 'CPU Ready'])
assert.match(formatDifference(found[0]), /the page says 10%, the catalog row cpu-ready-red says 5%/)

const matching = { 'part-3/cpu': '## CPU Ready\n\nThe limit for CPU Ready is 5% over 5 minutes.\n' }
assert.equal(compareLimits(matching, rows).length, 0, 'a page that matches the row is not listed')
assert.equal(compareLimits({ p: 'CPU Ready is shown in a chart over 5 minutes.' }, rows).length, 0, 'a sentence without a limit cue is not read')
assert.equal(compareLimits({ p: 'KAVG above 2 ms means a queue.' }, rows).length, 1, 'the bracketed name of a metric is a name of it')
assert.equal(compareLimits({ p: '<td>CPU Ready</td> The CPU Ready limit is 10 ms.' }, rows).length, 0, 'a number in another unit is not compared')

// A technical note is read like a page of the Book (R-CONTENT-004).
{
  const dir = mkdtempSync(join(tmpdir(), 'notes-'))
  writeFileSync(join(dir, 'cpu_note.md'), '# CPU note\n\n## Ready\n\nThe CPU Ready limit is 10% for a VM.\n')
  writeFileSync(join(dir, 'sheet.xlsx'), 'not a note')
  const notes = noteTexts(dir)
  assert.deepEqual(Object.keys(notes), ['notes/cpu_note'], 'only the Markdown files are notes')
  const inNote = compareLimits(notes, rows)
  assert.equal(inNote.length, 1)
  assert.deepEqual([inNote[0].page, inNote[0].section, inNote[0].pageNumber, inNote[0].catalogNumber], ['notes/cpu_note', 'Ready', 10, 5])
  assert.deepEqual(noteTexts(join(dir, 'missing')), {}, 'a missing folder holds no notes')
}

// A row at 100% is the end of a range: "Core Utilization went up to 100% while Utilization went up to only 50%" is no difference.
{
  const rangeRows = limitRows({ f: { s: [{ id: 'cores-free', metric: 'ESXi Core Utilization (%)', value: 100, unit: '%' }] } })
  assert.equal(rangeRows.length, 0, 'a row at 100% is not a limit')
  assert.equal(compareLimits({ p: 'The ESXi Core Utilization (%) went up to 100% while Utilization went up to only 50%, above the limit.' }, rangeRows).length, 0)
}

const sections = JSON.parse(readFileSync('book/search-terms.json', 'utf8')).catalog
const real = limitRows(sections)
console.log(`limits comparison passes: ${real.length} catalog rows are limits`)
