// The entries of the search that are not the Book (R-SEARCH-005): the tools, the tutorial and the applications.
// Each is read from what the site already keeps, so a page added to a list appears in the search with no edit of the search code:
//   tools         the TOOL_GROUPS list of user-interface/frame/model.ts, the words of wording/tools.md and of the tool's own wording file
//   tutorial      the chapters pinned in book/tutorial/pin.json, one entry for each heading
//   applications  site-logic/common/applications.json, and the text of the pages it names
// Pure: reads files under `root` (the website folder) and nothing else.
import fs from 'node:fs'
import path from 'node:path'
import { chapterSlug, orderChapters, titleOf, BASE } from '../tutorial/tutorial.mjs'
import { clean, headingText } from './corpus.mjs'

const read = (root, file) => fs.readFileSync(path.join(root, file), 'utf-8')
const entry = (kind, bookTitle, title, href, text) => ({ kind, bookTitle, title, href, text, textLower: `${title} ${text}`.toLowerCase(), titleLower: title.toLowerCase() })

/** The sections of a wording file: { key: text }, with the comment lines left out. */
export function wordingTexts(md) {
  const out = {}
  let key = null
  for (const line of md.split('\n')) {
    const h = /^## (\S+)\s*$/.exec(line)
    if (h) { key = h[1]; out[key] = ''; continue }
    if (key && !(line.trim().startsWith('<!--') && line.trim().endsWith('-->'))) out[key] += `${line}\n`
  }
  for (const k of Object.keys(out)) out[k] = out[k].replace(/\s+/g, ' ').trim()
  return out
}

/** The tools in the order of the Tools page: [{ n, name, slug }], read from TOOL_GROUPS. */
export function readTools(root) {
  const src = read(root, 'user-interface/frame/model.ts')
  const start = src.indexOf('export const TOOL_GROUPS')
  const block = src.slice(start, src.indexOf('];', start))
  return [...block.matchAll(/\['(\d+)',\s*'([^']+)',\s*'([a-z0-9-]+)'\]/g)].map((m) => ({ n: m[1], name: m[2], slug: m[3] }))
}

function toolEntries(root) {
  const words = wordingTexts(read(root, 'wording/tools.md'))
  return readTools(root).map((t) => {
    const own = `wording/tool-${t.slug}.md`
    const ownText = fs.existsSync(path.join(root, own)) ? Object.entries(wordingTexts(read(root, own))).filter(([k]) => k !== 'browser-title').map(([, v]) => v).join(' ') : ''
    const page = ['page.tsx', 'layout.tsx'].map((f) => pageText(root, `app/(tools)/tools/${t.slug}/${f}`)).join(' ')
    const text = clean([words[`card-${t.slug}`], words[`output-${t.slug}`], ownText, page].filter(Boolean).join(' '))
    return entry('tool', 'Tool', t.name, `/tools/${t.slug}`, text)
  })
}

/** The id that the page gives a heading (the rule of rehype-slug), with -1, -2 for a heading that repeats. */
function slugger() {
  const seen = new Map()
  return (text) => {
    const base = text.toLowerCase().replace(/[^\p{L}\p{M}\p{N}\p{Pc} -]/gu, '').replace(/ /g, '-')
    const n = seen.get(base) ?? 0
    seen.set(base, n + 1)
    return n ? `${base}-${n}` : base
  }
}

function tutorialEntries(root) {
  const pin = JSON.parse(read(root, 'book/tutorial/pin.json'))
  const files = orderChapters(Object.keys(pin.files).filter((f) => /^tutorial\/[^/]+\.md$/.test(f)), JSON.parse(read(root, 'book/tutorial/steps.json')))
  const out = []
  for (const file of files) {
    const md = read(root, `book/${file}`)
    const slug = chapterSlug(file)
    const chapter = slug === 'start-here' ? 'Introduction and VMware terms' : titleOf(md, slug)
    const slugOf = slugger()
    let inFence = false
    let cur = null
    const flush = () => { if (cur) out.push(entry('tutorial', `Tutorial: ${chapter}`, cur.title, `${BASE}/${slug}#${cur.id}`, clean(cur.body.join('\n')))) }
    for (const line of md.split('\n')) {
      if (/^\s*(```|~~~)/.test(line)) inFence = !inFence
      const m = !inFence && /^(?:>\s*)?(#{1,6})\s+(.+?)\s*$/.exec(line)
      if (m) {
        flush()
        const title = headingText(m[2])
        cur = { title, id: slugOf(title.replace(/`/g, '')), body: [] }
      } else if (cur) cur.body.push(line)
    }
    flush()
  }
  return out
}

/** The text of a page's source: the headings, the table heads, the sentences and the strings that the page shows. */
function pageText(root, file) {
  if (!fs.existsSync(path.join(root, file))) return ''
  const src = read(root, file)
  if (file.endsWith('.html')) {
    const body = src.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
    const heads = [...body.matchAll(/<(title|h[1-3]|th)\b[^>]*>([\s\S]*?)<\/\1>/gi)].map((m) => m[2])
    return clean(heads.join(' . '))
  }
  const strings = [...src.matchAll(/'([^'\n]{24,})'|`([^`\n]{24,})`/g)].map((m) => m[1] ?? m[2])
  const jsx = [...src.matchAll(/>([^<>{}\n]{12,})</g)].map((m) => m[1])
  const heads = [...src.matchAll(/<(h[1-4]|th)\b[^>]*>([^<]+)</g)].map((m) => m[2])
  return clean([...heads, ...jsx, ...strings.filter((s) => /\s/.test(s) && !/^[./@#]|px|rgba|var\(/.test(s))].join(' . '))
}

function applicationEntries(root) {
  const list = JSON.parse(read(root, 'site-logic/common/applications.json'))
  return list
    // An application whose hosted copy is not in the build is not listed, as on the Applications page.
    .filter((a) => !a.needs || fs.existsSync(path.join(root, a.needs)))
    .map((a) => entry('app', 'Application', a.name, a.href, clean([a.description, ...(a.sources ?? []).map((s) => pageText(root, s))].join(' '))))
}

/** Every entry that is not the Book, in this order: tools, tutorial, applications. */
export function loadEntries(root = process.cwd()) {
  return [...toolEntries(root), ...tutorialEntries(root), ...applicationEntries(root)]
}
