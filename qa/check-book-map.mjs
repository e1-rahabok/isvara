// T-CONTENT-009a (R-CONTENT-009): the course map names only sections the Book has.
//   node ../../qa/check-book-map.mjs     the real map against the chapter index, then the fixture runs
// Every section a course, a point, the framework or a list names must exist in the chapter index, in one place. A map that is missing, is
// not JSON, or has no `courses` array fails and names the file; it is never read as zero courses. scripts/refresh-report.mjs reads the
// map through the same function, so the weekly refresh fails the same way.
import { checkBookMap } from '../build/website/site-logic/book-reading/bookMap.mjs'
import { makeDeep } from '../build/website/site-logic/book-reading/deepHeading.mjs'
import { MAP_FILE as FILE, checkMapFile, checkDiagramFile, deepOf, loadBookData } from '../build/website/scripts/lib/book-map-check.mjs'
import { checkDiagramMap } from '../build/website/site-logic/infographics/diagramMap.mjs'

const data = loadBookData()
const problems = [...checkMapFile(FILE, data), ...checkDiagramFile(undefined, data)]

// Fixtures: each must fail and name its fault, and the good one must pass.
const bookIds = data.books.map((b) => b.id)
const good = { starts: [{ id: 'technology', topics: [{ id: 'cpu', name: 'CPU' }] }], courses: [{ id: 'cpu', reviewed: '2026-11-30', lessons: [{ line: 'x', sections: [{ book: 'part-3', page: 'cpu', heading: 'Architecture' }] }] }] }
const fixture = (name, map, want) => {
  const got = checkBookMap(map, { index: data.index, bookIds, noteIds: data.noteIds, file: 'fixture.json' })
  const ok = want === null ? got.length === 0 : got.some((p) => p.includes('fixture.json') && p.includes(want))
  if (!ok) problems.push(`fixture "${name}": wanted ${want === null ? 'no problem' : `a problem naming fixture.json and "${want}"`}, got ${JSON.stringify(got)}`)
}
fixture('a good map', good, null)
fixture('a point naming a missing section', { ...good, courses: [{ ...good.courses[0], lessons: [{ sections: [{ book: 'part-3', heading: 'No Such Heading' }] }] }] }, 'has no heading "No Such Heading"')
fixture('no courses array', { points: [] }, 'no `courses` array')
fixture('a section with no heading', { ...good, courses: [{ ...good.courses[0], lessons: [{ sections: [{ book: 'part-3' }] }] }] }, 'no `heading`')
fixture('a section of a book that is not in books.json', { ...good, courses: [{ ...good.courses[0], lessons: [{ sections: [{ book: 'part-9', heading: 'Architecture' }] }] }] }, 'part-9')
fixture('a heading that two headings share', { ...good, courses: [{ ...good.courses[0], lessons: [{ sections: [{ book: 'part-3', heading: 'Contention Metrics' }] }] }] }, 'add `page` or `under`')
fixture('a note that is not in the notes folder', { ...good, courses: [{ ...good.courses[0], lessons: [{ sections: [{ book: 'part-3', page: 'cpu', heading: 'Architecture' }], notes: ['nope'] }] }] }, 'the note "nope"')
fixture('a point out of order', { ...good, starts: [{ id: 'object', topics: [{ id: 'vm', name: 'VM' }] }, { id: 'technology', topics: [{ id: 'cpu', name: 'CPU' }] }], points: [{ topics: ['cpu', 'vm'], sections: [{ book: 'part-3', page: 'cpu', heading: 'Architecture' }] }] }, 'order object, technology, operation')

