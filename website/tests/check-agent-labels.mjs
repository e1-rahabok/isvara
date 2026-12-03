// T-CONTENT-027a (R-CONTENT-027): no page code names Agent E2 as the speaker of its content.
// Reads the visible-text sources (user-interface, app, site-logic) and fails on a heading, label or sentence
// that makes Agent E2 say, know, recommend or advise. The pattern list is the one in flagged-phrases.yaml
// (page_phrases), copied here until the page check of R-WS-039 reads that file.
// Run: node tests/check-agent-labels.mjs   (from website/)
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const PATTERNS = [
  /\b(what|how|where) agent e2 (says|thinks|knows|recommends|advises|suggests)\b/i,
  /\bagent e2 (recommends|advises|suggests|thinks|believes)\b/i,
  /\bagent e2 (file|’s files|'s files)\b/i,
  /\bthe (operations )?advisor behind\b/i,
]
const ROOTS = ['user-interface', 'app', 'site-logic']
const walk = (d) => readdirSync(d).flatMap((n) => {
  const p = path.join(d, n)
  return statSync(p).isDirectory() ? walk(p) : /\.(tsx|ts|mjs|txt)$/.test(n) ? [p] : []
})
let failed = 0
for (const f of ROOTS.flatMap(walk)) {
  readFileSync(f, 'utf8').split('\n').forEach((line, i) => {
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return
    for (const re of PATTERNS) if (re.test(line)) { console.log(`FAIL ${f}:${i + 1} ${re}`); failed++ }
  })
}
const bp = readFileSync('user-interface/tools/DashboardBlueprint.tsx', 'utf8')
if (!bp.includes('Dashboards for {p.name}')) { console.log('FAIL the blueprint heading is not "Dashboards for" and the persona name'); failed++ }
console.log(failed ? `${failed} label(s) name Agent E2 as the speaker` : 'ok   no page code names Agent E2 as the speaker')
process.exit(failed ? 1 : 0)
