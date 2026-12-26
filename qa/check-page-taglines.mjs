// T-WS-039a (R-WS-039): the lines of a built page that read as generated or as a slogan fail the build, with the page, the line and the rule.
//   node ../../qa/check-page-taglines.mjs                                  the fixtures only
//   BASE_URL=http://localhost:3000 WORKSPACE_DIR=<clone of private-cloud-workspace> node ../../qa/check-page-taglines.mjs
//                                                                       the fixtures, then every route of /sitemap.xml and every route a page links to
// Rules read here:
//   1. the tagline rule: a line of nine words or fewer that sets one counted or quantified group beside another
//      ("Six parts, one body of knowledge", "Many questions, one answer", "One book. Three paths."), two verbs joined by "&"
//      ("Measure & operate") and a chain of words joined by an arrow ("Create → Build → Challenge");
//   2. the phrase lists `flagged_phrases` and `page_phrases` of the workspace's writing/flagged-phrases.yaml, read from WORKSPACE_DIR.
// What the check reads: the visible text of each route, one line for each heading, paragraph, list item, link, button and cell.
// What it skips: the routes of the Book's own text (/read/, the courses under /learn/ and the figures under /infographics/), whose words are the author's
// (CONSTRAINT-11); script, style and drawing elements. The check holds no list of allowed lines or pages.
// The rest of R-WS-039 (internal IDs, "X, not Y", abbreviations) is built by the page-writing check of M4.
import { existsSync, readFileSync } from 'node:fs'
import nodePath from 'node:path'

const COUNT = '(?:one|two|three|four|five|six|seven|eight|nine|ten|many|several|few|every|each|all|no|single|another)'
const TAGLINE = new RegExp(`\\b${COUNT} [a-z-]+(?: [a-z-]+){0,2}[,;.] ${COUNT} [a-z-]+`, 'i')
const VERB_PAIR = /^[A-Z][a-z]+ & [a-z]+$/
const ARROW_CHAIN = /^[A-Z][a-z]+(?: (?:→|->) [A-Z][a-z]+){2,}$/
const BOOK_ROUTE = /^\/(read|learn|infographics)\/./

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

/**
 * The phrases of the workspace's list: [{ re, say, list }] from the sections `flagged_phrases` and `page_phrases`. A Python pattern that
 * JavaScript cannot compile (an inline flag group) is left out. The file is read line by line: a key in single quotes, a colon, a value.
 */
export function phrasesOf(yaml) {
  const out = []
  let list = null
  for (const line of yaml.split('\n')) {
    const section = line.match(/^([a-z_]+):/)
    if (section) { list = ['flagged_phrases', 'page_phrases'].includes(section[1]) ? section[1] : null; continue }
    const m = list && line.match(/^\s+'((?:[^']|'')*)':\s*'((?:[^']|'')*)'\s*$/)
    if (!m) continue
    const source = m[1].replace(/''/g, "'")
    try {
      const flags = source.startsWith('(?i)') ? 'i' : ''
      out.push({ re: new RegExp(flags ? source.slice(4) : source, flags), say: m[2].replace(/''/g, "'"), list })
    } catch { /* an inline flag group, which JavaScript has no form for */ }
  }
  return out
}

/** Problems of one page: { path, html }, against the phrases of the workspace's list. */
export function checkPage({ path, html }, phrases = []) {
  if (BOOK_ROUTE.test(path)) return []
  const problems = []
  for (const line of linesOf(html)) {
    const words = line.split(' ').length
    if (words < 10 && TAGLINE.test(line)) problems.push(`${path}: "${line}" sets a counted group beside another in a few words (rule: tagline, R-WS-039); state the fact in a full sentence`)
    else if (words < 7 && VERB_PAIR.test(line)) problems.push(`${path}: "${line}" joins two verbs with "&" (rule: tagline, R-WS-039); name the topic`)
    else if (words < 10 && ARROW_CHAIN.test(line)) problems.push(`${path}: "${line}" chains words with an arrow (rule: tagline, R-WS-039); write a sentence`)
    for (const p of phrases) if (p.re.test(line)) problems.push(`${path}: "${line}" holds a phrase of the list ${p.list} (${p.re.source}); write: ${p.say}`)
  }
  return problems
}

