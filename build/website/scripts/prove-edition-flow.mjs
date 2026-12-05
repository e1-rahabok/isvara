// End-to-end proof of the new-edition flow (R-CONTENT-016): a changed Word book reaches the Book of this repository
// through Agent E2's conversion and export, with no hand work. Run by hand, not in CI (it needs Python, pandoc and a clone of agent-e2):
//
//   node scripts/prove-edition-flow.mjs [--agent-e2 ../../agent-e2] [--schema ../../private-cloud-workspace/contract-checks/knowledge_export_schema.json]
//                                       [--before DIR --after DIR]
//
// Default: both stores of five Word files are built here from the Book's text with pandoc, and the second one differs from the
// first by one sentence of the CPU chapter. With --before and --after, DIR is a folder that holds the five Word files as the media
// store does (E1's own files: the edition before and the edition after).
// Everything runs in a scratch copy: neither this repository nor agent-e2 is changed.
//
// The steps are the weekly ones of agent-e2's refresh-books.yml and of .github/workflows/refresh-content.yml:
//   book_refresh.py -> book_conversion.py -> take-export.mjs -> reindex -> update-page-dates -> check:export -> check-links -> refresh-report.
// Exit 0 when: an unchanged store reports no change and writes no file; the changed store changes only the pages of the changed
// chapter; the checks pass; the report names exactly those pages; nothing else of the Book moved.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const DOCX = {
  'exec-summary': 'Executive Summary.docx',
  'part-1': 'PART 1 - Concepts.docx',
  'part-2': 'PART 2 - Consumption.docx',
  'part-3': 'PART 3 - Counters.docx',
  'part-4': 'PART 4 - Miscellaneous.docx',
}
const arg = (name, dflt) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : dflt }
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'], maxBuffer: 1 << 28, ...opts })
const git = (cwd, ...a) => run('git', ['-C', cwd, ...a])

