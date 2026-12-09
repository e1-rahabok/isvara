// T-CONTENT-003b (R-CONTENT-003): a page holds the words of its chapter, equal and in the same order,
// and adds none. The test renders a fixture chapter through pageMarkdown of
// site-logic/book-reading/chapterMarkdown.tsx and markdownHtml of site-logic/book-reading/markdownHtml.ts, with the options the page file uses, and compares the
// words of the rendered article with the fixture's words (qa/fixtures/page-text-chapter.words.txt,
// written by hand from the fixture). A fixture with one word inserted into the rendered text, or one
// word dropped from it, must fail and name the word. The frame (trail, links, actions) is written in
// code and calls no model; this test does not read it as Book text.
// T-DEPLOY-005k (R-DEPLOY-005) runs here too: the fingerprint of Part 1 in book/books-version.json is that of
// the Word file saved 2026-11-30 (revision 35), and a page of Part 1 holds a sentence that only revision 35 holds
// (and none of the sentence it replaced, which only revision 33 holds); the same two checks fail on revision 33's.
// Run: node ../../qa/test-page-text.mjs   (from build/website/)
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { req } from './lib/website-modules.mjs'

const require = req
const ts = require('typescript')

// Transpile the real module (as test-rvtools does for the health check), next to node_modules so its
// imports resolve; the folder is removed afterwards.
const out = path.resolve('.tmp-page-text')
rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
// The module's two alias imports, the address builder and the figure anchor, are copied beside it and imported by path.
const src = readFileSync('site-logic/book-reading/chapterMarkdown.tsx', 'utf8').replace("'@/site-logic/common/store-address.mjs'", "'./store-address.mjs'").replace("'@/site-logic/book-reading/searchIndex.mjs'", "'./searchIndex.mjs'")
writeFileSync(path.join(out, 'searchIndex.mjs'), readFileSync('site-logic/book-reading/searchIndex.mjs', 'utf8'))
writeFileSync(path.join(out, 'store-address.mjs'), readFileSync('site-logic/common/store-address.mjs', 'utf8'))
const transpile = (code) => ts.transpileModule(code, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
}).outputText
writeFileSync(path.join(out, 'chapterMarkdown.mjs'), transpile(src))
// The page's own renderer (R-PERF-001): the Book's Markdown drawn as one string of HTML.
writeFileSync(path.join(out, 'markdownHtml.mjs'), transpile(readFileSync('site-logic/book-reading/markdownHtml.ts', 'utf8').replace("'@/site-logic/common/store-address.mjs'", "'./store-address.mjs'").replace("'@/site-logic/book-reading/searchIndex.mjs'", "'./searchIndex.mjs'").replace("'@/site-logic/book-reading/tableColumns.mjs'", "'./tableColumns.mjs'")))
writeFileSync(path.join(out, 'tableColumns.mjs'), readFileSync('site-logic/book-reading/tableColumns.mjs', 'utf8'))
let failures = 0
try {
  const { pageMarkdown } = await import(pathToFileURL(path.join(out, 'chapterMarkdown.mjs')).href)
  const { markdownHtml } = await import(pathToFileURL(path.join(out, 'markdownHtml.mjs')).href)

  const FIXTURE = '../../qa/fixtures/page-text-chapter.md'
  const lineCount = readFileSync(FIXTURE, 'utf8').split('\n').length
  const markdown = pageMarkdown(FIXTURE, { startLine: 0, endLine: lineCount })
  const html = markdownHtml(markdown, { slugs: true })

  const decode = (s) => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
  const words = (s) => s.split(/\s+/).filter(Boolean)
  // remark-gfm adds the footnote marker's number, the footnote section's label and the back-link arrow:
  // its own frame, not Book text.
  const renderedWords = (h) =>
    words(decode(h.replace(/<sup><a[^>]*data-footnote-ref[^>]*>.*?<\/a><\/sup>/gs, ' ').replace(/<(h2|section)[^>]*(sr-only|footnotes)[^>]*>.*?<\/h2>/gs, ' ').replace(/<a[^>]*data-footnote-backref[^>]*>.*?<\/a>/gs, ' ').replace(/<[^>]+>/g, ' ')))
  const expected = words(readFileSync('../../qa/fixtures/page-text-chapter.words.txt', 'utf8'))

  /** null when equal and in order; else what differs, naming the word. */
  const diff = (want, got) => {
    for (let i = 0; i < Math.max(want.length, got.length); i++) {
      if (want[i] === got[i]) continue
      if (got[i + 1] === want[i] && got.length > want.length) return `inserted word "${got[i]}" at word ${i + 1}`
      if (want[i + 1] === got[i] && want.length > got.length) return `dropped word "${want[i]}" at word ${i + 1}`
      return `word ${i + 1} is "${got[i]}", the chapter has "${want[i]}"`
    }
    return null
  }
  const check = (name, got, shouldFail, mention) => {
    const d = diff(expected, got)
    const ok = shouldFail ? d !== null && d.includes(mention) : d === null
    console.log(`${ok ? '  ok  ' : '  FAIL'} ${name}${d ? ` (${d})` : ''}`)
    if (!ok) failures++
  }

  const got = renderedWords(html)
  check('the rendered fixture has the chapter\'s words, equal and in order', got, false)
  const at = got.indexOf('Compression')
  check('a word inserted into the rendered text fails and names it', [...got.slice(0, at), 'quietly', ...got.slice(at)], true, 'inserted word "quietly"')
  check('a word dropped from the rendered text fails and names it', [...got.slice(0, at), ...got.slice(at + 1)], true, 'dropped word "Compression"')
  check('a table cell dropped from the page fails', got.filter((w) => w !== 'Threshold'), true, '"Threshold"')

  // T-DEPLOY-005k. Revision 35 of Part 1 (the Word file in the store, saved 2026-11-30, sha-256 below) says
  // "Security and Compliance are typically managed by a different department."; revision 33, in the project
  // files folder, says "I put Security and Compliance together outside as it's typically managed by ...".
  const REV35_SHA = '5d16e8589ef1e5188d623b70bb7cc3b96b368e813d265699cf02101050fc5440'
  const REV35_ONLY = 'Security and Compliance are typically managed by a different department.'
  const REV33_ONLY = 'I put Security and Compliance together outside'
  const pagesOfPart1 = JSON.parse(readFileSync('book/book-pages.json', 'utf8'))['part-1']
  const part1Pages = pagesOfPart1.map((pg) => pageMarkdown('book/books/part-1.md', pg).replace(/\s+/g, ' '))
  const revision = (name, sha, pages, shouldFail) => {
    const problems = []
    if (sha !== REV35_SHA) problems.push(`the fingerprint of Part 1 is ${String(sha).slice(0, 12)}, not ${REV35_SHA.slice(0, 12)}`)
    if (!pages.some((t) => t.includes(REV35_ONLY))) problems.push('no page of Part 1 holds the sentence only revision 35 holds')
    if (pages.some((t) => t.includes(REV33_ONLY))) problems.push('a page of Part 1 holds the sentence only revision 33 holds')
    const ok = shouldFail ? problems.length === 2 || problems.length === 3 : problems.length === 0
    console.log(`${ok ? '  ok  ' : '  FAIL'} ${name}${problems.length ? ` (${problems.join('; ')})` : ''}`)
    if (!ok) failures++
  }
  revision('Part 1 is revision 35: its fingerprint and its pages', JSON.parse(readFileSync('book/books-version.json', 'utf8'))['part-1'], part1Pages, false)
  revision('Part 1 as revision 33 would be fails the check', '95abd380180375002969f7291e7da76105b81b1540b3de0c4ba9378a943f99fc',
    part1Pages.map((t) => t.replace(REV35_ONLY, "I put Security and Compliance together outside as it's typically managed by a different department.")), true)
} finally {
  rmSync(out, { recursive: true, force: true })
}
console.log(failures ? `${failures} check(s) failed` : 'all checks passed')
process.exit(failures ? 1 : 0)
