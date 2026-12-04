// The author's table-of-contents Word files (R-CONTENT-029): fetch them from the media store, read their headings, and compare them
// with the outline of the site. No dependency: a .docx is a zip, and only word/document.xml is read.
import zlib from 'node:zlib'

/** The five files, by book id, with the name each has in `downloads/toc/` of the media store. */
export const TOC_FILES = {
  'exec-summary': 'Executive Summary.docx',
  'part-1': 'PART 1 - Concepts.docx',
  'part-2': 'PART 2 - Consumption.docx',
  'part-3': 'PART 3 - Counters.docx',
  'part-4': 'PART 4 - Miscellaneous.docx',
}

const clean = (s) => s.replace(/­/g, '').replace(/\s+/g, ' ').trim()
const unescapeXml = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&')

/** The bytes of one entry of a zip file (stored or deflated). */
export function readZipEntry(buf, name) {
  let e = buf.length - 22
  while (e >= 0 && buf.readUInt32LE(e) !== 0x06054b50) e--
  if (e < 0) throw new Error('not a zip file')
  const n = buf.readUInt16LE(e + 10)
  let o = buf.readUInt32LE(e + 16)
  for (let i = 0; i < n; i++) {
    const method = buf.readUInt16LE(o + 10)
    const csize = buf.readUInt32LE(o + 20)
    const nl = buf.readUInt16LE(o + 28)
    const xl = buf.readUInt16LE(o + 30)
    const cl = buf.readUInt16LE(o + 32)
    const local = buf.readUInt32LE(o + 42)
    if (buf.toString('utf8', o + 46, o + 46 + nl) === name) {
      const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28)
      const data = buf.subarray(start, start + csize)
      return method === 0 ? data : zlib.inflateRawSync(data)
    }
    o += 46 + nl + xl + cl
  }
  throw new Error(`${name} is not in the zip file`)
}

/** The headings of a .docx: [{ level, title }], in order, from the Heading 1 to Heading 9 paragraph styles. */
export function headingsOfDocx(buf) {
  // The words "Part n Chapter k" sit in a text box inside the heading paragraph, twice (drawing and fallback); they are not its title.
  const xml = readZipEntry(buf, 'word/document.xml').toString('utf8').replace(/<w:txbxContent>[\s\S]*?<\/w:txbxContent>/g, '')
  const out = []
  for (const p of xml.match(/<w:p[ >][\s\S]*?<\/w:p>/g) ?? []) {
    const m = /<w:pStyle w:val="Heading\s*(\d)"/i.exec(p)
    if (!m) continue
    const title = [...p.matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((t) => unescapeXml(t[1])).join('')
    out.push({ level: Number(m[1]), title: clean(title) })
  }
  return out
}

/** A chapter title without the doubled "Part n Chapter k" words that Word left in front of five of them. */
export const stripPartChapter = (t) => clean(t).replace(/^(?:part\s+\d+\s+chapter\s+\d+\s*)+/i, '').trim()

/**
 * Chapters and sections of one file: [{ num, title, sections: [{ num, title }] }].
 * Heading 2 is a chapter, Heading 3 a section (Heading 1, the Part, is skipped). In the Executive Summary a Heading 4 that follows a
 * chapter with no section in between is the chapter's section 1.1 (R-CONTENT-028); deeper headings under a section are not numbered.
 */
export function outlineOfHeadings(heads) {
  const chapters = []
  let ch = null
  let sectionLevel = null
  for (const h of heads) {
    if (h.level === 1) continue
    if (h.level === 2) {
      ch = { num: String(chapters.length + 1), title: stripPartChapter(h.title), sections: [] }
      chapters.push(ch)
      sectionLevel = null
      continue
    }
    if (!ch) continue
    if (sectionLevel === null) sectionLevel = h.level // the first heading under a chapter opens its sections, however deep
    if (h.level === sectionLevel) ch.sections.push({ num: `${ch.num}.${ch.sections.length + 1}`, title: h.title })
  }
  return chapters
}

/** Fetch the five files. Returns { files: { id: Buffer }, unreachable: [id] }. `fetchFile(url)` returns a Buffer or throws. */
export async function fetchToc(base, fetchFile) {
  const files = {}
  const unreachable = []
  for (const [id, name] of Object.entries(TOC_FILES)) {
    try {
      files[id] = await fetchFile(`${base.replace(/\/$/, '')}/downloads/toc/${encodeURIComponent(name)}`)
    } catch {
      unreachable.push(id)
    }
  }
  return { files, unreachable }
}

export async function fetchFileHttp(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(20000) })
  if (!r.ok) throw new Error(`HTTP ${r.status}`)
  return Buffer.from(await r.arrayBuffer())
}

