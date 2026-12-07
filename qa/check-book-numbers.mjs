// T-CONTENT-028a, T-CONTENT-028b (R-CONTENT-028): the number of each chapter and section follows the heading hierarchy of the Word book.
//   node ../../qa/check-book-numbers.mjs   the Book's generated files against its Markdown and the Word outline, then the fixtures
// The check reads build/website/book/books/ and works out each number again from the heading depth alone (a chapter by its place in its Part,
// a section by its chapter), then compares that with the numbers of the generated pages, the chapter index and the outline, and with the
// outline of the Word books in qa/fixtures/book-outline-word.json. It fails and names the page, or the heading, whose number differs.
import fs from 'node:fs'

import { buildBook, slugOf } from '../build/website/scripts/lib/book-pages.mjs'
import { checkToc, compareToc, headingsOfDocx, makeDocx, outlineOfHeadings, stripPartChapter, TOC_FILES } from './lib/toc-docx.mjs'

const clean = (s) => s.replace(/­/g, '').replace(/\s+/g, ' ').trim()

/** The numbers the heading depth gives, worked out here on their own: Map of line -> { num, title }. */
export function expectedNumbers(markdown, firstChapter = 1) {
  const lines = markdown.split('\n')
  const heads = []
  let fence = false
  lines.forEach((l, i) => {
    if (/^\s*(```|~~~)/.test(l)) { fence = !fence; return }
    const m = !fence && /^(#{1,6})\s+(.+?)\s*$/.exec(l)
    if (m) heads.push({ level: m[1].length, title: m[2], line: i })
  })
  const part = heads.some((h) => /^part\s+\d+/i.test(h.title.replace(/[*_`]/g, '')))
  const chapterDepth = part ? 2 : 1
  const stack = []
  let ch = firstChapter - 1
  let sec = 0
  const out = new Map()
  for (const h of heads) {
    while (stack.length && stack[stack.length - 1] >= h.level) stack.pop()
    const depth = stack.length + 1
    stack.push(h.level)
    if (depth === chapterDepth) { ch++; sec = 0; out.set(h.line, { num: `${ch}`, title: h.title }) }
    else if (depth === chapterDepth + 1) { sec++; out.set(h.line, { num: `${ch}.${sec}`, title: h.title }) }
  }
  return { numbers: out, heads }
}

/** Problems of one built book: pages, index entries and outline against the numbers the heading depth gives. */
export function problemsOfBook(id, markdown, built, firstChapter = 1) {
  const problems = []
  const { numbers, heads } = expectedNumbers(markdown, firstChapter)
  const lines = markdown.split('\n')
  // Every page: the number of its own heading, never a count of pages.
  let last = ''
  for (const p of built.pages) {
    const own = heads.find((h) => h.line >= p.startLine)
    const want = own && numbers.has(own.line) ? numbers.get(own.line).num : own && own.line === p.startLine ? last : ''
    if (numbers.has(own?.line)) last = numbers.get(own.line).num
    if (p.num !== want) problems.push(`${id}/${p.slug}: the page shows "${p.num}", the heading depth gives "${want}"`)
  }
  // Every numbered heading in the outline, in order, with the same number and title.
  const flat = []
  for (const c of built.outline) { flat.push(c); flat.push(...c.sections) }
  const wantFlat = [...numbers.values()]
  if (flat.length !== wantFlat.length) problems.push(`${id}: the outline lists ${flat.length} chapters and sections, the headings give ${wantFlat.length}`)
  flat.forEach((e, i) => {
    const w = wantFlat[i]
    if (w && (e.num !== w.num || clean(e.title) !== clean(w.title.replace(/\\(?=[^\w\s])/g, '')))) problems.push(`${id}/${e.page}: the outline shows "${e.num} ${e.title}", the headings give "${w.num} ${w.title}"`)
  })
  // Every index entry that has a number carries the one the heading depth gives.
  for (const e of built.entries) {
    if (!e.num) continue
    const ok = [...numbers.values()].some((w) => w.num === e.num && clean(w.title.replace(/\\(?=[^\w\s])/g, '')) === clean(e.title))
    if (!ok) problems.push(`${id}/${e.page}: the index entry "${e.title}" has number "${e.num}", which the headings do not give`)
  }
  void lines
  return problems
}

