// R-WS-049 (T-WS-049a): a page says each thing once, in short plain sentences. Fails with the page, the line and the rule.
//   node ../../qa/check-page-brevity.mjs                                         the fixtures only
//   BASE_URL=http://localhost:3000 node ../../qa/check-page-brevity.mjs          the fixtures, then every route of /sitemap.xml and every route a page links to
//   BASE_URL=http://localhost:3000 node ../../qa/check-page-brevity.mjs --write  writes qa/page-brevity-exceptions.json from the built site
// Rules read here (the filler words are the list `page_phrases` of the workspace's flagged-phrases.yaml, read by check:page-taglines):
//   title    a title or an h1 that gives a kind and a count ("Performance: a course in five lessons");
//   kind     a line that only names the kind of the item ("A course", "A point of the grid"), or a small line above the h1 that equals the h1;
//   layout   a sentence about the page's own layout ("at the left", "one page for each lesson", "in a teaching order");
//   long     a sentence of more than 25 words;
//   repeat   a sentence of 8 words or more that stands on 3 routes or more. The colour key in the text version of a picture is a label, not a
//            sentence: every picture names the colours it uses (R-WS-052), so the same key stands on several pages.
// Skipped: the Book's own text, Agent E2's export text, the author's strings and quotes (their data-source mark), code, scripts and drawings,
// and the routes /read, /knowledge and /admin.
// Allowed exceptions: qa/page-brevity-exceptions.json holds each existing route and its count for each rule. A count above it fails. A count below it
// fails too, so that the pull request that fixes a page lowers the file; the file ends empty.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import nodePath from 'node:path'
import { fileURLToPath } from 'node:url'

