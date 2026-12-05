// T-CONTENT-020a (R-CONTENT-020): every built page of the Book meets the search-engine bounds.
//   node ../../qa/check-seo.mjs        the fixtures, then the pages of the last `npm run build` (.next/server/app/read/**)
// A page needs a title of at least 15 characters, a description of 25 to 160, its own canonical address, structured data,
// a line in the sitemap and a line in llms.txt. A canonical that two pages share fails.
import { existsSync, readFileSync } from 'node:fs'

const SITE = 'https://isvara.io'

/** Problems of the pages. A page is { path, html }; `sitemap` and `llms` are the texts of those two files. */
export function checkPages(pages, sitemap, llms) {
  const problems = []
  const canon = new Map()
  for (const { path, html } of pages) {
    const url = `${SITE}${path}`
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? ''
    const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? ''
    const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1] ?? ''
    if (title.length < 15) problems.push(`${path}: title "${title}" is under 15 characters`)
    if (desc.length < 25 || desc.length > 160) problems.push(`${path}: description is ${desc.length} characters, not 25 to 160`)
    if (canonical !== url) problems.push(`${path}: canonical is "${canonical}", not its own address`)
    if (!/<script type="application\/ld\+json"/.test(html)) problems.push(`${path}: no structured data`)
    if (!sitemap.includes(`<loc>${url}</loc>`)) problems.push(`${path}: not in the sitemap`)
    if (!llms.includes(`(${url})`)) problems.push(`${path}: not in llms.txt`)
    canon.set(canonical, [...(canon.get(canonical) ?? []), path])
  }
  for (const [c, list] of canon) if (c && list.length > 1) problems.push(`canonical ${c} is shared by ${list.join(', ')}`)
  return problems
}

function fixtures() {
  const page = (path, over = {}) => ({ path, html: `<title>${over.title ?? 'A page of the Book · Isvara'}</title><meta name="description" content="${over.desc ?? 'A description that is long enough to count.'}"/><link rel="canonical" href="${over.canonical ?? SITE + path}"/><script type="application/ld+json">{}</script>` })
  const ok = [page('/fx/a/x'), page('/fx/a/y')]
  const sm = '<loc>https://isvara.io/fx/a/x</loc><loc>https://isvara.io/fx/a/y</loc>'
  const llms = '(https://isvara.io/fx/a/x) (https://isvara.io/fx/a/y)'
  const fails = []
  const want = (name, got, text) => { if (text === null ? got.length : !got.some((p) => p.includes(text))) fails.push(`fixture "${name}": ${JSON.stringify(got)}`) }
  want('good pages', checkPages(ok, sm, llms), null)
  want('a shared canonical', checkPages([ok[0], page('/fx/a/y', { canonical: SITE + '/fx/a/x' })], sm, llms), 'shared')
  want('a short title', checkPages([page('/fx/a/x', { title: 'Short' }), ok[1]], sm, llms), 'under 15')
  want('a long description', checkPages([page('/fx/a/x', { desc: 'x'.repeat(161) }), ok[1]], sm, llms), 'not 25 to 160')
  want('a page not in llms.txt', checkPages(ok, sm, '(https://isvara.io/fx/a/x)'), 'not in llms.txt')
  want('a page not in the sitemap', checkPages(ok, '<loc>https://isvara.io/fx/a/x</loc>', llms), 'not in the sitemap')
  return fails
}

const fails = fixtures()
if (fails.length) { console.error(fails.join('\n')); process.exit(1) }
const app = '.next/server/app'
if (!existsSync(`${app}/read`)) { console.log('check:seo: fixtures pass; no build found, the built pages are not checked (run npm run build first)'); process.exit(0) }
const books = JSON.parse(readFileSync('book/books.json', 'utf8'))
const pagesOf = JSON.parse(readFileSync('book/book-pages.json', 'utf8'))
const notes = JSON.parse(readFileSync('book/book-notes.json', 'utf8')).filter((n) => n.kind === 'note')
const pages = [...notes.map((n) => ({ path: `/read/notes/${n.id}`, html: readFileSync(`${app}/read/notes/${n.id}.html`, 'utf8') })), ...books.flatMap((b) => (pagesOf[b.id] ?? []).map((p) => ({ path: `/read/${b.id}/${p.slug}`, html: readFileSync(`${app}/read/${b.id}/${p.slug}.html`, 'utf8') })))]
const sitemap = readFileSync(`${app}/sitemap.xml.body`, 'utf8')
const llms = readFileSync(`${app}/llms.txt.body`, 'utf8')
const problems = checkPages(pages, sitemap, llms)
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log(`check:seo: ${pages.length} pages of the Book and its notes meet the bounds`)
