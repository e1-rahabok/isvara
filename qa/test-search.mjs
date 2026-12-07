// The search of the Book (R-CONTENT-013): T-CONTENT-013a, T-CONTENT-013b, T-CONTENT-013c, T-CONTENT-013d.
//   node ../../qa/test-search.mjs                                  013a: the search on fixtures and on the real Book, no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-search.mjs   also 013b and 013c in a real browser against a running build
import { readFileSync } from 'node:fs'
import { timedTest } from '../build/website/site-logic/book-reading/timedRegex.mjs'
import { extractFigures, safeRegex, variants } from '../build/website/site-logic/book-reading/searchIndex.mjs'
import { searchIndex } from '../build/website/site-logic/book-reading/searchEngine.mjs'
import { req } from './lib/website-modules.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }

// A section of a real chapter is longer than a stub (the lookup of a term's section skips the short ones): the filler holds no word the tests search for.
const FILLER = ' The chapter goes on with other subjects for a while.'.repeat(8)
const sec = (title, body, href) => { const text = body + FILLER; return { bookTitle: 'Part 3', title, href, text, textLower: text.toLowerCase(), titleLower: title.toLowerCase() } }
const fig = (title, alt, around, href) => ({ bookTitle: 'Part 3', title, href, src: '/book-media/part-3/image1.png', alt, around, textLower: `${alt} ${around}`.toLowerCase() })
const fixture = {
  sections: [
    sec('CPU Ready', 'CPU ready is the time a vCPU waits to be scheduled on a physical core.', '/fixture/cpu#cpu-ready'),
    sec('Memory', 'Ballooning reclaims memory from a guest.', '/fixture/memory#memory'),
    sec('Co-stop', 'Co-stop holds back a vCPU whose sibling is too far behind.', '/fixture/cpu#co-stop'),
  ],
  figures: [fig('Co-stop', 'A graph', 'The co-stop of a VM with eight vCPUs rises with the ready time.', '/fixture/cpu#fig-image1')],
  terms: {
    glossary: [{ term: 'Demand', meaning: 'What a VM would use if nothing waited.', also: [], file: '' }, { term: 'Co-stop', meaning: 'vCPU state: held back because a sibling is behind.', also: ['CoStop'], file: '' }],
    misreadings: [{ id: 'm', title: 'CPU Ready', text: '"High ready means the host is full" → check the sizing.' }],
    metricNames: [{ id: 'x', title: 'CPU Ready' }],
    userTerms: [{ id: 'want', match: ['\\bslow vm\\b'], means: 'ready demand' }],
  },
}
const found = (q, opts) => searchIndex(fixture, q, opts)

// T-CONTENT-013a on fixtures.
expect(found('ready').some((r) => r.kind === 'section' && r.href === '/fixture/cpu#cpu-ready'), '013a: "ready" finds the section CPU Ready')
expect(!found('slow vm').some((r) => r.kind === 'glossary' && r.title === 'Demand'), '013a: a glossary term with no section in the Book is not listed')
expect(found('slow vm').some((r) => r.href === '/fixture/cpu#cpu-ready'), '013a: "slow vm" is mapped by a user-terms row to the words ready and demand, and finds CPU Ready')
expect(found('co-?stop').length === 0, '013a: with the switch off, "co-?stop" is read as plain words and finds nothing')
const re = found('co-?stop', { regex: true })
expect(re.some((r) => r.kind === 'section' && r.title === 'Co-stop'), '013a: with the switch on, "co-?stop" finds Co-stop')
expect(re.some((r) => r.kind === 'figure' && r.href.endsWith('#fig-image1') && r.image), '013a: a figure is found by the words around it, with its image and its anchor')
expect(found('co-stop').some((r) => r.kind === 'glossary' && r.title === 'Co-stop'), '013a: the glossary entry is found by its term')
expect(found('ready').some((r) => r.kind === 'misreading') && found('ready').some((r) => r.kind === 'metric'), '013a: a misreading and a metric name open the Book at their section')
expect(found('x').length === 0, '013a: fewer than 2 characters find nothing')
for (const bad of ['(a+)+', '(.*)*b', '(a)\\1', 'a'.repeat(81), '[']) expect(safeRegex(bad) === null, `013a: the pattern ${bad.slice(0, 12)} is refused`)
for (const ok of ['co-?stop', 'ballo+n', '\\b(drs|vmotion)\\b']) expect(safeRegex(ok) !== null, `013a: the example ${ok} is accepted`)
const lines = ['Some words before.', '', '<img src="/book-media/part-3/image7.png" style="width:1in;height:1in" alt="A graph Description automatically generated" />', '', 'Words after the figure.']
const [f] = extractFigures(lines)
expect(f.key === 'image7' && f.alt === 'A graph' && /before/.test(f.around) && /after/.test(f.around), '013a: a figure keeps its key, its alt text without the boilerplate and the words around it')