export async function main() {
  const problems = []
  const books = JSON.parse(fs.readFileSync('book/books.json', 'utf8'))
  const pagesJson = JSON.parse(fs.readFileSync('book/book-pages.json', 'utf8'))
  const outlineJson = JSON.parse(fs.readFileSync('book/book-outline.json', 'utf8'))
  const indexJson = JSON.parse(fs.readFileSync('book/chapter-index.json', 'utf8'))
  const word = JSON.parse(fs.readFileSync('../../qa/fixtures/book-outline-word.json', 'utf8'))
  let count = 0
  for (const b of books) {
    const md = fs.readFileSync(b.file, 'utf8')
    const first = Number(word[b.id]?.[0]?.num ?? 1)
    const built = { pages: pagesJson[b.id], outline: outlineJson[b.id], entries: indexJson.filter((e) => e.book === b.id) }
    const p = problemsOfBook(b.id, md, built, first)
    problems.push(...p)
    count += p.length
    // The Word outline: the same chapters and sections, with the same numbers and titles.
    const got = outlineJson[b.id] ?? []
    const wantCh = word[b.id] ?? []
    if (got.length !== wantCh.length) problems.push(`${b.id}: the site has ${got.length} chapters, the Word book has ${wantCh.length}`)
    wantCh.forEach((w, i) => {
      const g = got[i]
      if (!g || g.num !== w.num || clean(g.title) !== clean(w.title)) problems.push(`${b.id}: chapter ${i + 1} is "${g?.num} ${g?.title}", the Word book has "${w.num} ${w.title}"`)
      if (!g) return
      if (g.sections.length !== w.sections.length) problems.push(`${b.id}/${g.page}: chapter ${w.num} has ${g.sections.length} sections, the Word book has ${w.sections.length}`)
      w.sections.forEach((s, k) => {
        const x = g.sections[k]
        if (!x || x.num !== s.num || clean(x.title) !== clean(s.title)) problems.push(`${b.id}/${g.page}: section ${k + 1} of chapter ${w.num} is "${x?.num} ${x?.title}", the Word book has "${s.num} ${s.title}"`)
      })
    })
  }
  console.log(`the Book: ${count} differences between the numbers shown and the heading depth`)

  // T-CONTENT-029a: the author's table-of-contents Word files in the media store against the outline of the site.
  const toc = await checkToc((process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '').trim(), outlineJson)
  if (toc.status === 'checked') {
    problems.push(...toc.problems)
    console.log(`the table-of-contents files: ${toc.problems.length} differences from the outline of the site`)
  } else {
    console.log(`the table-of-contents files: not checked (${toc.reason})`)
  }
  problems.push(...(await tocFixtureProblems(outlineJson)))

  // T-CONTENT-028b: fixtures.
  const words = (n) => Array.from({ length: n }, (_, i) => `w${i}`).join(' ')
  const fixture = ['# PART 9', '', 'Intro.', '', '## Alpha', '', 'Alpha text.', '', '### A1', '', 'A1 text.', '', '## Beta', '', '### B1', '', words(30), '', '### B2', '', words(30), '', '## Gamma', '', 'Gamma text.', '', '#### Deep', '', 'Deep text.'].join('\n')
  const b = { id: 'fx', title: 'Fixture', altitude: 'Part 9' }
  const built = buildBook(b, fixture, { threshold: 40 })
  const slugs = built.pages.map((p) => p.slug)
  const nums = built.pages.map((p) => p.num).join(',')
  // Every section is a page of its own, at <chapter>/<section> (R-CONTENT-031, T-CONTENT-031a).
  if (slugs.join(',') !== 'part-9,alpha,alpha/a1,beta,beta/b1,beta/b2,gamma,gamma/deep') problems.push(`fixture: the pages are ${slugs.join(', ')}, wanted one page for each chapter and each section under its chapter`)
  if (nums !== ',1,1.1,2,2.1,2.2,3,3.1') problems.push(`fixture: the pages are numbered "${nums}", wanted ",1,1.1,2,2.1,2.2,3,3.1": a page cut for length must not change a number`)
  const ch = built.outline.map((c) => `${c.num}[${c.sections.map((s) => s.num).join(' ')}]`).join(' ')
  if (ch !== '1[1.1] 2[2.1 2.2] 3[3.1]') problems.push(`fixture: the outline is "${ch}", wanted "1[1.1] 2[2.1 2.2] 3[3.1]": a heading two levels below its chapter is its next section`)
  const good = problemsOfBook('fx', fixture, built)
  if (good.length) problems.push(`fixture: a good Part reports problems: ${good.join('; ')}`)
  // A page count in place of the heading: the second page of chapter 2 numbered as a chapter 3 fails and is named.
  const bad = { ...built, pages: built.pages.map((p) => (p.slug === 'beta/b2' ? { ...p, num: '3' } : p)) }
  const caught = problemsOfBook('fx', fixture, bad)
  if (!caught.some((m) => m.startsWith('fx/beta/b2:') && m.includes('"3"'))) problems.push(`fixture: a second page of chapter 2 numbered 3 was not reported by page (got ${JSON.stringify(caught)})`)
  // A wrong number in the outline fails too.
  const badOutline = { ...built, outline: built.outline.map((c) => (c.num === '3' ? { ...c, num: '4' } : c)) }
  if (!problemsOfBook('fx', fixture, badOutline).length) problems.push('fixture: a wrong chapter number in the outline was not reported')

  // T-CONTENT-031h: two sections of one chapter with one title: the second takes -2; the same title under two chapters takes no suffix.
  const clash = buildBook(b, ['# PART 9', '', '## One', '', '### Overview', '', 'x', '', '### Overview', '', 'y', '', '## Two', '', '### Overview', '', 'z'].join('\n'), {})
  const clashSlugs = clash.pages.map((p) => p.slug).join(',')
  if (clashSlugs !== 'part-9,one,one/overview,one/overview-2,two,two/overview') problems.push(`fixture: a repeated section title gave ${clashSlugs}, wanted part-9,one,one/overview,one/overview-2,two,two/overview`)
  const repeated = Object.entries(pagesJson).flatMap(([id, pages]) => pages.filter((p) => p.slug.includes('/') && p.slug.split('/').pop() !== slugOf(p.title)).map((p) => `${id}/${p.slug}`))
  if (repeated.length) problems.push(`two sections of one chapter share a title, and the second takes a counter (R-CONTENT-031): ${repeated.join(', ')}`)

  if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
  console.log('book numbers check passes')
}

