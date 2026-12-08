// The page tests of /learn (R-CONTENT-009 to R-CONTENT-012, R-CONTENT-018):
//   T-CONTENT-009b, T-CONTENT-009c, T-CONTENT-009e, T-CONTENT-010a, T-CONTENT-010b, T-CONTENT-010c, T-CONTENT-010d, T-CONTENT-010e, T-CONTENT-011a, T-CONTENT-011b, T-CONTENT-011c, T-CONTENT-012a, T-CONTENT-018a.
//   node ../../qa/test-learn.mjs                                   the rules on fixture maps, and the real map's points, no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-learn.mjs    also the pages of a running build, as a reader gets them
// The fixture maps are small and written here; the pages are read as HTML from the server, never from the source.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
const ts = req('typescript')
const { createElement } = req('react')
const { renderToStaticMarkup } = req('react-dom/server')
import { deepOf } from '../build/website/scripts/lib/book-map-check.mjs'
import { writeLink } from '../build/website/site-logic/book-reading/writeLink.mjs'
import { canonical, courseView, findPoint, isUnreviewedPoint, nextTopics, pointView, routesOfPoint, visibleCourses } from '../build/website/site-logic/book-reading/bookMap.mjs'
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const read = (p) => JSON.parse(readFileSync(p, 'utf8'))
const data = { index: read('book/chapter-index.json'), books: read('book/books.json'), pages: read('book/book-pages.json') }
data.deep = deepOf(data)
const real = read('book/book-map.json')

