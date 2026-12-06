// The overview of the whole product (R-CONTENT-023): pure functions over plain data, so a test can run them on fixtures.
// The text and the two drawings are the workspace's own, copied at a pinned commit by scripts/take-concept.mjs.

/** The workspace's path of each file, and where the site keeps its copy. */
export const FILES = {
  'spec/concept.md': 'book/concept/concept.md',
  'images/parts.svg': 'public/concept/parts.svg',
  'images/system.svg': 'public/concept/system.svg',
}

/** The five parts the overview must name, each with the words that name it. */
export const PARTS = [
  { name: 'Agent E2', words: ['Agent E2'] },
  { name: 'the VCF vCommunity Adapter', words: ['VCF vCommunity Adapter'] },
  { name: 'PCM', words: ['Private Cloud Manager', 'PCM'] },
  { name: 'isvara.io', words: ['isvara.io'] },
  { name: 'the Private Cloud Workspace', words: ['Private Cloud Workspace'] },
]

/** The drawings the overview shows: [{ alt, file }] from its image lines, file being the name under images/. */
export function drawingsOf(text) {
  return [...text.matchAll(/!\[([^\]]*)\]\((?:\.\.\/)+images\/([^)\s]+)\)/g)].map((m) => ({ alt: m[1], file: m[2] }))
}

/** The sentences of one part in its own section (`### <name>`): what it does, sends and reads. */
export function partSections(text) {
  const out = {}
  const re = /^### (.+)$/gm
  const marks = [...text.matchAll(re)]
  marks.forEach((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].index : text.length
    const next = text.slice(m.index + m[0].length, end).split(/^## /m)[0]
    out[m[1].trim()] = next
  })
  return out
}

/** The spellings that name each part, for the check that a section names another part (R-CONTENT-023). */
const SPELLINGS = [
  ['Agent E2'],
  ['VCF vCommunity Adapter', 'the adapter'],
  ['Private Cloud Manager', 'PCM'],
  ['isvara.io', 'Isvara'],
  ['Private Cloud Workspace', 'the workspace'],
]

/** The sentences of a section: backticked text, link addresses and file names are removed, a run of three words or more that ends at . ? or ! counts. */
export function sentencesOf(section) {
  const clean = section
    .replace(/`[^`]*`/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/\b[\w-]+\.(?:md|svg|json|mjs|ts|tsx|py|yaml|png)\b/g, ' ')
    .replace(/\b(e|i)\.(g|e)\./gi, '$1$2')
    .replace(/\s+/g, ' ')
  return clean.split(/(?<=[.?!])(?:\s|$)/).filter((x) => x.trim().split(' ').length >= 3 && /[.?!]$/.test(x.trim()))
}

/** A part's section is prose: at least three sentences, no list item, the words "sends" and "reads", and the name of another part. */
export function checkSection(part, section) {
  const problems = []
  const body = section.replace(/<details>[\s\S]*?<\/details>/g, '').replace(/!\[[^\]]*\]\([^)]*\)/g, '')
  if (/^[ \t]*(?:[-*+]|\d+[.)]|\|)/m.test(body)) problems.push(`the section of ${part.name} holds a list item`)
  if (sentencesOf(body).length < 3) problems.push(`the section of ${part.name} has fewer than three sentences`)
  for (const w of ['sends', 'reads']) if (!new RegExp(`\\b${w}\\b`, 'i').test(body)) problems.push(`the section of ${part.name} lacks the word "${w}"`)
  const own = SPELLINGS.find((sp) => sp.some((x) => part.words.includes(x)))
  const others = SPELLINGS.filter((sp) => sp !== own).flat()
  if (!others.some((x) => body.toLowerCase().includes(x.toLowerCase()))) problems.push(`the section of ${part.name} names no other part`)
  return problems
}

/**
 * T-CONTENT-023a. Returns the problems, empty when the overview is whole.
 *   text    the overview's Markdown
 *   svgs    { 'parts.svg': text, ... } the drawings the pin holds
 */
export function checkOverview(text, svgs) {
  const problems = []
  for (const p of PARTS) {
    if (!p.words.some((w) => text.includes(w))) problems.push(`the overview does not name ${p.name}`)
  }
  const sections = partSections(text)
  const names = Object.keys(sections)
  for (const p of PARTS) {
    const at = names.find((n) => p.words.some((w) => n.includes(w)))
    if (!at) { problems.push(`the overview has no section for ${p.name}`); continue }
    problems.push(...checkSection(p, sections[at]))
  }
  const drawings = drawingsOf(text)
  if (!drawings.length) problems.push('the overview shows no drawing')
  for (const d of drawings) {
    if (!svgs[d.file]) problems.push(`the drawing ${d.file} is not in the pin`)
    const after = text.slice(text.indexOf(`images/${d.file}`))
    if (!/<details>\s*<summary>[^<]*<\/summary>/.test(after.slice(0, 400))) problems.push(`the drawing ${d.file} has no text under it`)
  }
  return problems
}

/** The arrows of the parts drawing, read from its text under the image: [{ from, to }]. */
export function arrowsOf(text) {
  return [...text.matchAll(/^- (The [A-Za-z ]+?) --> (The [A-Za-z ]+?): /gm)].map((m) => ({ from: m[1], to: m[2] }))
}

/**
 * The relationships of the parts drawing, as the author ruled (2026-12-06): the Workshop comes last and uses the Book, the
 * Site and the Demo; the Site also uses the Book directly. Returns the problems, empty when the arrows are right.
 */
export function checkPartsFlow(text) {
  const problems = []
  const arrows = arrowsOf(text)
  const has = (from, to) => arrows.some((a) => a.from === from && a.to === to)
  for (const from of ['The Book', 'The Site', 'The Demo']) if (!has(from, 'The Workshop')) problems.push(`the drawing has no arrow from ${from} to The Workshop`)
  const intoWorkshop = arrows.filter((a) => a.to === 'The Workshop').map((a) => a.from)
  for (const f of intoWorkshop) if (!['The Book', 'The Site', 'The Demo'].includes(f)) problems.push(`the drawing has an arrow from ${f} to The Workshop, which the author did not rule`)
  if (arrows.some((a) => a.from === 'The Workshop')) problems.push('the drawing has an arrow out of The Workshop, which comes last')
  if (!has('The Book', 'The Site')) problems.push('the drawing has no arrow from The Book to The Site')
  return problems
}

/**
 * The copied files against the pin, and the built page against it.
 *   pin     { workspace path: sha256 }
 *   site    { workspace path: sha256 of the site's copy }
 *   page    the sha256 the built /concept page declares, or undefined
 */
export function checkConcept({ pin, site, page }) {
  const problems = []
  for (const f of Object.keys(pin)) {
    if (!(f in site)) problems.push(`the site lacks ${f}, which the pin has`)
    else if (site[f] !== pin[f]) problems.push(`${f} on the site differs from the pin`)
  }
  for (const f of Object.keys(site)) if (!(f in pin)) problems.push(`the site has ${f}, which the pin lacks`)
  if (page !== undefined && page !== pin['spec/concept.md']) problems.push('the text of the /concept page differs from the pinned overview')
  return problems
}
