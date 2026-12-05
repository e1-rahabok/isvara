// T-PROTECT-011a (R-PROTECT-011): the file /.well-known/security.txt holds Contact, Expires and Canonical (RFC 9116).
//   node ../../qa/check-security-txt.mjs                              the fixtures and the route's own text
//   BASE_URL=http://localhost:3000 node ../../qa/check-security-txt.mjs   also the served file
// Expires must lie in the future and less than one year ahead.
import { readFileSync } from 'node:fs'

/** Problems of a security.txt text at the moment `now`. */
export function check(text, now = Date.now()) {
  const problems = []
  const field = (n) => text.match(new RegExp(`^${n}:\\s*(\\S.*)$`, 'm'))?.[1]
  if (!field('Contact')) problems.push('no Contact line')
  if (!field('Canonical')) problems.push('no Canonical line')
  const e = field('Expires')
  const t = e ? Date.parse(e) : NaN
  if (!e || Number.isNaN(t)) problems.push('no readable Expires line')
  else if (t <= now) problems.push('Expires is in the past')
  else if (t - now >= 365 * 86_400_000) problems.push('Expires is a year or more ahead')
  return problems
}

const day = 86_400_000
const now = Date.parse('2026-12-03T00:00:00Z')
const iso = (d) => new Date(now + d * day).toISOString()
const good = `Contact: https://x/y\nExpires: ${iso(100)}\nCanonical: https://x/.well-known/security.txt\n`
const fails = []
const want = (name, text, expect) => { const got = check(text, now); if (expect === null ? got.length : !got.some((p) => p.includes(expect))) fails.push(`fixture "${name}": ${JSON.stringify(got)}`) }
want('good file', good, null)
want('no Contact', good.replace('Contact', 'X'), 'Contact')
want('no Canonical', good.replace('Canonical', 'X'), 'Canonical')
want('Expires in the past', good.replace(iso(100), iso(-1)), 'past')
want('Expires a year ahead', good.replace(iso(100), iso(366)), 'year')
want('no Expires', good.replace('Expires', 'X'), 'Expires')

// The route's own text, at the same fields.
const src = readFileSync(new URL('../build/website/app/.well-known/security.txt/route.ts', import.meta.url), 'utf8')
for (const f of ['Contact:', 'Expires:', 'Canonical:']) if (!src.includes(f)) fails.push(`the route does not write ${f}`)
const days = Number(src.match(/const DAYS = (\d+)/)?.[1])
if (!(days > 0 && days < 365)) fails.push(`the route's DAYS is ${days}, not under one year`)

const base = process.env.BASE_URL
if (base) {
  const r = await fetch(`${base}/.well-known/security.txt`)
  if (r.status !== 200) fails.push(`served file answers ${r.status}`)
  else for (const p of check(await r.text())) fails.push(`served file: ${p}`)
  // T-PROTECT-011b: the About page (/team) holds the privacy sentence, and the visit sets no cookie.
  const t = await fetch(`${base}/team`)
  if (!(await t.text()).includes('sets no cookie')) fails.push('/team does not hold the privacy sentence')
  if (t.headers.get('set-cookie')) fails.push('/team sets a cookie')
}
if (fails.length) { console.error(fails.map((f) => `FAIL ${f}`).join('\n')); process.exit(1) }
console.log(`check:security-txt: passes${base ? ' (fixtures and the served file)' : ' (fixtures; no BASE_URL, the served file is not checked)'}`)