/** The differences between the site's outline of one book and its file: messages that name the book and the heading. */
export function compareToc(id, fileChapters, siteChapters) {
  const problems = []
  const first = Number(siteChapters[0]?.num ?? 1)
  // The site leaves out the chapters before its first one (Part 4: Super Metrics and Automation, R-CONTENT-002); no other book may.
  const wanted = fileChapters.filter((c) => Number(c.num) >= first)
  if (wanted.length !== siteChapters.length) problems.push(`${id}: the site has ${siteChapters.length} chapters from number ${first}, the table-of-contents file has ${wanted.length}`)
  wanted.forEach((w, i) => {
    const g = siteChapters[i]
    if (!g) { problems.push(`${id}: the file has chapter "${w.num} ${w.title}", the site has none at that place`); return }
    if (g.num !== w.num || clean(g.title) !== clean(w.title)) problems.push(`${id}: chapter "${g.num} ${g.title}" on the site, "${w.num} ${w.title}" in the table-of-contents file`)
    if (g.sections.length !== w.sections.length) problems.push(`${id}: chapter ${w.num} "${w.title}" has ${g.sections.length} sections on the site, ${w.sections.length} in the file`)
    w.sections.forEach((s, k) => {
      const x = g.sections[k]
      if (!x || x.num !== s.num || clean(x.title) !== clean(s.title)) problems.push(`${id}: section "${x?.num} ${x?.title}" on the site, "${s.num} ${s.title}" in the table-of-contents file`)
    })
  })
  return problems
}

/** All five books. Returns { status: 'checked' | 'not checked', reason, problems, outlines }. */
export async function checkToc(base, siteOutline, fetchFile = fetchFileHttp) {
  if (!base) return { status: 'not checked', reason: 'NEXT_PUBLIC_BOOK_MEDIA_BASE is not set', problems: [], outlines: {} }
  const { files, unreachable } = await fetchToc(base, fetchFile)
  if (unreachable.length) return { status: 'not checked', reason: `the files of ${unreachable.join(', ')} cannot be reached`, problems: [], outlines: {} }
  const problems = []
  const outlines = {}
  for (const id of Object.keys(TOC_FILES)) {
    let chapters
    try { chapters = outlineOfHeadings(headingsOfDocx(files[id])) } catch (e) { problems.push(`${id}: the table-of-contents file cannot be read (${e.message})`); continue }
    outlines[id] = chapters
    problems.push(...compareToc(id, chapters, siteOutline[id] ?? []))
  }
  return { status: 'checked', problems, outlines }
}

/** A minimal .docx (a stored zip with one word/document.xml) of the headings given, for the fixtures of the tests. */
export function makeDocx(heads) {
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
  const xml = `<?xml version="1.0"?><w:document xmlns:w="w"><w:body>${heads
    .map((h) => `<w:p><w:pPr><w:pStyle w:val="Heading${h.level}"/></w:pPr><w:r><w:t>${esc(h.title)}</w:t></w:r></w:p>`)
    .join('')}</w:body></w:document>`
  const data = Buffer.from(xml)
  const name = Buffer.from('word/document.xml')
  const crc = zlib.crc32(data)
  const local = Buffer.alloc(30)
  local.writeUInt32LE(0x04034b50, 0); local.writeUInt16LE(20, 4); local.writeUInt32LE(crc, 14)
  local.writeUInt32LE(data.length, 18); local.writeUInt32LE(data.length, 22); local.writeUInt16LE(name.length, 26)
  const central = Buffer.alloc(46)
  central.writeUInt32LE(0x02014b50, 0); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6); central.writeUInt32LE(crc, 16)
  central.writeUInt32LE(data.length, 20); central.writeUInt32LE(data.length, 24); central.writeUInt16LE(name.length, 28)
  const end = Buffer.alloc(22)
  const cdOffset = local.length + name.length + data.length
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(1, 8); end.writeUInt16LE(1, 10)
  end.writeUInt32LE(central.length + name.length, 12); end.writeUInt32LE(cdOffset, 16)
  return Buffer.concat([local, name, data, central, name, end])
}