/** T-CONTENT-029b, T-CONTENT-029c, T-CONTENT-029d: the reader and the comparison on files made here. */
export async function tocFixtureProblems(outlineJson) {
  const problems = []
  const H = (level, title) => ({ level, title })
  const site = [
    { num: '1', title: 'Alpha', sections: [{ num: '1.1', title: 'A1' }] },
    { num: '2', title: 'Beta', sections: [] },
  ]
  const file = [H(1, 'PART 9'), H(2, 'Alpha'), H(3, 'A1'), H(4, 'Deeper'), H(2, 'Beta')]
  const fromFile = (heads) => outlineOfHeadings(headingsOfDocx(makeDocx(heads)))
  // The same headings compare equal; a soft hyphen and a doubled "Part n Chapter k" in front do not count.
  if (compareToc('fx', fromFile([H(1, 'PART 9'), H(2, 'Part 9 Chapter 1 Part 9 Chapter 1 Al­pha'), H(3, 'A1'), H(2, 'Beta')]), site).length) problems.push('table of contents: the doubled "Part n Chapter k" words or a soft hyphen made equal titles differ')
  if (stripPartChapter('Part 3 Chapter 6 Part 3 Chapter 6 Cluster') !== 'Cluster') problems.push('table of contents: the doubled "Part n Chapter k" words were not removed')
  if (compareToc('fx', fromFile(file), site).length) problems.push('table of contents: a file that equals the site reports differences')
  // A heading right under a chapter, two levels down, is its section 1.1 (Executive Summary).
  const es = fromFile([H(2, 'Introduction'), H(4, 'Do you need this?'), H(2, 'Next')])
  if (es[0].sections[0]?.num !== '1.1' || es[0].sections[0]?.title !== 'Do you need this?') problems.push('table of contents: a heading two levels below a chapter is not its section 1.1')
  // Planted differences fail and name the book and the heading (T-CONTENT-029b).
  const planted = compareToc('fx', fromFile([H(1, 'PART 9'), H(2, 'Alpha changed'), H(3, 'A1'), H(2, 'Beta')]), site)
  if (!planted.some((m) => m.startsWith('fx:') && m.includes('Alpha changed'))) problems.push(`table of contents: a changed chapter title was not reported with its book and title (got ${JSON.stringify(planted)})`)
  const plantedSection = compareToc('fx', fromFile([H(2, 'Alpha'), H(3, 'A1'), H(3, 'A2'), H(2, 'Beta')]), site)
  if (!plantedSection.length) problems.push('table of contents: an added section was not reported')
  // The site may leave out chapters before its first one (Part 4); not the other books.
  if (compareToc('fx', fromFile([H(2, 'One'), H(2, 'Alpha'), H(3, 'A1'), H(2, 'Beta')]), [{ num: '2', title: 'Alpha', sections: [{ num: '2.1', title: 'A1' }] }, { num: '3', title: 'Beta', sections: [] }]).length) problems.push('table of contents: the chapters before the first on the site were compared')
  // T-CONTENT-029d: five fixture files, one planted difference; unreachable files give "not checked", never a pass.
  const outline = {}
  const docs = {}
  const names = Object.fromEntries(Object.entries(TOC_FILES).map(([id, n]) => [encodeURIComponent(n), id]))
  for (const id of Object.keys(TOC_FILES)) {
    outline[id] = site
    docs[id] = makeDocx(file)
  }
  const get = (docsOf) => async (url) => {
    const id = names[url.split('/downloads/toc/')[1]]
    if (!id || !docsOf[id]) throw new Error('HTTP 404')
    return docsOf[id]
  }
  const ok = await checkToc('https://media.example', outline, get(docs))
  if (ok.status !== 'checked' || ok.problems.length) problems.push(`table of contents: five equal fixture files gave ${ok.status} with ${JSON.stringify(ok.problems)}`)
  const bad = await checkToc('https://media.example', outline, get({ ...docs, 'part-3': makeDocx([H(2, 'Alpha'), H(3, 'A1'), H(2, 'Gamma')]) }))
  if (bad.status !== 'checked' || !bad.problems.some((m) => m.startsWith('part-3:') && m.includes('Gamma'))) problems.push(`table of contents: a planted difference in the file of Part 3 was not reported (got ${JSON.stringify(bad)})`)
  const missing = await checkToc('https://media.example', outline, get({ ...docs, 'part-2': undefined }))
  if (missing.status !== 'not checked' || missing.problems.length) problems.push(`table of contents: an unreachable file gave ${missing.status}, wanted "not checked"`)
  const noBase = await checkToc('', outline, get(docs))
  if (noBase.status !== 'not checked') problems.push('table of contents: no media base gave a pass, wanted "not checked"')
  void outlineJson
  return problems
}

if (process.argv[1] && import.meta.url === new URL(process.argv[1], 'file:').href) await main()