// T-CONTENT-013e on fixtures: words the Book does not use still find the Book. Each of these fails on a search that matches the typed letters only.
{
  const many = []
  for (let i = 0; i < 30; i++) many.push(sec(`VM page ${i}`, `The vm and the guest os share a host, vm ${i}.`, `/fixture/vm${i}#vm${i}`))
  const book = {
    sections: [
      ...many,
      sec('Ballooning', 'The balloon driver takes memory back from a guest.', '/fixture/memory#ballooning'),
      sec('Noisy Neighbor', 'A noisy neighbor takes the cores of the others.', '/fixture/noisy#noisy-neighbor'),
      sec('Contention', 'Contention is a vCPU waiting for a core while it has work.', '/fixture/cpu#contention'),
    ],
    figures: [],
    terms: { glossary: [], misreadings: [], metricNames: [], userTerms: [{ id: 'vm-slow', match: ['\\bvm (is|feels) laggy'], means: 'VM contention waiting' }] },
  }
  const top = (q) => searchIndex(book, q).filter((r) => r.kind === 'section').slice(0, 3).map((r) => r.href)
  expect(top('ballooning')[0] === '/fixture/memory#ballooning', '013e: "ballooning" finds the section that writes "balloon"')
  expect(top('neighbour')[0] === '/fixture/noisy#noisy-neighbor', '013e: the British "neighbour" finds the section that writes "neighbor"')
  expect(top('my vm is laggy').includes('/fixture/cpu#contention'), '013e: "my vm is laggy" reaches the contention section through the mapped words, though 30 other sections hold "vm"')
  expect(top('the vm is laggy')[0] === '/fixture/cpu#contention', '013e: the mapped row outranks sections that only repeat the common word "vm"')
  expect(top('how do i')?.length >= 0, '013e: a query made only of little words still runs')
  expect(variants('utilisation').includes('utilization') && variants('latencies').includes('latency'), '013e: spelling variants of a word')
}

// T-CONTENT-013a: a pattern that backtracks without end is stopped, and a normal search runs after it.
{
  const text = 'a'.repeat(60) + '!'
  const big = { ...fixture, sections: [sec('Long', text, '/fixture/long#long'), ...fixture.sections] }
  for (const p of ['(a|aa)+$', '(.|..)+x9', '(\\w|\\w\\w)+!x', '(.*)(.*)(.*)(.*)x9']) {
    const t0 = Date.now()
    let r
    try { r = searchIndex(big, p, { regex: true, test: timedTest(300) }) } catch (e) { r = e }
    expect((Array.isArray(r) ? r.length === 0 : Boolean(r?.message)) && Date.now() - t0 < 2000, `013a: the pattern ${p} is stopped within the time limit (took ${Date.now() - t0} ms)`)
  }
  expect(searchIndex(big, 'co-?stop', { regex: true, test: timedTest(300) }).length > 0, '013a: a normal pattern runs after a stopped one')
}

// T-CONTENT-013a, the slow CI run: the time limit costs the same however many texts the scan reads. The real index holds thousands of
// sections, notes and figures; a limit run once per text spent most of the one-second budget on its own setup and made a loaded
// runner answer "no results". 6,000 rows under the real one-second budget must still answer.
{
  const rows = Array.from({ length: 6000 }, (_, i) => sec(`Row ${i}`, `filler text number ${i}${i === 5999 ? ' with co-stop at the end' : ''}`, `/fixture/row${i}#row${i}`))
  const many = { ...fixture, sections: rows }
  const t0 = Date.now()
  let r
  try { r = searchIndex(many, 'co-?stop', { regex: true, test: timedTest(1000) }) } catch (e) { r = e }
  expect(Array.isArray(r) && r.length > 0, `013a: a regular-expression search over 6,000 rows answers inside the one-second limit (took ${Date.now() - t0} ms${Array.isArray(r) ? '' : `; ${r?.message}`})`)
}

