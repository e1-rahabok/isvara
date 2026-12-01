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
    for (const label of ['Does:', 'Sends:', 'Reads:']) {
      if (!sections[at].includes(label)) problems.push(`the section of ${p.name} lacks "${label}"`)
    }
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
