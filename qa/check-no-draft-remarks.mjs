// Fails when a page of the site, the wording folder or the MCP course tools says that the author has not reviewed something,
// or marks a page, a link or a list entry as a draft (R-CONTENT-012, R-CONTENT-014, R-DIAGRAM-004; E1, 2026-12-07, round 10 of the
// workspace's spec/author-input: no draft remark shows). The review date stays as an internal gate; nothing says so to a visitor.
//
//   node ../../qa/check-no-draft-remarks.mjs                                   the rules on planted text, then the wording folder
//   BASE_URL=http://localhost:3000 node ../../qa/check-no-draft-remarks.mjs     also every course, point and drawing page of a running build
//   MCP_URL=http://localhost:3000/api/mcp ...                                   also the output of list_courses and read_course
//
// The Book's chapters and technical notes (/read/, /notes/) and the method tutorial (/tutorial, /how-its-built) are the author's own text or
// use "draft" as a method word: they are not read.
import { readdirSync, readFileSync } from 'node:fs'
import { req } from './lib/website-modules.mjs'

const STRONG = [
  [/has not reviewed|have not reviewed|not yet reviewed|not reviewed/i, 'says the author has not reviewed it'],
  [/\bunreviewed\b/i, 'says "unreviewed"'],
  [/awaiting (the author'?s )?review|pending (the author'?s )?review/i, 'says it awaits review'],
  [/\bdraft:|\(draft\)|·\s*draft\b/i, 'carries a draft mark'],
]
const BARE = [[/\bdrafts?\b/i, 'holds the word "draft"']]
const problems = []
const scan = (where, text, { bare = false } = {}) => {
  for (const [re, why] of [...STRONG, ...(bare ? BARE : [])]) {
    const m = text.match(re)
    if (m) problems.push(`${where} ${why}: "${text.slice(Math.max(0, m.index - 30), m.index + 50).replace(/\s+/g, ' ')}"`)
  }
}
const visible = (html) => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&rsquo;/g, "'").replace(/\s+/g, ' ')

// The rules, on planted text: each remark must be caught, and a plain text must pass.
{
  const planted = ['Draft: the author has not reviewed this course yet.', 'See it drawn (Draft)', 'CPU · draft', 'This point is unreviewed.', 'Awaiting review by the author']
  for (const t of planted) {
    const before = problems.length
    scan('selftest', t, { bare: true })
    if (problems.length === before) problems.push(`selftest: the remark "${t}" was not caught`)
    else problems.length = before
  }
  const before = problems.length
  scan('selftest', 'A course on CPU. See it drawn. Reviewed in the Book.', { bare: true })
  if (problems.length > before) { problems.length = before; problems.push('selftest: a plain text was flagged') }
}

// The wording folder holds every sentence a visitor reads (R-WORDING-001).
const dir = new URL('../build/website/wording/', import.meta.url)
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md')) {
  const text = readFileSync(new URL(f, dir), 'utf8').replace(/<!--[\s\S]*?-->/g, ' ')
  scan(`wording/${f}`, text, { bare: true })
}

const base = process.env.BASE_URL
if (base) {
  const get = async (p) => { const r = await fetch(new URL(p, base)); return { status: r.status, html: await r.text() } }
  const map = JSON.parse(readFileSync(new URL('../build/website/book/book-map.json', import.meta.url), 'utf8'))
  const diagrams = JSON.parse(readFileSync(new URL('../build/website/book/diagram-map.json', import.meta.url), 'utf8')).diagrams.map((d) => d.id)
  const paths = new Set(['/', '/learn', '/learn/sp5-framework', '/infographics/io-path', '/llms.txt', '/sitemap.xml', ...diagrams.map((d) => `/infographics/${d}`)])
  for (const c of map.courses) { paths.add(`/learn/${c.id}`); (c.lessons ?? []).forEach((_, i) => paths.add(`/learn/${c.id}/lessons/${i + 1}`)) }
  const sitemap = (await get('/sitemap.xml')).html
  for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) { const p = new URL(m[1]).pathname; if (!/^\/(read|notes|tutorial|how-its-built)\//.test(p)) paths.add(p) }
  let read = 0
  for (const p of paths) {
    const r = await get(p)
    if (r.status !== 200) continue   // a page this deployment does not build, such as the unreviewed ones on isvara.io
    read++
    if (/data-draft/.test(r.html)) problems.push(`${p} holds a data-draft element`)
    scan(p, p === '/sitemap.xml' ? '' : visible(r.html), { bare: /^\/(learn|infographics)/.test(p) })
  }
  if (read < 5) problems.push(`only ${read} pages could be read from ${base}`)
  console.log(`check:no-draft-remarks: ${read} pages read`)
}

const mcp = process.env.MCP_URL
if (mcp) {
  const { Client } = req('@modelcontextprotocol/sdk/client/index.js')
  const { StreamableHTTPClientTransport } = req('@modelcontextprotocol/sdk/client/streamableHttp.js')
  const client = new Client({ name: 'isvara-draft-check', version: '1.0.0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(mcp)))
  try {
    const list = await client.callTool({ name: 'list_courses', arguments: {} })
    scan('list_courses', JSON.stringify(list), { bare: true })
    for (const c of list.structuredContent?.courses ?? []) {
      const r = await client.callTool({ name: 'read_course', arguments: { topic: c.topic } })
      // The lines of a course are the Book's own words; the flags and the notes are what is read.
      scan(`read_course ${c.topic}`, JSON.stringify({ ...r.structuredContent, lessons: undefined }), { bare: true })
      if ('draft' in (r.structuredContent ?? {}) || 'reviewed' in c) problems.push(`read_course ${c.topic} or list_courses still has a draft or reviewed field`)
    }
  } finally { await client.close() }
}

if (problems.length) { console.error(problems.map((p) => `check:no-draft-remarks: ${p}`).join('\n')); process.exit(1) }
console.log('check:no-draft-remarks: 0 problems')