// T-CONTENT-013a on the real Book: the terms and the figures.
{
  const terms = JSON.parse(readFileSync('book/search-terms.json', 'utf8'))
  const books = JSON.parse(readFileSync('book/books.json', 'utf8'))
  const index = JSON.parse(readFileSync('book/chapter-index.json', 'utf8'))
  expect(terms.glossary.length > 0 && index.length > 0 && books.length > 0, '013a: the real terms, index and books are there')
}

// T-CONTENT-013d on fixtures and on the real notes: a term found only in a technical note lists a result marked as a note, and its address opens the note at a heading that exists.
{
  const note = { noteTitle: 'Linux Queue Note', title: 'The multi-queue layer', href: '/read/notes/linux-disk-queue-architecture-i-o-data-path#the-multi-queue-layer', text: 'blk-mq splits the queue per core.', textLower: 'blk-mq splits the queue per core.', titleLower: 'the multi-queue layer' }
  const withNotes = { ...fixture, notes: [note] }
  const r = searchIndex(withNotes, 'blk-mq')
  expect(r.some((x) => x.kind === 'note' && x.href === note.href && /Technical note/.test(x.bookTitle)), '013d: a term found only in a note lists a result marked "Technical note", with the note\'s address')
  expect(!searchIndex(fixture, 'blk-mq').some((x) => x.kind === 'note'), '013d: without notes in the index, the same term finds no note (the test fails when notes are left out)')
  const { headingIds, noteSections } = await import('../build/website/site-logic/book-reading/notes.mjs')
  const { noteHtml } = await import('../build/website/site-logic/book-reading/noteHtml.mjs')
  const list = JSON.parse(readFileSync('book/book-notes.json', 'utf8')).filter((n) => n.kind === 'note')
  const clean = (t) => t.replace(/<[^>]+>/g, '').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`~]/g, '').replace(/\s+/g, ' ').trim()
  const rows = []
  for (const n of list) {
    const md = readFileSync(n.file, 'utf8')
    const html = noteHtml(md)
    const secs = noteSections(n.id, md, headingIds(html), clean)
    expect(secs.length === headingIds(html).length, `013d: ${n.id}: every heading of the file is a heading of its page`)
    for (const s of secs) {
      rows.push({ noteTitle: s.noteTitle, title: s.title, href: `/read/notes/${s.id}#${s.anchor}`, text: s.text, textLower: s.text.toLowerCase(), titleLower: s.title.toLowerCase() })
      expect(html.includes(`id="${s.anchor}"`), `013d: the heading "${s.title}" of ${n.id} has the anchor ${s.anchor} on its page`)
    }
  }
  expect(!rows.some((r) => /(flowchart|graph) (TD|LR|TB|BT)\b|sequenceDiagram|-->|^\s*timeline\b/.test(r.text)), '013d: the source of a Mermaid diagram is not in the text of a result')
  expect(!rows.some((r) => /\\(text|frac|times|sum|mathbf)\b|\$/.test(r.text)), '013d: no TeX of a formula is in the text of a result')
  const real = searchIndex({ ...fixture, notes: rows }, 'blk-mq')
  expect(real.some((x) => x.kind === 'note' && x.href.startsWith('/read/notes/linux-disk-queue-architecture-i-o-data-path#')), '013d: "blk-mq" lists a result in the Linux disk queue note')
}

