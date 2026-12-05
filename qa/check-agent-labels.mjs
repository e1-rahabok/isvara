// T-CONTENT-027a (R-CONTENT-027): no page presents Agent E2 or an advisor as the speaker of its content.
// The phrases are the list `speaker_phrases` of the workspace's writing/flagged-phrases.yaml. The check reads them from a
// clone of the workspace, then searches the code that makes the visible text (user-interface, app, site-logic; comments
// skipped), and with --built the text of the built pages.
// Run: node ../../qa/check-agent-labels.mjs [<workspace clone> [ref]] [--built]   (from build/website/)
//   with no clone it reads the sibling folder ../../private-cloud-workspace.
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const args = process.argv.slice(2).filter((a) => !a.startsWith('--'))
const built = process.argv.includes('--built')
const clone = args[0] ?? path.resolve('../../../private-cloud-workspace')
const ref = args[1]
const FILE = 'writing/flagged-phrases.yaml'
let yaml
try {
  yaml = ref ? execFileSync('git', ['-C', clone, 'show', `${ref}:${FILE}`], { encoding: 'utf8' }) : readFileSync(path.join(clone, FILE), 'utf8')
} catch {
  console.error(`check:agent-labels: cannot read ${FILE} in ${clone}${ref ? ' at ' + ref : ''}`)
  process.exit(2)
}

/** The keys of the section `speaker_phrases`: '<regex>': '<replacement>', the quote of a key doubled inside it. */
function speakerPatterns(text) {
  const out = []
  let on = false
  for (const line of text.split('\n')) {
    if (/^\S/.test(line)) on = line.startsWith('speaker_phrases:')
    if (!on) continue
    const m = line.match(/^\s+'((?:[^']|'')*)':/)
    if (m) out.push(new RegExp(m[1].replace(/''/g, "'").replace(/^\(\?i\)/, ''), 'i'))
  }
  return out
}
const PATTERNS = speakerPatterns(yaml)
if (PATTERNS.length < 3) { console.error('check:agent-labels: speaker_phrases holds fewer than 3 patterns'); process.exit(2) }

const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = path.join(d, n)
  return statSync(p).isDirectory() ? walk(p) : [p]
})
let failed = 0
const hit = (where, re, text) => { console.log(`FAIL ${where} ${re}: ${text.trim().slice(0, 120)}`); failed++ }

for (const f of ['user-interface', 'app', 'site-logic'].flatMap(walk).filter((p) => /\.(tsx|ts|mjs|txt)$/.test(p))) {
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return
    for (const re of PATTERNS) if (re.test(line)) hit(`${f}:${i + 1}`, re, line)
  })
}

const bp = readFileSync('user-interface/tools/DashboardBlueprint.tsx', 'utf8')
if (!bp.includes('Dashboards for {p.name}')) { console.log('FAIL the blueprint heading is not "Dashboards for" and the persona name'); failed++ }

if (built) {
  const pages = existsSync('.next/server/app') ? walk('.next/server/app').filter((p) => p.endsWith('.html')) : []
  if (!pages.length) { console.log('FAIL --built found no built page in .next/server/app'); failed++ }
  // Out of scope, as in R-WS-039: the Book (/read, /learn, /guide, /week), the tutorial (/how-its-built), the overview of /concept and the
  // knowledge files (/knowledge) are the author's or a pinned text.
  const OUT = /\.next\/server\/app\/(read|learn|guide|week|how-its-built|concept|knowledge)(\/|\.html)/
  for (const f of pages.filter((p) => !OUT.test(p))) {
    const text = readFileSync(f, 'utf8').replace(/<(script|style)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ')
    for (const re of PATTERNS) { const m = text.match(re); if (m) hit(f, re, text.slice(Math.max(0, m.index - 40), m.index + 80)) }
  }
}
console.log(failed ? `${failed} place(s) present Agent E2 or an advisor as the speaker` : `ok   no ${built ? 'page code or built page' : 'page code'} presents Agent E2 or an advisor as the speaker (${PATTERNS.length} patterns)`)
process.exit(failed ? 1 : 0)
