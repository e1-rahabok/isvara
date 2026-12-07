// T-SEARCH-005c: every tool of /tools, every application of /applications and every heading of every chapter of /how-its-built has an entry
// of the search, and the entries are read from the lists with no hand-kept copy (R-SEARCH-005). It reads the built pages in .next/server/app,
// so it runs after `npm run build`, from build/website. It plants a missing entry and must fail on it.
import fs from 'node:fs'
import path from 'node:path'
import { loadCorpus } from '../build/website/site-logic/book-reading/corpus.mjs'

const root = process.cwd()
const built = path.join(root, '.next/server/app')
const html = (rel) => (fs.existsSync(path.join(built, rel)) ? fs.readFileSync(path.join(built, rel), 'utf8') : null)

function problemsOf(entries) {
  const problems = []
  const has = (kind, href) => entries.some((e) => e.kind === kind && e.href === href)
  const tools = html('tools.html')
  if (!tools) problems.push('the built page /tools is not in .next/server/app')
  else {
    const slugs = [...new Set([...tools.matchAll(/href="\/tools\/([a-z0-9-]+)"/g)].map((m) => m[1]))]
    if (slugs.length < 5) problems.push(`/tools lists ${slugs.length} tools, fewer than expected`)
    for (const s of slugs) if (!has('tool', `/tools/${s}`)) problems.push(`the tool ${s} of /tools has no search entry`)
  }
  const apps = html('applications.html')
  if (!apps) problems.push('the built page /applications is not in .next/server/app')
  else {
    const names = [...apps.matchAll(/<th[^>]*scope="col"[^>]*>([^<]+)<\/th>/g)].map((m) => m[1].trim())
    if (!names.length) problems.push('/applications lists no application')
    for (const n of names) if (!entries.some((e) => e.kind === 'app' && e.title === n)) problems.push(`the application ${n} of /applications has no search entry`)
  }
  const dir = path.join(built, 'how-its-built')
  // The page of the templates is a list of files to copy, not a chapter.
  const chapters = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.html') && f !== 'templates.html') : []
  if (chapters.length < 10) problems.push(`/how-its-built has ${chapters.length} built chapters, fewer than expected`)
  for (const f of chapters) {
    const slug = f.replace(/\.html$/, '')
    const page = fs.readFileSync(path.join(dir, f), 'utf8')
    const ids = [...page.matchAll(/<h[1-6][^>]*\sid="([^"]+)"/g)].map((m) => m[1])
    if (!entries.some((e) => e.kind === 'tutorial' && e.href.startsWith(`/how-its-built/${slug}#`))) problems.push(`the chapter ${slug} has no search entry`)
    for (const id of ids) if (!has('tutorial', `/how-its-built/${slug}#${id}`)) problems.push(`the heading #${id} of ${slug} has no search entry`)
  }
  return problems
}

const entries = loadCorpus('.').entries
const real = problemsOf(entries)
const planted = problemsOf(entries.filter((e) => e.href !== '/tools/capacity-planner'))
const failures = []
if (real.length) failures.push(...real)
if (!planted.some((p) => p.includes('capacity-planner'))) failures.push('the check does not fail when a tool has no entry')
if (failures.length) { console.error(failures.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log(`check:search-entries: ${entries.filter((e) => e.kind === 'tool').length} tools, ${entries.filter((e) => e.kind === 'app').length} applications and ${entries.filter((e) => e.kind === 'tutorial').length} tutorial headings all have a search entry; a planted missing entry fails`)