function fixtures() {
  const page = (path, text) => ({ path, html: `<main><h2>${text}</h2></main>` })
  const listed = phrasesOf("flagged_phrases:\n  '(?i)\\bseamless(ly)?\\b': 'drop it'\n  '(?i:in summary)': 'drop it'\npage_phrases:\n  '(?i)\\brun it well\\b': 'say what the page holds'\nother:\n  'x': 'y'\n")
  const fails = []
  const want = (name, got, text) => { if (text === null ? got.length : !got.some((p) => p.includes(text))) fails.push(`fixture "${name}": ${JSON.stringify(got)}`) }
  for (const t of ['Six parts, one body of knowledge', 'Six parts; one body of knowledge', 'The Book, one guide, three ways in', 'Three incidents, one night.', 'Many questions, one answer', 'One book. Three paths.']) {
    want(`a counted pair: ${t}`, checkPage(page('/fx', t)), 'tagline')
  }
  want('two verbs joined by an ampersand', checkPage(page('/fx', 'Measure & operate')), 'joins two verbs')
  want('a chain with arrows', checkPage(page('/fx', 'Create → Build → Challenge')), 'arrow')
  want('a map label with one arrow passes', checkPage(page('/fx', 'Capacity → Management')), null)
  want('a figure of the Book is skipped', checkPage(page('/infographics/cadence', 'Empower users. Many questions, one answer'), listed), null)
  want('a listed phrase of the page list', checkPage(page('/fx', 'Run it well.'), listed), 'page_phrases')
  want('a listed phrase of the flagged list', checkPage(page('/fx', 'A seamless tool for your estate'), listed), 'flagged_phrases')
  want('an inline flag group is left out, not fatal', [String(listed.length)], '2')
  want('the plain heading passes', checkPage(page('/fx', 'The Book'), listed), null)
  want('a plain sentence passes', checkPage(page('/fx', 'The Executive Summary and four Parts. Read them in order, or start from an object.'), listed), null)
  want('a long sentence with a count passes', checkPage(page('/fx', 'When a fact appears in more than one place, one copy is the master and the others are generated.'), listed), null)
  want('digits are not counted words', checkPage(page('/fx', '4 clusters, 21 hosts, 746 VMs')), null)
  want('a link label that ends with an arrow passes', checkPage(page('/fx', 'Open the map →')), null)
  want('a course of the Book is skipped', checkPage(page('/learn/cpu', 'One for speed, one for space. Run it well.'), listed), null)
  return fails
}

const fails = fixtures()
if (fails.length) { console.error(fails.join('\n')); process.exit(1) }
const base = process.env.BASE_URL
if (!base) { console.log('check:page-taglines: fixtures pass; no BASE_URL, the built pages are not checked'); process.exit(0) }
const listFile = process.env.WORKSPACE_DIR ? nodePath.join(process.env.WORKSPACE_DIR, 'writing', 'flagged-phrases.yaml') : ''
if (!listFile || !existsSync(listFile)) { console.error('check:page-taglines: WORKSPACE_DIR must name a clone of private-cloud-workspace, which holds the phrase lists'); process.exit(1) }
const phrases = phrasesOf(readFileSync(listFile, 'utf8'))
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text()
// The routes of the site map, and every route that a page of them links to: a page the site map leaves out is read too.
const seen = new Set([...sitemap.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/'))
seen.add('/')
const queue = [...seen]
// A bound against a loop of links. Reaching it fails, so that no page goes unread in silence.
const MAX_ROUTES = 5000
const problems = []
let read = 0
while (queue.length) {
  if (read >= MAX_ROUTES) { problems.push(`${queue.length} routes are not read: the check stops at ${MAX_ROUTES}; raise MAX_ROUTES`); break }
  const route = queue.shift()
  const res = await fetch(`${base}${route}`)
  if (!res.ok) continue // a route that does not answer is the business of the site-map check
  const html = await res.text()
  read++
  problems.push(...checkPage({ path: route, html }, phrases))
  for (const m of html.matchAll(/href="(\/[a-z0-9][a-z0-9\/-]*)"/g)) {
    const next = m[1].replace(/\/$/, '') || '/'
    if (seen.has(next) || /^\/(api|_next|admin|read|llms)/.test(next)) continue
    seen.add(next)
    queue.push(next)
  }
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log(`check:page-taglines: ${read} routes read, ${phrases.length} phrases, no hit`)
