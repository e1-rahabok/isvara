// Planted breaks for the fidelity checks of the edition-flow proof (T-CONTENT-016c to 016f): each check must fail on its own,
// before check-links could. Each break is made in a scratch copy of build/website/book; the repository is not changed.
//   node scripts/test-edition-flow-fidelity.mjs        (from build/website/, no Python or pandoc needed)
import assert from 'node:assert/strict'
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fidelity } from './prove-edition-flow.mjs'

const root = mkdtempSync(join(tmpdir(), 'fidelity-'))
const fresh = (name) => { const s = join(root, name); cpSync('book', join(s, 'build/website/book'), { recursive: true }); return s }
const fails = (s, re, what) => assert.throws(() => fidelity(s, process.cwd()), (e) => re.test(e.message), `${what}: the proof did not fail as planted`)
try {
  // The unchanged Book passes.
  fidelity(fresh('same'), process.cwd())

  // 016c: a page of the page list is dropped, with no other change (no link is checked here).
  const a = fresh('page'), pf = join(a, 'build/website/book/book-pages.json'), pages = JSON.parse(readFileSync(pf, 'utf8'))
  pages['part-3'] = pages['part-3'].filter((p) => p.slug !== 'esxtop')
  writeFileSync(pf, JSON.stringify(pages))
  fails(a, /pages differ.*missing part-3\/esxtop/s, '016c')

  // 016f: the figures of the chapter Provider Objects are stripped, the page list is left as it is.
  const b = fresh('words'), mf = join(b, 'build/website/book/books/part-3.md'), md = readFileSync(mf, 'utf8')
  const i = md.search(/^## Provider Objects\s*$/m), j = md.search(/^## MS Windows\s*$/m)
  writeFileSync(mf, md.slice(0, i) + md.slice(i, j).replace(/<img\b[^>]*>/g, '') + md.slice(j))
  fails(b, /Provider Objects.*raw count: Book \d+, copy \d+/s, '016f')

  // 016e: a level-7 heading of Part 3 becomes plain text.
  const c = fresh('level'), lf = join(c, 'build/website/book/books/part-3.md')
  writeFileSync(lf, readFileSync(lf, 'utf8').replace(/^####### /m, ''))
  fails(c, /part-3: the Book has 22 heading\(s\) at level 7, the copy 21/, '016e')
  console.log('test-edition-flow-fidelity: the unchanged Book passes; a dropped page, stripped figures and a lost level-7 heading each fail on their own')
} finally { rmSync(root, { recursive: true, force: true }) }
