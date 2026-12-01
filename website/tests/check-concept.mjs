// Fails when the site's copy of the overview of the whole product differs from the pin, when the pinned overview lacks a
// part, or when the built page shows other text (R-CONTENT-023, T-CONTENT-023a).
//
//   node tests/check-concept.mjs            fixtures, then the copied files against book/concept/pin.json
//   node tests/check-concept.mjs --built    also the built page in .next, run after `next build`
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { FILES, PARTS, checkConcept, checkOverview } from '../site-logic/concept/concept.mjs'

const sha = (b) => createHash('sha256').update(b).digest('hex')
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }

// Fixtures: an overview that is whole passes; one without a part fails and names it.
const section = (name) => `### ${name}\n\n- Does: x\n- Sends: y\n- Reads: z\n`
const whole = ['Agent E2', 'The VCF vCommunity Adapter', 'Private Cloud Manager (PCM)', 'isvara.io', 'The Private Cloud Workspace'].map(section).join('\n')
  + '\n![A drawing](../images/parts.svg)\n\n<details>\n<summary>Text of the diagram</summary>\n\nx\n\n</details>\n'
const svgs = { 'parts.svg': '<svg/>' }
expect(checkOverview(whole, svgs).length === 0, 'fixture: a whole overview passes')
const noPcm = whole.replaceAll('Private Cloud Manager (PCM)', 'Something else').replaceAll('PCM', 'x')
const lacking = checkOverview(noPcm, svgs)
expect(lacking.some((p) => /PCM/.test(p)), 'fixture: an overview without the PCM fails and names it')
expect(checkOverview(whole.replace('- Sends: y', '- x'), svgs).some((p) => /Sends:/.test(p)), 'fixture: a part without what it sends fails')
expect(checkOverview(whole, {}).some((p) => /not in the pin/.test(p)), 'fixture: a drawing that is not in the pin fails')
expect(checkOverview(whole.replace(/<details>[\s\S]*<\/details>/, ''), svgs).some((p) => /no text under it/.test(p)), 'fixture: a drawing without its text fails')
expect(checkConcept({ pin: { a: '1' }, site: { a: '2' } }).length === 1, 'fixture: a copy that differs fails')
expect(checkConcept({ pin: { 'spec/concept.md': '1' }, site: { 'spec/concept.md': '1' }, page: '2' }).length === 1, 'fixture: a page whose text differs fails')

// The real pin.
const pin = JSON.parse(readFileSync('book/concept/pin.json', 'utf8')).files
const site = {}
for (const [workspacePath, copy] of Object.entries(FILES)) if (existsSync(copy)) site[workspacePath] = sha(readFileSync(copy))
problems.push(...checkConcept({ pin, site }))
const svgCopies = Object.fromEntries(Object.entries(FILES).filter(([f]) => f.endsWith('.svg')).map(([f, c]) => [f.replace('images/', ''), existsSync(c) ? readFileSync(c, 'utf8') : '']))
const text = existsSync(FILES['spec/concept.md']) ? readFileSync(FILES['spec/concept.md'], 'utf8') : ''
problems.push(...checkOverview(text, svgCopies))

let built
if (process.argv.includes('--built')) {
  const file = '.next/server/app/concept.html'
  if (!existsSync(file)) problems.push('no built page /concept')
  else {
    const m = /data-source-sha256="([0-9a-f]{64})"/.exec(readFileSync(file, 'utf8'))
    if (!m) problems.push('the built page /concept does not declare the text it shows')
    else problems.push(...checkConcept({ pin, site, page: m[1] }))
    built = true
  }
}

for (const p of problems) console.error(`FAIL ${p}`)
console.log(problems.length ? `${problems.length} problem(s)` : `check:concept: the overview names the ${PARTS.length} parts and matches the pin${built ? ', and the built page shows it' : ''}`)
process.exit(problems.length ? 1 : 0)