// T-CONTENT-010a, T-WRITE-003a: the email button of a lesson the Book does not cover. The real component is rendered with a fixture
// address (the deployment's setting is not set in a test), and the click's link is built by the same function the button calls.
{
  const src = readFileSync('user-interface/learn/WriteToUs.tsx', 'utf8').replace("'../../site-logic/book-reading/writeLink.mjs'", JSON.stringify(pathToFileURL('site-logic/book-reading/writeLink.mjs'.replace(/^/, process.cwd() + '/')).href))
  const out = ts.transpileModule(src, { compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  mkdirSync('node_modules/.cache/test-learn', { recursive: true })
  writeFileSync('node_modules/.cache/test-learn/WriteToUs.mjs', out)
  const { WriteToUs } = await import(pathToFileURL(process.cwd() + '/node_modules/.cache/test-learn/WriteToUs.mjs').href)
  const withAddress = renderToStaticMarkup(createElement(WriteToUs, { subject: 'Addition: CPU, When CPU goes wrong', section: 'CPU, lesson 5: When CPU goes wrong', address: 'fixture@example.test' }))
  expect(/<button[^>]*>Know this area\? Write to us/.test(withAddress), 'T-CONTENT-010a: with the address set, the lesson shows no email button "Know this area? Write to us"')
  expect(!/fixture@example\.test|mailto:/.test(withAddress), 'R-WRITE-004: the rendered button holds the address or a mailto: link before any click')
  expect(/linkedin\.com\/in\/e1ang/.test(withAddress), 'T-CONTENT-010a: with the address set, the LinkedIn message is no longer offered beside it')
  const without = renderToStaticMarkup(createElement(WriteToUs, { subject: 's', section: 'x', address: undefined }))
  expect(!/<button/.test(without) && /Write to us on LinkedIn/.test(without), 'T-CONTENT-010a: without the address, the lesson shows no LinkedIn-only message')
  const link = writeLink({ address: 'fixture@example.test', subject: 'Addition: CPU, When CPU goes wrong', origin: 'https://x.test', pathname: '/learn/cpu', section: 'CPU, lesson 5: When CPU goes wrong' })
  const u = new URL(link)
  expect(u.protocol === 'mailto:' && u.pathname === 'fixture@example.test' && u.searchParams.get('subject') === 'Addition: CPU, When CPU goes wrong', 'T-WRITE-003a: the click does not build "Addition: <topic>, <lesson>" as the subject')
  expect(/Page: https:\/\/x\.test\/learn\/cpu/.test(u.searchParams.get('body') ?? '') && /Section: CPU, lesson 5/.test(u.searchParams.get('body') ?? ''), 'T-WRITE-003a: the click does not name the page and the section in the body')
  expect(writeLink({ address: undefined, subject: 's', origin: 'o', pathname: 'p', section: 's' }) === null, 'T-WRITE-003a: with no address, a click still builds a link')
}

const S = (heading, page = 'cpu') => ({ book: 'part-3', page, heading })
const starts = [
  { id: 'object', topics: [{ id: 'vm', name: 'VM' }, { id: 'esxi', name: 'ESXi' }] },
  { id: 'technology', topics: [{ id: 'cpu', name: 'CPU' }, { id: 'network', name: 'Network' }] },
  { id: 'operation', topics: [{ id: 'performance', name: 'Performance' }] },
]
const fixture = {
  starts,
  courses: [
    { id: 'cpu', reviewed: '2026-11-30', lessons: [
      { title: 'Works', line: 'tell them apart', sections: [S('Architecture')] },
      { title: 'Measured', line: 'read counters', sections: [S('Wait Metrics')] },
      { title: 'Goes wrong', line: 'follow a problem', sections: [] },
    ] },
    { id: 'network', lessons: [{ title: 'Works', line: 'a line Claude drafted', sections: [S('Architecture')] }] }, // no review date
  ],
  points: [
    { topics: ['vm', 'cpu'], sections: [S('VM')] },
    { topics: ['cpu', 'performance'], sections: [S('ESXi')] },
    { topics: ['vm', 'cpu', 'performance'], sections: [] }, // has none of its own: shows those of its points of two topics
  ],
}

// T-CONTENT-010a, on a fixture map: the lessons in order, each with its line and its sections; a lesson with no section shows the gap.
{
  const c = courseView(fixture, data, 'cpu')
  expect(c && c.lessons.map((l) => l.title).join('|') === 'Works|Measured|Goes wrong', 'T-CONTENT-010a: the fixture course does not list its lessons in order')
  expect(c.lessons[0].line === 'tell them apart' && c.lessons[0].sections[0].href === '/read/part-3/cpu/architecture', 'T-CONTENT-010a: a lesson lacks its line or its section')
  expect(c.lessons[2].sections.length === 0 && typeof c.lessons[2].gap === 'string' && c.lessons[2].gap.length > 0, 'T-CONTENT-010a: a lesson with no section does not show a gap')
  expect(c.lessons[0].gap === null, 'T-CONTENT-010a: a lesson with sections shows a gap')
}
// T-CONTENT-012a: a course with no review date is left out; one with a date is shown.
{
  expect(visibleCourses(fixture).map((c) => c.id).join() === 'cpu', 'T-CONTENT-012a: the fixture course with no review date is shown, or the reviewed one is left out')
  expect(courseView(fixture, data, 'network') === null, 'T-CONTENT-012a: a course with no review date has a view')
  // A real course has a well-formed review date or none; with none it is unreviewed (T-CONTENT-012b), and isvara.io leaves it out.
  for (const c of real.courses) expect(c.reviewed === undefined || /^\d{4}-\d{2}-\d{2}$/.test(c.reviewed), `T-CONTENT-012a: course ${c.id} of the real map has a review date that is not a date`)
  const dv = courseView(fixture, data, 'network', undefined, { unreviewed: true })
  expect(dv && dv.unreviewed === true && dv.lessons.every((l) => l.line === null), 'T-CONTENT-012b: an unreviewed course view is not flagged unreviewed, or shows a line Claude drafted')
  expect(courseView(fixture, data, 'cpu', undefined, { unreviewed: true }).unreviewed === false, 'T-CONTENT-012b: a reviewed course is flagged unreviewed')
}
// T-CONTENT-011c, on a fixture map: a topic with no point listed with network is not offered.
{
  expect(nextTopics(fixture, ['network']).length === 0, 'T-CONTENT-011c: topics are offered after network, which no point lists')
  expect(nextTopics(fixture, ['cpu']).join() === 'vm,performance', `T-CONTENT-011c: from cpu the fixture offers ${nextTopics(fixture, ['cpu']).join()}, wanted vm,performance`)
  expect(nextTopics(fixture, ['vm', 'cpu']).join() === 'performance', 'T-CONTENT-011c: from vm and cpu the fixture does not offer performance only')
}
// T-CONTENT-011b, on a fixture and on the real map: every order of a point's topics shows the same sections; the address is canonical.
{
  const pv = (map, t) => pointView(map, data, t)
  const a = pv(fixture, ['vm', 'cpu', 'performance']), b = pv(fixture, ['performance', 'cpu', 'vm'])
  expect(a && b && JSON.stringify(a.sections) === JSON.stringify(b.sections) && a.address === '/learn/vm/cpu/performance' && b.address === a.address, 'T-CONTENT-011b: two orders of a point differ in sections or address')
  expect(a.sections.map((s) => s.heading).join() === 'VM,ESXi', `T-CONTENT-011b: a point with no section of its own shows ${a.sections.map((s) => s.heading).join()}, wanted the sections of its points of two topics`)
  for (const p of real.points) {
    const base = pv(real, p.topics)
    for (const r of routesOfPoint(p)) {
      const v = pv(real, r)
      expect(v && JSON.stringify(v.sections) === JSON.stringify(base.sections) && v.address === base.address, `T-CONTENT-011b: /learn/${r.join('/')} differs from ${base.address}`)
    }
    expect(base.address === `/learn/${canonical(real, p.topics).join('/')}` && JSON.stringify(canonical(real, p.topics)) === JSON.stringify(p.topics), `the real map lists ${p.topics.join(',')} out of canonical order`)
    for (const n of base.next) expect(findPoint(real, n.address.slice(7).split('/')), `${base.address} offers ${n.name}, which has no point`)
  }
}

// T-CONTENT-012c on a fixture: a point built only from courses with no review date is unreviewed; one a reviewed course lists is not.
{
  const fx = {
    starts,
    courses: [
      { id: 'cpu', reviewed: '2026-11-30', lessons: [{ title: 'a', sections: [S('Architecture')] }] },
      { id: 'network', lessons: [{ title: 'a', sections: [S('Architecture'), S('Only Network')] }] },
    ],
    points: [
      { topics: ['vm', 'network'], sections: [S('Only Network')] },
      { topics: ['vm', 'cpu'], sections: [S('Architecture')] },
      { topics: ['esxi', 'cpu'], sections: [S('Nobody Lists This')] },
    ],
  }
  const [onlyUnreviewed, reviewed, none] = fx.points
  expect(isUnreviewedPoint(fx, onlyUnreviewed) === true, 'T-CONTENT-012c: a point listed only by a course with no review date is not unreviewed')
  expect(isUnreviewedPoint(fx, reviewed) === false, 'T-CONTENT-012c: a point a reviewed course lists is unreviewed')
  expect(isUnreviewedPoint(fx, none) === false, 'T-CONTENT-012c: a point no course lists is unreviewed')
}

// The pages of a running build.
const base = process.env.BASE_URL
if (base) {
  const get = async (path) => { const r = await fetch(new URL(path, base), { redirect: 'manual' }); return { status: r.status, html: r.status === 200 ? await r.text() : '' } }
  const hrefs = (html, prefix) => [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')).filter((h) => h.startsWith(prefix))
  const text = (html) => html.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')
  // The Book's own text (a div marked data-book-text) is the author's words and stays as written; the frame around it is the site's.
  const withoutBookText = (html) => {
    let out = html.replace(/<script[\s\S]*?<\/script>/g, ''), at
    while ((at = out.indexOf('data-book-text')) >= 0) {
      const open = out.lastIndexOf('<div', at)
      let depth = 0, i = -1
      for (const m of out.slice(open).matchAll(/<(\/?)div\b/g)) { depth += m[1] ? -1 : 1; if (depth === 0) { i = open + m.index + 6; break } }
      if (i < 0) throw new Error('a data-book-text div is not closed')
      out = out.slice(0, open) + out.slice(i)
    }
    return out
  }
  const canonicalOf = (html) => (html.match(/<link rel="canonical" href="([^"]+)"/) ?? [])[1]
  const inReadingOrder = (t, parts) => { let at = -1; for (const p of parts) { const i = t.indexOf(p, at + 1); if (i < 0) return p; at = i } return null }

  const learn = await get('/learn')
  expect(learn.status === 200, `/learn answered ${learn.status}`)
  // T-CONTENT-009b: open /learn, then CPU; the first lesson of its course links to /read/part-3/cpu/architecture.
  expect(hrefs(learn.html, '/learn/').includes('/learn/cpu'), 'T-CONTENT-009b: /learn has no link to the CPU course')
  const cpu = await get('/learn/cpu')
  expect(cpu.status === 200, `/learn/cpu answered ${cpu.status}`)
  const lesson1 = cpu.html.split('id="lesson-1"')[1]?.split('id="lesson-2"')[0] ?? ''
  expect(hrefs(lesson1, '/read/').includes('/read/part-3/cpu/architecture'), 'T-CONTENT-009b: the first lesson of /learn/cpu does not link to /read/part-3/cpu/architecture')
  // T-CONTENT-010e: the common topics are in no course, and the course page carries none of the filler the author struck (2026-12-07).
  for (const c of real.courses) for (const [i, l] of c.lessons.entries()) expect(!(l.readFirst ?? []).some((x) => /^Metrics? (Nuances|Mastery)$/.test(x.heading)), `T-CONTENT-010e: lesson ${i + 1} of course ${c.id} lists Metrics Nuances or Metric Mastery, which belong to every technology`)
  expect(real.readFirst.some((x) => x.page === 'the-world-of-metrics') && text(learn.html).includes('The World of Metrics'), 'T-CONTENT-010e: /learn no longer lists The World of Metrics under "Read first"')
  for (const path of real.courses.map((c) => `/learn/${c.id}`)) {
    const page = path === '/learn/cpu' ? cpu : await get(path)
    const t = text(page.html)
    for (const gone of ['A course', 'The Book’s own text, in a teaching order', 'Reads in the Book', 'Metrics Nuances', 'Metric Mastery']) expect(!t.includes(gone), `T-CONTENT-010e: ${path} still holds "${gone}"`)
    expect(!/\bPart \d ·/.test(t), `T-CONTENT-010e: ${path} still holds a line that starts "Part <n> ·" under an entry`)
    expect(!/<li id="lesson-\d+"[^>]*>\s*<div[^>]*>\s*<span/.test(page.html), `T-CONTENT-010e: ${path} still holds a number before a lesson heading`)
    // The lower headings sit in the left column as links to anchors on the page, and not as headings inside a lesson.
    expect(!t.includes(wordingEntry('common', 'learn-notes-heading')) && !/>(VM|ESXi|Guest OS|Command line)<\/div><ol/.test(page.html), `T-CONTENT-010e: ${path} still holds a group name or the heading of the technical notes inside a lesson`)
    // T-CONTENT-010e: a small line shows only under an entry whose title repeats in its lesson or equals the course's name, and never repeats a part of itself.
    const course = (/<h1[^>]*>(.*?)<\/h1>/.exec(page.html)?.[1] ?? '').replace(/ Management$/, '')
    for (const lessonHtml of page.html.split('<li id="lesson-').slice(1)) {
      const entries = [...lessonHtml.matchAll(/data-source="book">([^<]*)<\/a>(<div data-under[^>]*>(.*?)<\/div>)?/g)].filter((m) => !/^Read lesson/.test(m[1]))
      const count = (h) => entries.filter((m) => m[1] === h).length
      for (const m of entries) {
        const line = m[3] === undefined ? null : m[3].split(/<span data-source="book">|<\/span>/).filter((x) => x.trim() && x.trim() !== '·').join('|')
        if (line !== null) {
          expect(count(m[1]) > 1 || m[1].toLowerCase() === course.toLowerCase(), `T-CONTENT-010e: ${path} shows a line under "${m[1]}", which neither repeats in its lesson nor is the course's name`)
          const parts = line.split('|')
          expect(new Set(parts).size === parts.length, `T-CONTENT-010e: ${path} shows a line under "${m[1]}" that repeats a part of itself: ${line}`)
        }
      }
      for (const h of new Set(entries.map((m) => m[1]))) if (count(h) > 1) {
        const lines = entries.filter((m) => m[1] === h).map((m) => m[3])
        expect(lines.every((x) => x !== undefined) && new Set(lines).size === lines.length, `T-CONTENT-010e: ${path} shows entries titled "${h}" without lines that tell them apart`)
      }
    }
    const outline = [...page.html.matchAll(/href="#(place-\d+-(?:group-\d+|notes))"/g)].map((m) => m[1])
    expect(outline.length > 0 && outline.every((id) => page.html.includes(`id="${id}"`)), `T-CONTENT-010e: ${path} has no outline of group names under the lessons, or a link of it has no anchor`)
    expect(hrefs(page.html, '/learn/').filter((h) => /\/lessons\/\d+$/.test(h)).length >= 3 && /Next lesson/.test(page.html) && /id="lesson-2"/.test(page.html), `T-CONTENT-010e: ${path} lost its "Read lesson" links, its "Next lesson" links or its anchors`)
  }
  // T-CONTENT-009c: the Book in its order and the framework in its order; no Level 100 to 400 outside the Book's own text.
  const lt = text(learn.html)
  const miss1 = inReadingOrder(lt.split(wordingEntry('learn', 'book-heading'))[1] ?? '', ['Executive Summary', 'Part 1: Concepts', 'Part 2: Consumption', 'Part 3: Counters', 'Part 4: Miscellaneous'])
  expect(miss1 === null, `T-CONTENT-009c: the Book is not listed in its order at "${miss1}"`)
  const fw = (lt.split(wordingEntry('learn', 'framework-heading'))[1] ?? '').split(wordingEntry('learn', 'starts-heading'))[0]
  const miss2 = inReadingOrder(fw, ['Executive Summary', 'Part 1, Your Private Cloud', 'Part 1, Value Management', 'Part 2, Proactive Operations', 'Part 2, Role-based Contents', 'Part 4, SDDC vs IaaS', 'Part 4, Epilogue'])
  expect(miss2 === null, `T-CONTENT-009c: the SP5 framework is not listed in its order at "${miss2}"`)
  const pointPages = real.points.map((p) => `/learn/${p.topics.join('/')}`)
  for (const [path, html] of [['/learn', learn.html], ['/learn/cpu', cpu.html], ...(await Promise.all(pointPages.map(async (p) => [p, (await get(p)).html])))]) {
    expect(!/Level\s*[1-4]00/i.test(text(withoutBookText(html))), `T-CONTENT-009c: ${path} holds a Level 100 to 400 label outside the Book's own text`)
  }
  // T-CONTENT-009e: /learn/sp5-framework shows the steps of the real map's framework list in order, each section with the Book's text and its link.
  expect(hrefs(learn.html, '/learn/').includes('/learn/sp5-framework'), 'T-CONTENT-009e: /learn has no link to /learn/sp5-framework')
  const sp5 = await get('/learn/sp5-framework')
  expect(sp5.status === 200, `T-CONTENT-009e: /learn/sp5-framework answered ${sp5.status}`)
  const steps = real.framework.map((f, i) => sp5.html.split(`id="step-${i + 1}"`)[1]?.split(`id="step-${i + 2}"`)[0] ?? '')
  const missStep = inReadingOrder(text(sp5.html), real.framework.map((f) => f.line))
  expect(missStep === null, `T-CONTENT-009e: the steps are not in the order of the map at "${missStep}"`)
  expect(real.framework.length === 7 && steps.every((s) => s.length > 0), 'T-CONTENT-009e: a step of the map has no block on the page')
  real.framework.forEach((f, i) => {
    expect((steps[i].match(/data-book-text/g) ?? []).length >= f.sections.length, `T-CONTENT-009e: step ${i + 1} (${f.line}) shows fewer blocks of the Book's text than it has sections`)
    for (const s of f.sections) expect(hrefs(steps[i], '/read/').some((h) => { const at = `/read/${s.book}/${s.page}`; return h === at || h.startsWith(`${at}#`) || h.startsWith(`${at}/`) }), `T-CONTENT-009e: step ${i + 1} has no link to ${s.book}/${s.page} (${s.heading})`)
  })
  expect(!/Lesson|Check yourself/i.test(text(withoutBookText(sp5.html))), 'T-CONTENT-009e: /learn/sp5-framework shows a lesson or a check yourself')
  expect(!/Level\s*[1-4]00/i.test(text(withoutBookText(sp5.html))), 'T-CONTENT-009e: /learn/sp5-framework holds a Level 100 to 400 label outside the Book\'s own text')
  // T-CONTENT-011a: /learn/cpu, then vm, then performance; the address follows the route; a reload shows the same sections.
  expect(hrefs(cpu.html, '/learn/cpu/').includes('/learn/cpu/vm'), 'T-CONTENT-011a: /learn/cpu does not offer VM')
  const cv = await get('/learn/cpu/vm')
  expect(cv.status === 200 && hrefs(cv.html, '/learn/').includes('/learn/cpu/vm/performance'), 'T-CONTENT-011a: /learn/cpu/vm does not offer performance at /learn/cpu/vm/performance')
  const vcp = await get('/learn/vm/cpu/performance')
  const again = await get('/learn/vm/cpu/performance')
  expect(vcp.status === 200 && hrefs(vcp.html, '/read/').join() === hrefs(again.html, '/read/').join() && hrefs(vcp.html, '/read/').some((h) => h.startsWith('/read/part-3/consumer-objects/performance-guest-os--vm#latency-sensitivity')), 'T-CONTENT-011a: /learn/vm/cpu/performance does not show the same sections on a second load')
  const route = await get('/learn/cpu/vm/performance')
  expect(route.status === 200 && hrefs(route.html, '/read/').join() === hrefs(vcp.html, '/read/').join(), 'T-CONTENT-011a: reloading /learn/cpu/vm/performance shows other sections than the canonical address')
  expect(canonicalOf(route.html)?.endsWith('/learn/vm/cpu/performance'), `T-CONTENT-011a: the route address /learn/cpu/vm/performance has the canonical link ${canonicalOf(route.html)}`)
  // T-CONTENT-011b: another order shows the same sections, and names the canonical address.
  const pcv = await get('/learn/performance/cpu/vm')
  expect(pcv.status === 200 && hrefs(pcv.html, '/read/').join() === hrefs(vcp.html, '/read/').join(), 'T-CONTENT-011b: /learn/performance/cpu/vm shows other sections than /learn/vm/cpu/performance')
  expect(canonicalOf(pcv.html)?.endsWith('/learn/vm/cpu/performance'), `T-CONTENT-011b: its canonical link is ${canonicalOf(pcv.html)}`)
  // T-CONTENT-011c, on the real map: no point lists CPU with capacity, so the course does not offer it; a missing point is a 404.
  expect(!hrefs(cpu.html, '/learn/').includes('/learn/cpu/capacity'), 'T-CONTENT-011c: /learn/cpu offers capacity, which no point lists with CPU')
  expect((await get('/learn/cpu/capacity')).status === 404, 'T-CONTENT-011c: /learn/cpu/capacity opens, and no point lists it')
  // T-CONTENT-010a, on the course: the lessons in order, and the lesson the Book does not cover shows its gap and the way to write.
  const lt2 = text(cpu.html)
  const miss3 = inReadingOrder(lt2, ['How CPU works in a virtual world', 'How CPU is measured, at each layer', 'How CPU performance is managed', 'How CPU capacity is managed', 'When CPU goes wrong', 'Check yourself'])
  expect(miss3 === null, `T-CONTENT-010a: /learn/cpu does not list its lessons in order at "${miss3}"`)
  expect(/The Book has no CPU walk-through/.test(lt2) && /Know this area\? Write to us/.test(lt2), 'T-CONTENT-010a: /learn/cpu shows no gap with "Know this area? Write to us"')
  // R-CONTENT-010, R-WS-049: the title is the topic's plain name, an operation adds "Management", and no small line names the kind.
  const titleOf = (html) => /<h1[^>]*>(.*?)<\/h1>/.exec(html)?.[1] ?? ''
  expect(titleOf(cpu.html) === 'CPU', `T-CONTENT-010a: the title of /learn/cpu is "${titleOf(cpu.html)}", not "CPU"`)
  expect(titleOf((await get('/learn/performance')).html) === 'Performance Management', 'T-CONTENT-010a: the title of /learn/performance is not "Performance Management"')
  expect(!/a course in|lessons<\/h1>|A point of the grid|pick a topic at the left|, lesson \d+ of \d+/.test(cpu.html + (await get('/learn/cpu/vm')).html), 'T-CONTENT-010a: a course or point page still holds a kind label, a count or a layout sentence')
  // R-CONTENT-003, R-CONTENT-010: a lesson holds the Book's own text of its sections, not only their headings.
  const bookWords = (html) => { const bare = html.replace(/<script[\s\S]*?<\/script>/g, ''); return { blocks: [...bare.matchAll(/data-book-text/g)].length, chars: bare.length - withoutBookText(bare).length } }
  // T-CONTENT-010b: the lessons that name sections are read from the real map, never from a fixed list. Every built course is read; the text
  // is on the lesson's own page, and the course page holds none of it.
  const pageOf = { cpu }
  for (const c of real.courses.filter((c) => c.id !== 'cpu')) pageOf[c.id] = await get(`/learn/${c.id}`)
  const lessonPage = {}
  for (const course of real.courses) {
    expect(bookWords(pageOf[course.id].html).blocks === 0, `T-CONTENT-010b: the course page /learn/${course.id} holds the Book's text, which belongs on the lesson pages`)
    const asked = []
    for (const [i, l] of course.lessons.entries()) {
      const n = i + 1
      const r = await get(`/learn/${course.id}/lessons/${n}`)
      lessonPage[`${course.id}/${n}`] = r
      expect(r.status === 200, `T-CONTENT-010d: /learn/${course.id}/lessons/${n} answered ${r.status}`)
      if (!l.sections || l.sections.length === 0) continue
      asked.push(n)
      const w = bookWords(r.html)
      expect(w.blocks > 0 && w.chars > 1500, `T-CONTENT-010b: lesson ${n} of /learn/${course.id} holds ${w.blocks} blocks of the Book's text and ${w.chars} characters of it, wanted the sections' text`)
    }
    expect(asked.length === course.lessons.filter((l) => l.sections && l.sections.length > 0).length && asked.length >= 3, `T-CONTENT-010b: the test read ${asked.length} lessons of the ${course.id} course of the map`)
  }
  // T-CONTENT-010d: the lessons of the CPU course are linked in order, and a lesson that is not there is a 404.
  {
    const n = real.courses.find((c) => c.id === 'cpu').lessons.length
    for (let i = 1; i <= n; i++) {
      const h = hrefs(lessonPage[`cpu/${i}`].html, '/learn/cpu/lessons/')
      expect(i === n || h.includes(`/learn/cpu/lessons/${i + 1}`), `T-CONTENT-010d: lesson ${i} of the CPU course does not link the next lesson`)
      expect(i === 1 || h.includes(`/learn/cpu/lessons/${i - 1}`), `T-CONTENT-010d: lesson ${i} of the CPU course does not link the previous lesson`)
      expect(hrefs(cpu.html, '/learn/cpu/lessons/').includes(`/learn/cpu/lessons/${i}`) || !real.courses.find((c) => c.id === 'cpu').lessons[i - 1].sections?.length, `T-CONTENT-010d: /learn/cpu does not link lesson ${i}`)
    }
    expect((await get(`/learn/cpu/lessons/${n + 1}`)).status === 404 && (await get('/learn/cpu/lessons/0')).status === 404, 'T-CONTENT-010d: a lesson that is not in the course opens')
    const sitemap = await (await fetch(new URL('/sitemap.xml', base))).text()
    expect(sitemap.includes('/learn/cpu/lessons/1</loc>'), 'T-CONTENT-010d: the lesson pages are not in the sitemap')
  }
  // T-CONTENT-012b: a built course the author has not reviewed shows with no draft remark, no review date, no drafted line and no index entry.
  for (const c of real.courses.filter((c) => !c.reviewed)) {
    const html = pageOf[c.id].html
    const bare = withoutBookText(html)
    expect(!/Draft|has not reviewed/.test(text(html)) && !/data-draft/.test(html), `T-CONTENT-012b: /learn/${c.id} shows a draft remark`)
    expect(!/reviewed (it )?on|reviewed by the author on|\b20\d\d-\d\d-\d\d\b/.test(text(bare)), `T-CONTENT-012b: /learn/${c.id} names a review date`)
    expect(/<meta name="robots" content="noindex/.test(html), `T-CONTENT-012b: /learn/${c.id} is unreviewed and is not noindex`)
    const firstLine = c.lessons.find((l) => l.line)?.line
    if (firstLine) expect(!text(bare).includes(firstLine.slice(0, 40)), `T-CONTENT-012b: /learn/${c.id} shows a line Claude drafted before the author accepted the course`)
  }
  // T-CONTENT-018a: the course map lists each course of the reviewed structure that has been built, and each opens; a topic with no course is not linked as one.
  {
    const map = JSON.parse(readFileSync('book/book-map.json', 'utf8'))
    const built = map.courses.map((c) => c.id)
    const every = map.starts.flatMap((st) => st.topics.map((t) => t.id))
    expect(every.every((id) => built.includes(id)), `T-CONTENT-018a: the map lists ${built.join()}, wanted a course for every topic of the three starts (${every.join()})`)
    for (const id of built) {
      const r = id === 'cpu' ? cpu : pageOf[id]
      expect(r.status === 200 && hrefs(learn.html, '/learn/').includes(`/learn/${id}`), `T-CONTENT-018a: /learn/${id} does not open, or /learn does not link it`)
    }
    const topics = map.starts.flatMap((s) => s.topics.map((t) => t.id))
    for (const id of topics.filter((t) => !built.includes(t))) {
      expect(!hrefs(learn.html, '/learn/').includes(`/learn/${id}`), `T-CONTENT-018a: /learn links /learn/${id}, a course that is not built`)
      expect((await get(`/learn/${id}`)).status === 404 || !hrefs(learn.html, '/learn/').includes(`/learn/${id}`), `T-CONTENT-018a: /learn/${id}, not built, opens as a course`)
    }
  }
  // T-CONTENT-011d: a point of level 5 shows its own section's text and never its parent's.
  {
    const mem = await get('/learn/guest-os/memory/capacity')
    const t = text(mem.html)
    expect(mem.status === 200 && t.includes('Accuracy of Guest OS memory has been a debate'), 'T-CONTENT-011d: /learn/guest-os/memory/capacity does not show the text of its level-5 section "Memory Sizing"')
    expect(!t.includes('Notice the number is in vCPU'), 'T-CONTENT-011d: /learn/guest-os/memory/capacity shows the text of "CPU Sizing", a sibling under the parent "Guest OS Sizing"')
    expect(!t.includes('What rules to follow then sizing the footprint'), 'T-CONTENT-011d: /learn/guest-os/memory/capacity shows the text that follows its section (the next heading of any level)')
    const vm = text((await get('/learn/vm/memory/capacity')).html)
    expect(vm.includes('Since the goal is to calculate the total footprint') && !vm.includes('Accuracy of Guest OS memory'), 'T-CONTENT-011d: /learn/vm/memory/capacity does not show the VM Footprint "Memory Sizing" alone')
  }
  // T-CONTENT-012c: a point built only from unreviewed courses shows no remark, is noindex and is out of the sitemap; one a reviewed course lists is indexed.
  {
    const sitemap = (await (await fetch(new URL('/sitemap.xml', base))).text())
    const listed = (path) => sitemap.includes(`${path}</loc>`)
    let drafts = 0, indexed = 0
    for (const pt of real.points) {
      const path = `/learn/${canonical(real, pt.topics).join('/')}`
      const r = await get(path)
      if (r.status !== 200) { expect(false, `T-CONTENT-012c: ${path} does not open`); continue }
      if (isUnreviewedPoint(real, pt)) {
        drafts++
        expect(!/Draft|has not reviewed/.test(text(r.html)) && !/data-draft/.test(r.html) && /<meta name="robots" content="noindex/.test(r.html) && !listed(path), `T-CONTENT-012c: the unreviewed point ${path} shows a draft remark, lacks noindex, or is in the sitemap`)
      } else {
        indexed++
        expect(!/<meta name="robots" content="noindex/.test(r.html) && !/Draft|has not reviewed/.test(text(r.html)) && listed(path), `T-CONTENT-012c: the point ${path} has a reviewed course and is noindex, missing from the sitemap or shows a draft remark`)
      }
    }
    expect(drafts > 0 && indexed > 0, `T-CONTENT-012c: the real map has ${drafts} draft and ${indexed} indexed points, wanted both`)
  }
  // T-CONTENT-010c (the page's own markup): every figure after the first lesson's is lazy.
  {
    let all = 0, notLazy = 0
    for (const key of Object.keys(lessonPage).filter((k) => k.startsWith('cpu/'))) {
      const imgs = [...lessonPage[key].html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]).slice(1)
      all += imgs.length
      notLazy += imgs.filter((t) => !/loading="lazy"/.test(t)).length
    }
    expect(all > 0 && notLazy === 0, `T-CONTENT-010c: ${notLazy} of ${all} figures after the first one of a lesson page are not loading="lazy"`)
  }
  // T-CONTENT-010c in a browser: a first load, the network recorded; no figure below the first screen is requested before a scroll.
  // Chrome loads a lazy figure that is within its own distance of the screen (up to 2,500 px), so that distance is the "first screen" margin.
  {
    const { chromium } = req('playwright-core')
    const launch = process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }
    const browser = await chromium.launch({ ...launch, args: ['--no-sandbox'] })
    try {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
      const asked = []
      page.on('request', (r) => { if (/\/book-media\//.test(r.url())) asked.push(r.url()) })
      await page.goto(new URL('/learn/cpu/lessons/3', base).href, { waitUntil: 'load' })
      await page.waitForTimeout(2500)
      const places = await page.evaluate(() => [...document.images].map((i) => ({ src: i.currentSrc || i.src, top: i.getBoundingClientRect().top + window.scrollY })))
      const far = places.filter((f) => asked.includes(f.src) && f.top > 800 + 2500)
      expect(places.length > 100, `T-CONTENT-010c: the lesson page holds ${places.length} figures, the lesson shows many more`)
      expect(far.length === 0 && asked.length < places.length / 4, `T-CONTENT-010c: ${asked.length} of ${places.length} figures were requested before a scroll, ${far.length} of them below the first screen`)
    } finally { await browser.close() }
  }
  // R-WRITE-004: no page holds the address of the author's email or a mailto: link.
  expect(!/mailto:/.test(cpu.html) && !/@gmail\./.test(cpu.html), 'R-WRITE-004: /learn/cpu holds a mailto: link or an email address')
}

if (problems.length) { console.error(`test:learn: ${problems.length} problem(s)\n  - ${problems.join('\n  - ')}`); process.exit(1) }
console.log(`test:learn: the rules hold on the fixture maps and the real map${base ? `; the pages of ${base} read as the scenarios say` : ' (no BASE_URL: the pages of a running build are not read)'}`)
