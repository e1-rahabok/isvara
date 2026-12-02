// Fails when the site's copy of the overview of the whole product differs from the pin, when the pinned overview lacks a
// part, when a part's section is a list or lacks "sends", "reads" or the name of another part, or when the built page shows other text (R-CONTENT-023, T-CONTENT-023a).
//
//   node tests/check-concept.mjs            fixtures, then the copied files against book/concept/pin.json
//   node tests/check-concept.mjs --built    also the built page in .next, run after `next build`
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { FILES, PARTS, checkConcept, checkOverview } from '../site-logic/concept/concept.mjs'

const sha = (b) => createHash('sha256').update(b).digest('hex')
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }

// Fixtures: an overview that is whole passes; one that breaks a rule fails and names the part and the missing item.
const OTHER = { 'Agent E2': 'PCM', 'The VCF vCommunity Adapter': 'Agent E2', 'Private Cloud Manager (PCM)': 'the adapter', 'isvara.io': 'Agent E2', 'The Private Cloud Workspace': 'the adapter' }
const prose = (name, extra = '') => `### ${name}\n\nThis part answers questions about the cloud. It sends its answers to ${OTHER[name]}. It reads the files it is given. ${extra}\n`
const NAMES = Object.keys(OTHER)
const build = (over = {}) => NAMES.map((n) => over[n] ?? prose(n)).join('\n')
const tail = '\n![A drawing](../images/parts.svg)\n\n<details>\n<summary>Text of the diagram</summary>\n\nx\n\n</details>\n'
const svgs = { 'parts.svg': '<svg/>' }
const whole = build() + tail
const failsOn = (text, re, what) => expect(checkOverview(text, svgs).some((p) => re.test(p)), what)
expect(checkOverview(whole, svgs).length === 0, `fixture: a whole overview passes (${checkOverview(whole, svgs)})`)
const noPcm = whole.replaceAll('Private Cloud Manager (PCM)', 'Something else').replaceAll('PCM', 'x')
failsOn(noPcm, /PCM/, 'fixture: an overview without the PCM fails and names it')
const asList = '### Agent E2\n\n- This part answers questions about the cloud.\n- It sends its answers to PCM.\n- It reads the files it is given.\n'
failsOn(build({ 'Agent E2': asList }) + tail, /Agent E2.*list item/, 'fixture: a part written as a dashed list fails and names it')
expect(checkOverview(build({ 'Agent E2': asList.replace(/^- /gm, '') }) + tail, svgs).length === 0, 'fixture: the same three sentences in plain lines pass')
failsOn(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud. It reads the files it is given from PCM.\n' }) + tail, /Agent E2.*"sends"/, 'fixture: a part without "sends" fails and names the word')
failsOn(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud. It sends answers to PCM.\n' }) + tail, /Agent E2.*"reads"/, 'fixture: a part without "reads" fails and names the word')
failsOn(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud. It sends answers out. It reads the files it is given.\n' }) + tail, /Agent E2.*no other part/, 'fixture: a part that names only itself fails')
expect(checkOverview(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud. It sends answers to the adapter. It reads the files it is given.\n' }) + tail, svgs).length === 0, 'fixture: "the adapter" counts as naming another part')
failsOn(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud. It sends answers to PCM.\n' }) + tail, /Agent E2.*2 sentence/, 'fixture: two sentences fail')
// The rules of the count, one plant each.
const two = '### Agent E2\n\nIt answers e.g. questions about the cloud and sends answers to PCM. It reads `agent-e2.md` and more.\n'
failsOn(build({ 'Agent E2': two }) + tail, /Agent E2.*2 sentence|1 sentence/, 'fixture: an "e.g." and a backticked file name between two sentences do not make a third')
expect(checkOverview(build({ 'Agent E2': two + 'It also holds the definitions of the measures.\n' }) + tail, svgs).length === 0, 'fixture: the same section with a third sentence passes')
expect(checkOverview(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud. It SENDS answers to PCM. It reads the files it is given.\n' }) + tail, svgs).length === 0, 'fixture: "SENDS" in capitals passes')
failsOn(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud. The sender of answers is PCM. It reads the files it is given.\n' }) + tail, /Agent E2.*"sends"/, 'fixture: "sender" does not count as "sends"')
failsOn(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud. It sends answers. It reads the files it is given. Agent E2 holds them.\n' }) + tail, /Agent E2.*no other part/, 'fixture: a section that names only its own part fails')
failsOn(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud.\n1) It sends answers to PCM.\nIt reads the files it is given.\n' }) + tail, /Agent E2.*list item/, 'fixture: a "1)" line fails')
failsOn(build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud.\n  - It sends answers to PCM.\nIt reads the files it is given.\n' }) + tail, /Agent E2.*list item/, 'fixture: an indented dash fails')
const moved = whole.replace(prose('Agent E2'), '### Agent E2\n\n').replace(prose('The VCF vCommunity Adapter'), prose('The VCF vCommunity Adapter') + prose('Agent E2').split('\n').slice(2).join('\n'))
failsOn(moved, /Agent E2.*sentence|Agent E2.*"sends"/, 'fixture: a part\'s text under the next part\'s heading is not counted for it')
const deeper = build({ 'Agent E2': '### Agent E2\n\nIt answers questions about the cloud.\n\n#### More\n\nIt sends answers to PCM. It reads the files it is given.\n' }) + tail
failsOn(deeper, /Agent E2/, 'fixture: the text of a deeper heading is not counted')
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
