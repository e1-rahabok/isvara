// T-CONTENT-016a: a dry run of the weekly refresh's report with a fixture book (npm run test:refresh-report).
// One changed chapter is listed as changed; a course section whose heading the fixture removed fails and is named.
import assert from 'node:assert/strict'
import { failed, formatReport, reportRefresh } from '../build/website/scripts/lib/refresh-report.mjs'

const book = (cpu, memory) => ['# Part 3', '', '## CPU', cpu, '## Memory', memory, ''].join('\n')
const pages = [{ slug: 'cpu', startLine: 2, endLine: 3 }, { slug: 'memory', startLine: 4, endLine: 5 }]
const before = { pages: { 'part-3': pages }, text: { 'part-3': book('Ready is time waiting.', 'Ballooning reclaims.') } }
const courses = [{ course: 'cpu', lesson: 1, book: 'part-3', heading: 'CPU' }, { course: 'cpu', lesson: 2, book: 'part-3', heading: 'Memory' }]

// One changed chapter.
const same = { pages: { 'part-3': pages }, text: { 'part-3': book('Ready is time waiting on a core.', 'Ballooning reclaims.') } }
const r1 = reportRefresh({ before, after: same, courses })
assert.deepEqual(r1.changed, ['part-3/cpu'])
assert.deepEqual(r1.courseFailures, [])
assert.equal(failed(r1), false)
assert.match(formatReport(r1), /Pages that changed: \n {2}- part-3\/cpu/)

// A course section whose heading the fixture removed fails and is named.
const noMemory = { pages: { 'part-3': [pages[0]] }, text: { 'part-3': ['# Part 3', '', '## CPU', 'Ready is time waiting.', ''].join('\n') } }
const r2 = reportRefresh({ before, after: noMemory, courses })
assert.deepEqual(r2.courseFailures, ['cpu, lesson 2: part-3 has no heading "Memory"'])
assert.deepEqual(r2.unmoved, ['part-3/memory'])
assert.equal(failed(r2), true)

// The vanished page is excused by an entry that points at a page that exists (T-CONTENT-015b).
const r3 = reportRefresh({ before, after: noMemory, courses: [courses[0]], moves: { 'part-3/memory': 'part-3/cpu' } })
assert.deepEqual(r3.moved, ['part-3/memory'])
assert.equal(failed(r3), false)

// A note the export holds and the list does not name is listed as not placed.
const r4 = reportRefresh({ before, after: same, exportedNotes: ['numa.md', 'capacity.xlsx', 'disk.md'], placedNotes: ['numa.md'] })
assert.deepEqual(r4.notPlaced, ['disk.md'])
// A heading that holds a pipe is written `\|` in the Markdown and shown as `|`: a course that names it as shown is not reported lost.
const piped = { pages: { 'part-3': pages }, text: { 'part-3': ['# Part 3', '', '## CPU', 'x', '#### VM Footprint \\| Guest OS Sizing', 'y', '## Memory', 'z', ''].join('\n') } }
const r5 = reportRefresh({ before: piped, after: piped, courses: [{ course: 'guest-os', lesson: 4, book: 'part-3', heading: 'VM Footprint | Guest OS Sizing' }] })
assert.deepEqual(r5.courseFailures, [])
console.log('test:refresh-report: 5 fixture runs pass')