// T-CONTENT-011e: a heading of level 5 or deeper is found in the Book's Markdown, the chapter index stays at level 4.
{
  const md = ['# Part', '', '#### Sizing', '', 'Parent text.', '', '##### CPU Sizing', '', 'CPU text.', '', '###### Detail', '', 'Detail text.', '', '##### Memory Sizing', '', 'Memory text.', '', '#### Footprint', '', '##### Memory Sizing', '', 'Footprint memory text.']
  const fx = { books: [{ id: 'fx', file: 'fx.md' }], pages: { fx: [{ slug: 'sizing', startLine: 0, endLine: md.length - 1 }] }, readLines: () => md }
  const deep = makeDeep(fx)
  const fxIndex = [{ book: 'fx', page: 'sizing', level: 1, title: 'Part', anchor: 'part' }, { book: 'fx', page: 'sizing', level: 4, title: 'Sizing', anchor: 'sizing' }, { book: 'fx', page: 'sizing', level: 4, title: 'Footprint', anchor: 'footprint' }]
  const map = (s) => ({ starts: [{ id: 'technology', topics: [{ id: 'cpu', name: 'CPU' }] }], courses: [{ id: 'cpu', reviewed: '2026-11-30', lessons: [{ sections: [s] }] }] })
  const run = (s) => checkBookMap(map(s), { index: fxIndex, bookIds: ['fx'], noteIds: [], file: 'fixture.json', deep })
  const own = deep.find({ book: 'fx', page: 'sizing', heading: 'CPU Sizing', under: 'Sizing' })
  const text = own.length === 1 ? md.slice(own[0].line + 1, md.findIndex((l, i) => i > own[0].line && /^#{1,6} /.test(l))).join(' ').trim() : null
  if (!(own.length === 1 && own[0].level === 5 && own[0].anchor === 'cpu-sizing' && text === 'CPU text.')) problems.push(`fixture "level-5 heading": wanted its own text "CPU text.", got ${JSON.stringify(own)} ${text}`)
  if (run({ book: 'fx', page: 'sizing', heading: 'CPU Sizing', under: 'Sizing' }).length) problems.push('fixture "level-5 heading": a level-5 entry that exists fails the check')
  const two = run({ book: 'fx', page: 'sizing', heading: 'Memory Sizing' })
  if (!(two.length === 1 && two[0].includes('fixture.json') && two[0].includes('2 headings "Memory Sizing"'))) problems.push(`fixture "two level-5 headings": got ${JSON.stringify(two)}`)
  if (run({ book: 'fx', page: 'sizing', heading: 'Memory Sizing', under: 'Footprint' }).length) problems.push('fixture "level-5 under": `under` does not tell two level-5 headings apart')
  const missing = run({ book: 'fx', page: 'sizing', heading: 'Disk Sizing', under: 'Sizing' })
  if (!(missing.length === 1 && missing[0].includes('fixture.json') && missing[0].includes('no heading "Disk Sizing"'))) problems.push(`fixture "missing level-5 heading": wanted a problem naming fixture.json and "Disk Sizing", got ${JSON.stringify(missing)}`)
  if (fxIndex.some((e) => e.level >= 5) || data.index.some((e) => e.level >= 5)) problems.push('chapter index: holds a heading of level 5 or deeper; it stays at level 4')
}

// The diagram map (T-DIAGRAM-002a, T-DIAGRAM-004b): fixtures.
{
  const diagrams = [{ id: 'fx', title: 'The fixture diagram', nodes: [{ name: 'A' }, { name: 'B' }] }]
  const sec = { book: 'part-3', page: 'cpu', heading: 'Architecture' }
  const ok = { diagrams: [{ id: 'fx', boxes: [{ box: 'A', sections: [sec] }, { box: 'B', sections: [sec] }] }] }
  const run = (name, map, want, extra = {}) => {
    const got = checkDiagramMap(map, { index: data.index, bookIds, deep: deepOf(data), diagrams, file: 'fixture-diagrams.json', ...extra })
    const pass = want === null ? got.length === 0 : got.some((p) => p.includes('fixture-diagrams.json') && p.includes(want))
    if (!pass) problems.push(`diagram fixture "${name}": wanted ${want === null ? 'no problem' : `a problem naming the file and "${want}"`}, got ${JSON.stringify(got)}`)
  }
  const box = (b) => ({ diagrams: [{ id: 'fx', boxes: [b, { box: 'B', sections: [sec] }] }] })
  run('a good map', ok, null)
  run('a box naming a missing section', box({ box: 'A', sections: [{ book: 'part-3', page: 'cpu', heading: 'No Such Heading' }] }), 'diagram fx, box A')
  run('a heading two sections share', box({ box: 'A', sections: [{ book: 'part-3', heading: 'Contention Metrics' }] }), 'add `page` or `under`')
  run('a box with no section', box({ box: 'A', sections: [] }), 'names no section')
  run('no diagrams array', { points: [] }, 'no `diagrams` array')
  run('an empty diagrams array', { diagrams: [] }, 'no `diagrams` array')
  run('a box a data node lacks', { diagrams: [{ id: 'fx', boxes: [{ box: 'A', sections: [sec] }] }] }, 'the box "B" has no entry')
  run('a review date with no word of the author', { diagrams: [{ ...ok.diagrams[0], reviewed: '2026-12-01' }] }, 'no line of the author', { interview: 'a line about something else' })
  run('a review date with the interview unreadable', { diagrams: [{ ...ok.diagrams[0], reviewed: '2026-12-01' }] }, 'cannot be read', { interview: null })
  run('a review date, the diagram named but not said reviewed', { diagrams: [{ ...ok.diagrams[0], reviewed: '2026-12-01' }] }, 'says reviewed', { interview: 'E1: the fixture diagram is still a draft' })
  run('a review date with the author\'s word', { diagrams: [{ ...ok.diagrams[0], reviewed: '2026-12-01' }] }, null, { interview: 'E1: the fixture diagram is reviewed' })
}

// Not JSON, and a missing file.
import { writeFileSync, mkdtempSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
const dir = mkdtempSync(join(tmpdir(), 'book-map-'))
try {
  writeFileSync(join(dir, 'bad.json'), '{ not json')
  const bad = checkMapFile(join(dir, 'bad.json'), data)
  if (!(bad.length === 1 && bad[0].includes('bad.json') && bad[0].includes('not valid JSON'))) problems.push(`fixture "not JSON": got ${JSON.stringify(bad)}`)
  const none = checkMapFile(join(dir, 'none.json'), data)
  if (!(none.length === 1 && none[0].includes('none.json') && none[0].includes('missing'))) problems.push(`fixture "missing file": got ${JSON.stringify(none)}`)
} finally { rmSync(dir, { recursive: true, force: true }) }

if (problems.length) { console.error(`check:book-map: ${problems.length} problem(s)\n  - ${problems.join('\n  - ')}`); process.exit(1) }
console.log('check:book-map: the map names only sections the Book has; the fixture runs behave, level-5 headings included')
