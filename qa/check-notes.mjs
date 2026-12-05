// T-CONTENT-025a (R-CONTENT-025): the list of notes and the export agree.
//   node ../../qa/check-notes.mjs
// Fixtures first: with an export of two notes and a list that names one, one page is built and the other is listed as not placed;
// a list that names a note the export lacks, or a section the chapter index lacks, fails and names it. Then the real list.
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { checkNotes } from '../build/website/site-logic/book-reading/notes.mjs'

const fails = []
const expect = (ok, what) => { if (!ok) fails.push(what) }
const index = [{ book: 'part-3', page: 'cpu', level: 4, title: 'CPU vs vCPU', anchor: 'cpu-vs-vcpu' }]
const section = { book: 'part-3', page: 'cpu', heading: 'CPU vs vCPU' }
{
  const files = ['numa.md', 'other.md']
  const one = checkNotes({ list: [{ kind: 'note', id: 'numa', file: 'book/notes/numa.md', deepens: [section] }], files, index })
  expect(one.problems.length === 0 && one.notPlaced.join() === 'other.md', `025a: two notes in the export and one in the list: the other is not placed (got ${JSON.stringify(one)})`)
  const missing = checkNotes({ list: [{ kind: 'note', id: 'gone', file: 'book/notes/gone.md', deepens: [] }], files, index, exists: () => false })
  expect(missing.problems.some((p) => p.includes('gone')), '025a: a list that names a note the export lacks fails and names it')
  const noSection = checkNotes({ list: [{ kind: 'note', id: 'numa', file: 'book/notes/numa.md', deepens: [{ ...section, heading: 'No Such Heading' }] }], files, index })
  expect(noSection.problems.some((p) => p.includes('No Such Heading')), '025a: a list that names a section the chapter index lacks fails and names it')
  const badId = checkNotes({ list: [{ kind: 'note', id: 'x', file: 'book/notes/numa_two.md', deepens: [] }], files, index })
  expect(badId.problems.some((p) => p.includes('numa-two')), '025a: an id that is not the file name with hyphens fails')
}
const list = JSON.parse(readFileSync('book/book-notes.json', 'utf8'))
const real = checkNotes({ list, files: existsSync('book/notes') ? readdirSync('book/notes') : [], index: JSON.parse(readFileSync('book/chapter-index.json', 'utf8')), exists: existsSync })
for (const p of real.problems) fails.push(p)
if (real.notPlaced.length) console.log(`not placed (listed for the author by the refresh): ${real.notPlaced.join(', ')}`)
if (fails.length) { console.error(fails.join('\n')); process.exit(1) }
console.log(`check:notes: ${list.length} entries of the list agree with the export and the chapter index`)