/** A Word store built from the Book's own text, optionally with one replaced sentence in one Part. */
export function buildStore(dir, bookDir, edit) {
  mkdirSync(join(dir, 'downloads'), { recursive: true })
  writeFileSync(join(dir, 'pixel.png'), Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'))
  writeFileSync(join(dir, 'heading7.lua'), `function Para(el)
  local first = el.content[1]
  if first and first.t == 'Str' and first.text == '#######' and el.content[2] and el.content[2].t == 'Space' then
    local rest = {}
    for i = 3, #el.content do rest[#rest + 1] = el.content[i] end
    return pandoc.Header(7, rest)
  end
end
`)
  for (const [id, name] of Object.entries(DOCX)) {
    let md = readFileSync(join(bookDir, `${id}.md`), 'utf8')
    if (id === 'part-4' && !/^## Super Metrics/m.test(md)) {
      // The converter cuts two chapters of Part 4 between these two headings and stops when they are missing (R-CONTENT-002).
      md = md.replace(/^## SDDC vs IaaS/m, '## Super Metrics\n\nA chapter the site leaves out.\n\n## Automation\n\nA chapter the site leaves out.\n\n## SDDC vs IaaS')
    }
    if (edit && edit.book === id) {
      assert.ok(md.includes(edit.from), `${id}: the sentence to change is not in the Book`)
      md = md.replace(edit.from, edit.to)
    }
    // Each figure keeps its place in the Word text as a small real PNG, with its size and its alt text, so that the chapter keeps
    // the words that the index counts and does not fall under THRESHOLD (R-CONTENT-016). The image files themselves live in the media store.
    md = md.replace(/(<img\b[^>]*?\bsrc=")[^"]*(")/gi, '$1pixel.png$2').replace(/style="width:([\d.]+in);height:([\d.]+in)"/g, 'width="$1" height="$2"')
    const src = join(dir, `${id}.md`)
    writeFileSync(src, md)
    // The Book holds its tables as HTML: go through HTML so that Word gets real tables, as the author's files have.
    run('pandoc', ['-f', 'gfm+raw_html', '-t', 'html', '-o', `${src}.html`, src], { stdio: ['ignore', 'ignore', 'ignore'] })
    // A level-7 heading of the Book (seven hashes) is a Word "Heading 7": HTML stops at level 6, so a filter makes the heading.
    run('pandoc', ['-f', 'html', '--resource-path', dir, '--lua-filter', join(dir, 'heading7.lua'), '-o', join(dir, 'downloads', name), `${src}.html`], { stdio: ['ignore', 'ignore', 'ignore'] })
    rmSync(src); rmSync(`${src}.html`)
  }
  rmSync(join(dir, 'pixel.png')); rmSync(join(dir, 'heading7.lua'))
}

// What the copy keeps of the Book it was built from (R-CONTENT-016: T-CONTENT-016c to 016f). `s` is the scratch copy of this
// repository after the first refresh; its website/book holds the Book taken back from the generated Word files.
export function fidelity(s, site = join(s, 'build/website')) {
  const copy = join(s, 'build/website/book'), own = resolve('book')
  const json = (d, f) => JSON.parse(readFileSync(join(d, f), 'utf8'))
  // T-CONTENT-016c: the page list is the same, page by page.
  const list = (d) => Object.entries(json(d, 'book-pages.json')).flatMap(([b, ps]) => ps.map((p) => `${b}/${p.slug} (level ${p.level}, ${p.title})`))
  const a = list(own), b = list(copy)
  const missing = a.filter((x) => !b.includes(x)), extra = b.filter((x) => !a.includes(x))
  assert.deepEqual([missing, extra], [[], []], `the copy's pages differ from the Book's: missing ${missing.join(', ') || 'none'}; extra ${extra.join(', ') || 'none'}`)
  // T-CONTENT-016d: check:book-map prints no warning on the copy.
  let out = '', code = 0
  try { out = run('npm', ['run', '--silent', 'check:book-map'], { cwd: site, stdio: ['ignore', 'pipe', 'pipe'] }) } catch (e) { code = e.status ?? 1; out = `${e.stdout ?? ''}${e.stderr ?? ''}` }
  const count = (out.match(/^\s+- /gm) ?? []).length
  assert.ok(code === 0 && count === 0, `check:book-map printed ${count} warning(s) on the copy (exit ${code}):\n${out.split('\n').slice(0, 12).join('\n')}`)
  // T-CONTENT-016e: the headings of each Part, counted at each level from 1 to 7.
  const levels = (f) => { const n = Array(8).fill(0); let fence = false; for (const l of readFileSync(f, 'utf8').split('\n')) { if (/^```/.test(l)) fence = !fence; const m = !fence && /^(#{1,7})\s+\S/.exec(l); if (m) n[m[1].length]++ } return n }
  for (const id of Object.keys(DOCX)) {
    const x = levels(join(own, 'books', `${id}.md`)), y = levels(join(copy, 'books', `${id}.md`))
    for (let L = 1; L <= 7; L++) assert.equal(y[L], x[L], `${id}: the Book has ${x[L]} heading(s) at level ${L}, the copy ${y[L]}`)
  }
  // T-CONTENT-016f: the words of Part 3's chapter Provider Objects, counted as gen-chapter-index.mjs counts (\S+ runs), in two counts.
  const THRESHOLD = Number(/const THRESHOLD = (\d+)/.exec(readFileSync('scripts/lib/book-pages.mjs', 'utf8'))?.[1])
  assert.ok(THRESHOLD > 0, 'THRESHOLD not found in scripts/lib/book-pages.mjs')
  const chapter = (f, bare) => { const t = readFileSync(f, 'utf8'); const i = t.search(/^## Provider Objects\s*$/m), j = t.search(/^## MS Windows\s*$/m); let c = t.slice(i, j); if (bare) c = c.replace(/<(tr|td|th)\b[^>]*>/gi, '<$1>'); return (c.match(/\S+/g) ?? []).length }
  const f1 = join(own, 'books/part-3.md'), f2 = join(copy, 'books/part-3.md')
  const [r1, r2, e1, e2] = [chapter(f1), chapter(f2), chapter(f1, true), chapter(f2, true)]
  const both = `raw count: Book ${r1}, copy ${r2}; without the attributes of tr, td and th: Book ${e1}, copy ${e2}`
  assert.equal(e2, e1, `Provider Objects holds other words in the copy (${both})`)
  if (r1 >= THRESHOLD) assert.ok(r2 >= THRESHOLD, `Provider Objects is under ${THRESHOLD} words in the copy and would not split into pages (${both})`)
  const w1 = e1
  console.log(`edition-flow: the copy keeps the Book: ${a.length} pages, 0 book-map warnings, headings per level, ${w1} words in Provider Objects`)
}

function main() {
  const agent = resolve(arg('--agent-e2', '../../../agent-e2'))
  const schema = resolve(arg('--schema', '../../../private-cloud-workspace/contract-checks/knowledge_export_schema.json'))
  const root = mkdtempSync(join(tmpdir(), 'edition-flow-'))
  const site = process.cwd() // website/
  const repo = resolve(site, '..', '..')
  const log = (m) => console.log(`edition-flow: ${m}`)
  try {
    let before = arg('--before'), after = arg('--after')
    const generated = !before
    let expected
    if (!before) {
      // The sentence changed: the first sentence of the first paragraph of the CPU chapter.
      const cpu = readFileSync('book/books/part-3.md', 'utf8').split(/^## CPU\s*$/m)[1]
      const para = cpu.split('\n').find((l) => /^[A-Z][^|<#*]{60,}\.$/.test(l.trim()))
      assert.ok(para, 'no plain paragraph found in the CPU chapter')
      const from = para.trim()
      before = join(root, 'store-before'); after = join(root, 'store-after')
      buildStore(before, 'book/books')
      buildStore(after, 'book/books', { book: 'part-3', from, to: `${from} An edition of the Book changed this sentence.` })
      expected = ['part-3/cpu']
      log(`stores built from the Book's text; one sentence of the CPU chapter differs`)
    }
    const store = (dir) => pathToFileURL(resolve(dir)).href

    // Scratch copies, committed: the refresh compares with the commit before it.
    const a = join(root, 'agent-e2'), s = join(root, 'isvara')
    run('git', ['clone', '-q', '--local', agent, a])
    cpSync(repo, s, { recursive: true, filter: (p) => !/(^|\/)(node_modules|\.next)(\/|$)/.test(p.slice(repo.length)) })
    symlinkSync(join(site, 'node_modules'), join(s, 'build/website/node_modules'))
    for (const d of [a, s]) { git(d, 'config', 'user.email', 'flow@example.invalid'); git(d, 'config', 'user.name', 'edition flow') }
    git(s, 'add', '-A'); git(s, 'commit', '-q', '--allow-empty', '-m', 'scratch: working tree')

    const week = (storeDir, force = false) => {
      // agent-e2's weekly refresh-books.yml
      const out = run('python3', ['project/tools/book_refresh.py', '--base', store(storeDir)], { cwd: a })
      const changed = /changed=true/.test(out)
      if (changed || force) {
        run('python3', ['project/tools/book_conversion.py', '--figures', join(root, 'figures')], { cwd: a, env: { ...process.env, SCRATCH: join(root, 'scratch') } })
        git(a, 'add', 'human-knowledge/books'); git(a, 'commit', '-q', '--allow-empty', '-m', 'Convert the changed Word books')
      }
      return changed
    }
    const refresh = () => {
      // .github/workflows/refresh-content.yml, in this order
      const w = join(s, 'build/website')
      const step = (...c) => run(c[0], c.slice(1), { cwd: w })
      step('node', 'scripts/take-export.mjs', '--from', a, '--schema', schema)
      step('npm', 'run', '--silent', 'diagrams:notes')
      step('npm', 'run', '--silent', 'reindex')
      step('node', 'scripts/update-page-dates.mjs')
      step('npm', 'run', '--silent', 'check:export')
      let links = ''
      try { links = step('npm', 'run', '--silent', 'check-links') } catch (e) { links = `${e.stdout ?? ''}`; if (strict) throw e }
      let report = '', status = 0
      try { report = step('node', 'scripts/refresh-report.mjs', '--before-ref', 'HEAD') } catch (e) { report = e.stdout ?? ''; status = e.status }
      return { report, status, links }
    }
    // The Book taken back from Word files keeps every page and heading, so every check is strict, with real files and with the generated ones.
    const strict = true
    const diff = () => git(s, 'status', '--porcelain', '--', 'build/website/book').split('\n').filter(Boolean).map((l) => l.slice(3))

    // 1. The edition before: converted, exported, taken, committed as the state of main.
    // The edition before is converted whether or not agent-e2 already holds its fingerprints (E1's real files usually match them).
    const first = week(before, true)
    if (generated) assert.equal(first, true, 'the first fetch reads every book as new')
    const baseline = refresh(); git(s, 'add', '-A'); git(s, 'commit', '-q', '--allow-empty', '-m', 'main: the edition before')
    log('edition before taken')
    if (generated) fidelity(s)

    // 2. The same store again: nothing changes, and no file is written (no pull request opens).
    assert.equal(week(before), false, 'an unchanged store is reported unchanged')
    const same = refresh()
    assert.deepEqual(diff(), [], `an unchanged store wrote files: ${diff().join(', ')}`)
    assert.equal(same.status, baseline.status)
    log('unchanged store: no change, no file written')

    // 3. The edition after.
    assert.equal(week(after), true, 'the changed Word file is detected')
    const changed = refresh()
    const files = diff()
    log(`files changed in build/website/book:\n    ${files.join('\n    ')}`)
    assert.equal(changed.links, baseline.links, 'the changed edition breaks a link the edition before did not')
    assert.equal(changed.status, 0, `the report failed:\n${changed.report}`)
    const listed = (changed.report.match(/Pages that changed: ?\n((?:\s+- .+\n?)+)/)?.[1] ?? '').split('\n').map((l) => l.replace(/^\s+- /, '')).filter(Boolean)
    log(`the report lists: ${listed.join(', ') || '(none)'}`)
    assert.ok(listed.length > 0, `the report lists no changed page:\n${changed.report}`)
    if (expected) assert.deepEqual(listed, expected, 'only the pages of the changed chapter are listed')
    const books = files.filter((f) => f.startsWith('build/website/book/books/'))
    assert.ok(books.length > 0 && books.every((f) => f.endsWith('part-3.md')) || !expected, `only the changed book's file is rewritten: ${books.join(', ')}`)
    assert.ok(!files.some((f) => /book-moves\.json$/.test(f)), 'a changed sentence moves no address')
    console.log(`\nedition-flow: PASS. A changed Word book reached the Book through the export; the report listed ${listed.join(', ')}.`)
  } finally { if (process.env.KEEP) console.log('kept', root); else rmSync(root, { recursive: true, force: true }) }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main()
