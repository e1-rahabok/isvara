// T-WS-039a (R-WS-039), the tagline rule: a short line of a page that counts two things in two groups, such as
// "Six parts, one body of knowledge" or "The Book, one guide, three ways in", is a slogan, not a statement of a fact.
// The line fails the build with its page and its text.
//   node tests/check-page-taglines.mjs                                  the fixtures only
//   BASE_URL=http://localhost:3000 node tests/check-page-taglines.mjs   the fixtures, then every route of /sitemap.xml
// What the check reads: the visible text of each route, one line for each heading, paragraph, list item, link, button and cell.
// What it skips: the routes of the Book's own text (/read/ and the courses under /learn/), whose words are the author's
// (CONSTRAINT-11); script, style and drawing elements; a line of ten words or more, and a line with two sentences, which is prose.
// The check holds no list of allowed lines. The rest of R-WS-039 is built by the page-writing check of M4.
const COUNT = '(?:one|two|three|four|five|six|seven|eight|nine|ten)'
const TAGLINE = new RegExp(`\\b${COUNT} [a-z-]+(?: [a-z-]+){0,2}, ${COUNT} [a-z-]+`, 'i')
const BOOK_ROUTE = /^\/(read|learn)\/./

const BLOCK = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'div', 'section', 'button', 'a', 'span', 'label', 'td', 'th', 'summary', 'title', 'main', 'nav', 'header', 'footer'])
const SKIP = ['script', 'style', 'svg']
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&#39;': "'", '&rsquo;': "'", '&apos;': "'" }

/** Lines of visible text: one for each element that holds text. The page is read by scanning, never by pattern-cleaning. */
export function linesOf(html) {
  const lines = []
  let line = ''
  const flush = () => { const t = line.replace(/\s+/g, ' ').trim(); if (t) lines.push(t); line = '' }
  let i = 0
  while (i < html.length) {
    if (html[i] !== '<') { line += html[i++]; continue }
    const end = html.indexOf('>', i)
    if (end < 0) break
    const tag = html.slice(i + 1, end).replace(/^\//, '').split(/[\s/]/)[0].toLowerCase()
    const closing = html[i + 1] === '/'
    i = end + 1
    if (!closing && SKIP.includes(tag)) {
      const close = html.toLowerCase().indexOf(`</${tag}`, i)
      const after = close < 0 ? -1 : html.indexOf('>', close)
      i = after < 0 ? html.length : after + 1
      continue
    }
    if (BLOCK.has(tag)) flush()
  }
  flush()
  return lines.map((l) => l.replace(/&(?:amp|lt|gt|quot|apos|rsquo|#x27|#39);/g, (e) => ENTITIES[e]))
}

/** Problems of one page: { path, html }. */
export function checkPage({ path, html }) {
  if (BOOK_ROUTE.test(path)) return []
  const problems = []
  for (const line of linesOf(html)) {
    const words = line.split(' ').length
    if (words >= 10 || /[.!?] \S/.test(line)) continue
    if (TAGLINE.test(line)) problems.push(`${path}: "${line}" counts two groups of things in a few words (rule: tagline, R-WS-039); state the fact in a full sentence`)
  }
  return problems
}

function fixtures() {
  const page = (path, text) => ({ path, html: `<main><h2>${text}</h2></main>` })
  const fails = []
  const want = (name, got, text) => { if (text === null ? got.length : !got.some((p) => p.includes(text))) fails.push(`fixture "${name}": ${JSON.stringify(got)}`) }
  want('a heading that counts parts and knowledge', checkPage(page('/fx', 'Six parts, one body of knowledge')), 'tagline')
  want('a heading that counts guides and ways in', checkPage(page('/fx', 'The Book, one guide, three ways in')), 'tagline')
  want('a tile that counts incidents and nights', checkPage(page('/fx', 'Three incidents, one night.')), 'tagline')
  want('the plain heading passes', checkPage(page('/fx', 'The Book')), null)
  want('a plain sentence passes', checkPage(page('/fx', 'The Executive Summary and four Parts. Read them in order, or start from an object.')), null)
  want('a long sentence with a count passes', checkPage(page('/fx', 'When a fact appears in more than one place, one copy is the master and the others are generated.')), null)
  want('digits are not counted words', checkPage(page('/fx', '4 clusters, 21 hosts, 746 VMs')), null)
  want('a course of the Book is skipped', checkPage(page('/learn/cpu', 'One for speed, one for space')), null)
  return fails
}

const fails = fixtures()
if (fails.length) { console.error(fails.join('\n')); process.exit(1) }
const base = process.env.BASE_URL
if (!base) { console.log('check:page-taglines: fixtures pass; no BASE_URL, the built pages are not checked'); process.exit(0) }
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text()
// The routes of the site map, and every route that a page of them links to: a page the site map leaves out is read too.
const seen = new Set([...sitemap.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/'))
seen.add('/')
const queue = [...seen]
const problems = []
let read = 0
while (queue.length && read < 400) {
  const path = queue.shift()
  const res = await fetch(`${base}${path}`)
  if (!res.ok) continue // a route that does not answer is the business of the site-map check
  const html = await res.text()
  read++
  problems.push(...checkPage({ path, html }))
  for (const m of html.matchAll(/href="(\/[a-z0-9][a-z0-9\/-]*)"/g)) {
    const next = m[1].replace(/\/$/, '') || '/'
    if (seen.has(next) || /^\/(api|_next|admin|read|llms)/.test(next)) continue
    seen.add(next)
    queue.push(next)
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log(`check:page-taglines: ${read} routes read, no tagline`)
