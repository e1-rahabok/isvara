// What frames a page of the Book (R-CONTENT-006 to R-CONTENT-008): pure functions, so a test can run them on fixtures.

/**
 * R-CONTENT-006: the titles of the Book that a sentence may link to. A title is a link target only when it is
 * unique in the Book and has two words or more: "Memory" or "CPU" would turn every mention into a link.
 * `index` is book/chapter-index.json; only chapters and their sections down to level 2 count.
 * Returns [{ title, href }], longest title first.
 */
export function linkTargets(index) {
  const byTitle = new Map()
  for (const e of index) {
    if (e.level > 2) continue
    const list = byTitle.get(e.title) ?? []
    list.push(e)
    byTitle.set(e.title, list)
  }
  const out = []
  for (const [title, list] of byTitle) {
    if (list.length !== 1) continue
    if (title.trim().split(/\s+/).length < 2) continue
    out.push({ title, href: list[0].href })
  }
  return out.sort((a, b) => b.title.length - a.title.length)
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * R-CONTENT-006, T-CONTENT-006b: links the first mention of each title in the text of a page, as a Markdown link.
 * The words of the page do not change. Left alone: code, existing links, images, headings, HTML tags, the page's own titles.
 * `own` is the set of titles that name the page itself (a page does not link to itself).
 */
export function linkTitles(markdown, targets, own = []) {
  if (!targets.length) return markdown
  const skip = new Set(own)
  const usable = targets.filter((t) => !skip.has(t.title))
  if (!usable.length) return markdown
  const done = new Set()
  const titleRe = new RegExp(`(?<![\\w-])(${usable.map((t) => escapeRe(t.title)).join('|')})(?![\\w-])`, 'g')
  const hrefOf = new Map(usable.map((t) => [t.title, t.href]))
  // What is never text: HTML tables (Markdown is not read inside raw HTML), fenced code, inline code, images, links, anchors, other tags, heading lines.
  const SKIP = /(<table\b[\s\S]*?<\/table>|```[\s\S]*?```|~~~[\s\S]*?~~~|`[^`\n]*`|!\[[^\]]*\]\([^)]*\)|\[[^\]]*\]\([^)]*\)|<a\b[\s\S]*?<\/a>|<[^>]+>|^#{1,6}[^\n]*$)/gm
  let out = ''
  let last = 0
  for (const m of markdown.matchAll(SKIP)) {
    out += linkIn(markdown.slice(last, m.index))
    out += m[0]
    last = m.index + m[0].length
  }
  out += linkIn(markdown.slice(last))
  return out

  function linkIn(text) {
    return text.replace(titleRe, (found) => {
      if (done.has(found)) return found
      done.add(found)
      return `[${found}](${hrefOf.get(found)})`
    })
  }
}

/**
 * R-CONTENT-006: the courses that use a page of the Book, each with the lessons that name it.
 * `view(courseId)` is courseView of bookMap.mjs. Returns [{ id, name, lessons: [{ n, title, anchors }] }].
 */
export function coursesOfPage(courses, bookId, pageSlug) {
  const out = []
  for (const c of courses) {
    const lessons = []
    for (const l of c.lessons) {
      const anchors = [...l.readFirst, ...l.sections].filter((s) => s.book === bookId && s.page === pageSlug).map((s) => s.anchor)
      if (anchors.length) lessons.push({ n: l.n, title: l.title, anchors })
    }
    if (lessons.length) out.push({ id: c.id, name: c.name, lessons })
  }
  return out
}

/**
 * R-CONTENT-006: the lesson a reader came from. `from` is the course id found in the referrer, `hash` the page's
 * fragment. The lesson that names the fragment's section wins, else the first lesson that uses the page.
 * Returns { id, name, lesson, next } or null; `next` is the lesson after it, or null at the end.
 */
export function lessonOf(courseUses, courseLessons, from, hash) {
  const use = courseUses.find((c) => c.id === from)
  if (!use) return null
  const anchor = (hash ?? '').replace(/^#/, '')
  const lesson = use.lessons.find((l) => anchor && l.anchors.includes(anchor)) ?? use.lessons[0]
  const all = courseLessons[from] ?? []
  const next = all.find((l) => l.n === lesson.n + 1) ?? null
  return { id: use.id, name: use.name, lesson: { n: lesson.n, title: lesson.title }, next: next ? { n: next.n, title: next.title } : null }
}