const EXCEPTIONS = nodePath.join(nodePath.dirname(fileURLToPath(import.meta.url)), 'page-brevity-exceptions.json')
const MAX_WORDS = 25
const REPEAT_WORDS = 8
const REPEAT_ROUTES = 3
const COLOUR_KEY = /^Colour key: (?:[a-z]+ = [^;.]+(?:; |\.$))+$/
const COUNT = '(?:two|three|four|five|six|seven|eight|nine|ten|\\d+)'
const TITLE_KIND = new RegExp(`\\b(?:a|an) (?:[a-z-]+ )?(?:course|guide|tour|series|path) (?:in|of|on|to|for)\\b|: (?:a|an) [a-z -]*\\b(?:lessons?|steps?|parts?|chapters?)\\b|\\bin ${COUNT} (?:lessons|steps|parts|chapters)\\b`, 'i')
const HEADING_COUNT = new RegExp(`\\bin ${COUNT} (?:lessons|steps|parts|chapters|pages|stages)\\b`, 'i')
const KIND_LABEL = /^(?:a course|a point of the grid|reads in the book|the instruments)$/i
const LAYOUT = /\b(?:at|on|in) the (?:left|right)(?: column)?\b|\bone page for each\b|\bin a teaching order\b|\b(?:the|this) (?:text|table|list|page|section) (?:below|above)\b|\bon this (?:page|screen)\b|\b(?:listed|shown|given|described|set out) (?:below|above)\b|\bpick a topic of another path\b/i
const SKIP_ROUTE = /^\/(read|knowledge|admin|api|_next)(\/|$)/
const SKIP_MARK = /^(book|author|quote|knowledge)$/
const SKIP_TAG = new Set(['script', 'style', 'svg', 'noscript', 'pre', 'code', 'template'])
const VOID = new Set(['br', 'img', 'meta', 'link', 'input', 'hr', 'source', 'wbr', 'area', 'base', 'col', 'path'])
const BLOCK = new Set(['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'li', 'div', 'section', 'button', 'a', 'label', 'td', 'th', 'summary', 'title', 'main', 'nav', 'header', 'footer', 'figcaption', 'dt', 'dd', 'article', 'aside'])
const ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&#39;': "'", '&rsquo;': '’', '&apos;': "'" }
const decode = (s) => s.replace(/&(?:amp|lt|gt|quot|apos|rsquo|#x27|#39);/g, (e) => ENT[e])
const alnum = (t) => t.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')

/** The page with its HTML comments cut out, found by position so that no pattern leaves half a comment behind. */
function withoutComments(source) {
  let out = ''
  let at = 0
  for (;;) {
    const open = source.indexOf('<!--', at)
    if (open < 0) return out + source.slice(at)
    out += source.slice(at, open)
    const close = source.indexOf('-->', open + 4)
    if (close < 0) return out
    at = close + 3
  }
}

/** The lines of a page's own text, in order: { text, tag }, with the text of marked, code and drawing elements left out. */
export function linesOf(source) {
  const html = withoutComments(source)
  const lines = []
  let line = ''
  let tag = ''
  const flush = () => { const t = decode(line).replace(/\s+/g, ' ').trim(); if (t) lines.push({ text: t, tag }); line = ''; tag = '' }
  const stack = []
  let skipDepth = -1
  let last = 0
  for (const m of html.matchAll(/<(\/?)([a-zA-Z][a-zA-Z0-9-]*)([^>]*)>/g)) {
    if (skipDepth < 0) line += html.slice(last, m.index)
    last = m.index + m[0].length
    const closing = m[1] === '/'
    const name = m[2].toLowerCase()
    if (VOID.has(name) || m[3].trimEnd().endsWith('/')) continue
    if (!closing) {
      const mark = /data-source="([^"]*)"/.exec(m[3])?.[1]
      stack.push(name)
      if (skipDepth < 0 && (SKIP_TAG.has(name) || (mark && SKIP_MARK.test(mark)))) skipDepth = stack.length
      if (skipDepth < 0 && BLOCK.has(name)) { flush(); tag = name }
    } else {
      const at = stack.lastIndexOf(name)
      if (at < 0) continue
      const was = stack.length
      stack.length = at
      if (skipDepth > 0 && at < skipDepth) skipDepth = -1
      else if (skipDepth < 0 && BLOCK.has(name) && was >= 0) flush()
    }
  }
  flush()
  return lines
}

const sentencesOf = (text) => text.split(/(?<=[.!?])\s+/).filter(Boolean)

/** Hits of one page, each { rule, line }; the repeat rule is added across pages by `repeats`. */
export function checkPage({ path, html }) {
  if (SKIP_ROUTE.test(path)) return []
  const hits = []
  const lines = linesOf(html)
  const h1 = lines.find((l) => l.tag === 'h1')
  lines.forEach((l, i) => {
    if ((l.tag === 'h1' || l.tag === 'title') && TITLE_KIND.test(l.text)) hits.push({ rule: 'title', line: l.text })
    if (/^h[1-6]$|^title$/.test(l.tag) && !TITLE_KIND.test(l.text) && HEADING_COUNT.test(l.text)) hits.push({ rule: 'title', line: l.text })
    if (KIND_LABEL.test(l.text)) hits.push({ rule: 'kind', line: l.text })
    else if (h1 && l.tag !== 'h1' && lines[i + 1] === h1 && l.text.split(' ').length <= 4 && alnum(l.text) === alnum(h1.text)) hits.push({ rule: 'kind', line: l.text })
    if (l.tag === 'title') return
    for (const s of sentencesOf(l.text)) {
      if (LAYOUT.test(s)) hits.push({ rule: 'layout', line: s })
      if (!s.includes('{') && s.split(' ').length > MAX_WORDS) hits.push({ rule: 'long', line: s })
    }
  })
  return hits
}

/** Sentences of 8 words or more on 3 routes or more: { route -> [sentence] }. */
export function repeats(pages) {
  const where = new Map()
  for (const { path, html } of pages) {
    if (SKIP_ROUTE.test(path)) continue
    for (const l of linesOf(html)) {
      if (l.tag === 'title') continue
      for (const s of sentencesOf(l.text)) if (s.split(' ').length >= REPEAT_WORDS && !COLOUR_KEY.test(s)) { if (!where.has(s)) where.set(s, new Set()); where.get(s).add(path) }
    }
  }
  const out = {}
  for (const [s, routes] of where) if (routes.size >= REPEAT_ROUTES) for (const r of routes) (out[r] ??= []).push(s)
  return out
}

function fixtures() {
  const fails = []
  const page = (body, title = 'Site') => ({ path: '/fx', html: `<html><head><title>${title}</title></head><body><main>${body}</main></body></html>` })
  const rules = (p) => checkPage(p).map((h) => h.rule)
  const words = (n) => Array.from({ length: n }, (_, i) => `word${i}`).join(' ')
  const want = (name, ok) => { if (!ok) fails.push(`fixture "${name}"`) }
  want('title with a kind and a count', rules(page('<h1>Performance: a course in five lessons</h1>')).includes('title'))
  want('tab title with a kind', rules(page('<h1>Performance Management</h1>', 'CPU: a course in the private-cloud guide')).includes('title'))
  want('section heading with a count of pages', rules(page('<h1>Performance Management</h1><h2>The guide in nine pages</h2>')).includes('title'))
  want('plain title passes', rules(page('<h1>Performance Management</h1>')).length === 0)
  want('a line "A course"', rules(page('<div>A course</div><h1>Performance Management</h1>')).includes('kind'))
  want('a line "A point of the grid"', rules(page('<div>A point of the grid</div><h1>CPU</h1>')).includes('kind'))
  want('a small line equal to the h1', rules(page('<div>Practice</div><h1>Practice</h1>')).includes('kind'))
  want('a small line that differs passes', rules(page('<div>Quiz</div><h1>Practice</h1>')).length === 0)
  want('"one page for each lesson"', rules(page('<p>The Book’s own text, in a teaching order, one page for each lesson.</p>')).includes('layout'))
  want('"at the left"', rules(page('<p>To branch, pick a topic of another path at the left.</p>')).includes('layout'))
  want('a sentence of 30 words', rules(page(`<p>${words(30)}.</p>`)).includes('long'))
  want('two sentences of 15 words pass', rules(page(`<p>${words(15)}. ${words(15)}.</p>`)).length === 0)
  want('a sentence of exactly 25 words passes', rules(page(`<p>${words(25)}.</p>`)).length === 0)
  want('a book block is skipped', rules(page(`<div data-source="book"><div><p>${words(40)}.</p></div></div><p>Plain.</p>`)).length === 0)
  want('text after a book block is read', rules(page(`<div data-source="book"><p>Plain.</p></div><p>${words(40)}.</p>`)).includes('long'))
  want('code is skipped', rules(page(`<pre>${words(40)}.</pre><code>at the left</code>`)).length === 0)
  want('a comment inside a title is dropped', rules(page('<h1>CPU<!-- -->: a course in <!-- -->six<!-- --> lessons</h1>')).includes('title'))
  want('a sentence of 20 words that holds the word "actually" is left to check:page-taglines', rules(page(`<p>${words(19)} actually.</p>`)).length === 0)
  want('a plain page passes', rules(page('<h1>Cluster check</h1><p>The score is the mean of the four counters.</p>')).length === 0)
  want('a route of the Book text is skipped', checkPage({ path: '/read/x', html: `<p>${words(40)}.</p>` }).length === 0)
  const three = ['/a', '/b', '/c'].map((path) => ({ path, html: '<p>This sentence has exactly nine words and stands on pages.</p>' }))
  want('a sentence on three routes repeats', Object.keys(repeats(three)).length === 3)
  want('a colour key on three routes does not repeat', Object.keys(repeats(three.map((p) => ({ ...p, html: '<main><p>Colour key: blue = You; orange = AI agent.</p></main>' })))).length === 0)
  want('a sentence after the words Colour key repeats', Object.keys(repeats(three.map((p) => ({ ...p, html: '<main><p>Colour key: this line explains what every colour of the picture means.</p></main>' })))).length === 3)
  want('a sentence on two routes does not', Object.keys(repeats(three.slice(0, 2))).length === 0)
  return fails
}

async function main() {
  const fails = fixtures()
  if (fails.length) { console.error(fails.join('\n')); process.exit(1) }
  const base = process.env.BASE_URL
  if (!base) { console.log('check:page-brevity: fixtures pass; no BASE_URL, the built pages are not checked'); return }
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text()
  const seen = new Set([...sitemap.matchAll(/<loc>https?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || '/'))
  seen.add('/')
  const queue = [...seen]
  const pages = []
  while (queue.length && pages.length < 400) {
    const route = queue.shift()
    if (SKIP_ROUTE.test(route)) continue
    const res = await fetch(`${base}${route}`)
    if (!res.ok) continue
    const html = await res.text()
    pages.push({ path: route, html })
    for (const m of html.matchAll(/href="(\/[a-z0-9][a-z0-9\/-]*)"/g)) {
      const next = m[1].replace(/\/$/, '') || '/'
      if (seen.has(next) || /^\/(api|_next|admin|read|llms|knowledge)/.test(next)) continue
      seen.add(next)
      queue.push(next)
    }
  }
  const rep = repeats(pages)
  const found = {}
  const detail = {}
  for (const p of pages) {
    const hits = [...checkPage(p), ...(rep[p.path] ?? []).map((line) => ({ rule: 'repeat', line }))]
    for (const h of hits) { ((found[p.path] ??= {})[h.rule] ??= 0); found[p.path][h.rule]++; (detail[`${p.path}\u0000${h.rule}`] ??= []).push(h.line) }
  }
  if (process.argv.includes('--write')) {
    const sorted = Object.fromEntries(Object.keys(found).sort().map((k) => [k, found[k]]))
    writeFileSync(EXCEPTIONS, JSON.stringify(sorted, null, 2) + '\n')
    console.log(`check:page-brevity: ${pages.length} routes read, ${Object.keys(sorted).length} routes with exceptions written`)
    return
  }
  const allowed = existsSync(EXCEPTIONS) ? JSON.parse(readFileSync(EXCEPTIONS, 'utf8')) : {}
  const problems = []
  for (const route of new Set([...Object.keys(found), ...Object.keys(allowed)])) {
    for (const rule of ['title', 'kind', 'layout', 'long', 'repeat']) {
      const n = found[route]?.[rule] ?? 0
      const a = allowed[route]?.[rule] ?? 0
      if (n > a) for (const line of (detail[`${route}\u0000${rule}`] ?? []).slice(a)) problems.push(`${route}: "${line}" breaks the rule ${rule} (R-WS-049); ${rule === 'long' ? 'split it or cut it' : 'cut it or state the fact plainly'}`)
      else if (n < a) problems.push(`${route}: the rule ${rule} has ${n} hits and qa/page-brevity-exceptions.json allows ${a}; lower it to ${n}`)
    }
  }
  if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
  console.log(`check:page-brevity: ${pages.length} routes read, no new hit`)
}
if (process.argv[1] && import.meta.url.endsWith(nodePath.basename(process.argv[1]))) await main()