// T-CONTENT-013b and T-CONTENT-013c in a browser.
const base = process.env.BASE_URL
if (base) {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  const field = '[role=dialog] input:not([type=checkbox])'
  const showAll = async (page) => { for (let i = 0; i < 4; i++) { const was = await page.evaluate(() => { const el = [...document.querySelectorAll('[role=dialog] [role=option]')].find((o) => /^\s*Show all \d+/.test(o.textContent ?? '')); el?.click(); return !!el }); if (!was) break } }
  const settled = () => !/searching/.test(document.querySelector('[role=dialog]')?.textContent ?? '')
  try {
    const page = await browser.newPage()
    const open = async () => {
      await page.goto(`${base}/`, { waitUntil: 'networkidle' })
      // The shortcut works once the page has hydrated: press it again until the palette opens.
      for (let i = 0; i < 20 && !(await page.$(field)); i++) { await page.keyboard.press('Control+k'); await page.waitForTimeout(500) }
      await page.waitForSelector(field)
    }

    await open()
    await page.fill(field, 'balloon')
    await page.waitForSelector('[role=dialog] [role=option]')
    await page.waitForFunction(settled)
    await showAll(page)
    const kinds = await page.$$eval('[role=dialog] [role=option]', (b) => b.map((x) => x.firstElementChild?.textContent))
    expect(kinds.includes('Text'), '013b: "balloon" lists a section of the Book')
    expect(kinds.includes('Term'), '013b: "balloon" lists a glossary entry')
    await page.click(`[role=dialog] [role=option][data-idx="${kinds.indexOf('Text')}"]`)
    await page.waitForURL(/\/read\//)
    expect(/\/read\//.test(page.url()), '013b: Enter opens a page of the Book')

    await open()
    await page.fill(field, 'co-stop')
    await page.waitForFunction(() => document.querySelectorAll('[role=dialog] [role=option]').length > 1, null, { timeout: 15000 })
    await page.waitForFunction(settled)
    await showAll(page)
    const rows = await page.$$eval('[role=dialog] [role=option]', (b) => b.map((x) => ({ kind: x.firstElementChild?.textContent, img: !!x.querySelector('img') })))
    const at = rows.findIndex((r) => r.kind === 'Figure')
    expect(at >= 0 && rows[at].img, '013c: "co-stop" lists a figure result with its image')
    if (at >= 0) {
      await page.click(`[role=dialog] [role=option][data-idx="${at}"]`)
      await page.waitForURL(/#fig-/)
      const id = new URL(page.url()).hash.slice(1)
      await page.waitForSelector(`img#${id}`)
      const inView = await page.$eval(`img#${id}`, (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight })
      expect(inView, '013c: Enter opens the page scrolled to the figure')
    }

    await open()
    await page.fill(field, 'blk-mq')
    await page.waitForFunction(() => document.querySelectorAll('[role=dialog] [role=option]').length > 1, null, { timeout: 15000 })
    await page.waitForFunction(settled)
    await showAll(page)
    const noteRows = await page.$$eval('[role=dialog] [role=option]', (b) => b.map((x) => ({ kind: x.firstElementChild?.textContent, text: x.textContent })))
    const noteAt = noteRows.findIndex((r) => r.kind === 'Note')
    expect(noteAt >= 0 && /Technical note/.test(noteRows[noteAt].text), '013d: "blk-mq" lists a result marked "Technical note"')
    if (noteAt >= 0) {
      await page.click(`[role=dialog] [role=option][data-idx="${noteAt}"]`)
      await page.waitForURL(/\/read\/notes\/.+#.+/)
      const id = decodeURIComponent(new URL(page.url()).hash.slice(1))
      await page.waitForSelector(`[id="${id}"]`)
      expect(await page.$eval(`[id="${id}"]`, (el) => el.getBoundingClientRect().top < innerHeight), '013d: Enter opens the note at the heading')
    }

    // T-CONTENT-013e on the real Book: words the Book does not use find the section, the glossary entry or the note that answers.
    const ask = async (q) => (await (await fetch(`${base}/api/search?q=${encodeURIComponent(q)}`)).json()).results ?? []
    const real = [
      ['ballooning', (r) => /balloon/i.test(r.title)],
      ['neighbour', (r) => /neighbou?r/i.test(r.title)],
      ['my vm is laggy', (r) => r.kind === 'glossary' && /troubleshooting/i.test(r.title)],
      ['cpu steal', (r) => /co-stop|ready/i.test(r.title)],
      ['hypervisor scheduler', (r) => r.kind === 'section'],
    ]
    for (const [q, ok] of real) expect((await ask(q)).some(ok), `013e: "${q}" lists a result that answers it`)
    expect((await ask('virtio')).some((r) => r.kind === 'note'), '013e: "virtio", a word only a technical note uses, lists a note')

    await open()
    await page.check('[role=dialog] input[type=checkbox]')
    await page.fill(field, 'co-?stop')
    // The search starts after a short debounce: wait for its rows, not only for "not searching".
    await page.waitForFunction(() => document.querySelectorAll('[role=dialog] [role=option]').length > 1, null, { timeout: 15000 })
    await page.waitForFunction(settled)
    expect((await page.textContent('[role=dialog]')).includes('Regular expression, not case sensitive'), '013: the switch shows its help line with three examples')
    expect((await page.$$('[role=dialog] [role=option]')).length > 1, '013: "co-?stop" with the switch on lists results')
  } finally {
    await browser.close()
  }
}

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log(`search tests pass${base ? ' (with the browser)' : ' (no server)'}`)
