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

/**
 * The text of each heading of the overview (R-CONTENT-023): the lines under it up to the next heading of the same or a
 * higher level. The heading line, the image lines, a `<details>` block and the text of a deeper heading under it are not
 * part of it. Returns { heading text: lines }.
 */
export function partSections(text) {
  const out = {}
  const lines = text.split('\n')
  let inDetails = false
  const heads = []
  lines.forEach((l, i) => {
    if (/^<details>/.test(l)) inDetails = true
    if (!inDetails) { const m = /^(#{1,6})\s+(.+?)\s*$/.exec(l); if (m) heads.push({ at: i, level: m[1].length, name: m[2] }) }
    if (/^<\/details>/.test(l)) inDetails = false
  })
  heads.forEach((h, k) => {
    const own = []
    let deeper = false
    let hidden = false
    for (let i = h.at + 1; i < lines.length; i++) {
      const next = heads.find((x) => x.at === i)
      if (next) { if (next.level <= h.level) break; deeper = true; continue }
      if (/^<details>/.test(lines[i])) hidden = true
      if (!hidden && !deeper && !/^!\[/.test(lines[i])) own.push(lines[i])
      if (/^<\/details>/.test(lines[i])) hidden = false
    }
    if (k >= 0) out[h.name] = own
  })
  return out
}

/** How each part is spelled in a sentence, in any case and as a whole phrase (R-CONTENT-023). */
const SPELLINGS = {
  'Agent E2': ['Agent E2'],
  'the VCF vCommunity Adapter': ['VCF vCommunity Adapter', 'the adapter'],
  PCM: ['Private Cloud Manager', 'PCM'],
  'isvara.io': ['isvara.io', 'Isvara'],
  'the Private Cloud Workspace': ['Private Cloud Workspace', 'the workspace'],
}
const escape = (w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const spelled = (w) => new RegExp(`(?<![\\w.])${escape(w)}(?![\\w])`, 'i')

/** A list item: after any indentation, a dash, an asterisk, a plus sign, a number with a full stop or a closing bracket, or a vertical bar. */
export const isListItem = (line) => /^[ \t]*([-*+]|\d+[.)]|\|)/.test(line)

/** The sentences of a section's text: runs of at least three words that end at a full stop, a question mark or an exclamation mark. */
export function sentencesOf(lines) {
  const text = lines.join(' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/\]\([^)]*\)/g, ']')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/\b[\w-]+\.(md|svg|json|ya?ml|py|mjs|tsx?|png|pdf|csv|xlsx|docx)\b/gi, ' ')
  const out = []
  let start = 0
  for (let i = 0; i < text.length; i++) {
    const c = text[i]
    if (c !== '.' && c !== '?' && c !== '!') continue
    if (i + 1 < text.length && !/\s/.test(text[i + 1])) continue
    if (c === '.') {
      const before = /(\S+)$/.exec(text.slice(start, i))?.[1]?.toLowerCase().replace(/^[("'“]+/, '')
      if (before && ['e.g', 'i.e', 'etc', 'vs'].includes(before)) continue
      const after = /^\s*(\S)/.exec(text.slice(i + 1))?.[1]
      if (after && /[a-z0-9]/.test(after)) continue
    }
    const run = text.slice(start, i)
    if (run.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length >= 3) out.push(run.trim())
    start = i + 1
  }
  return out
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
    const lines = sections[at]
    const body = lines.join('\n')
    const items = lines.filter(isListItem)
    if (items.length) problems.push(`the section of ${p.name} holds ${items.length} list item(s): it is written in plain sentences`)
    const n = sentencesOf(lines).length
    if (n < 3) problems.push(`the section of ${p.name} holds ${n} sentence(s), and needs at least three`)
    for (const word of ['sends', 'reads']) {
      if (!new RegExp(`(?<![\\w])${word}(?![\\w])`, 'i').test(body)) problems.push(`the section of ${p.name} lacks the word "${word}"`)
    }
    const others = Object.entries(SPELLINGS).filter(([name]) => name !== p.name).flatMap(([, ws]) => ws)
    if (!others.some((w) => spelled(w).test(body))) problems.push(`the section of ${p.name} names no other part`)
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
