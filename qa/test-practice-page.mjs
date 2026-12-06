// Test of the Practice page (R-PRACTICE-001):
//   T-PRACTICE-001a  /practice offers the quiz, the mastery map, the quiz of the week and the 2am game as four links, and each link resolves; the old daily question address leads to the quiz of the week.
// Run with a running site: BASE_URL=http://localhost:3000 node ../../qa/test-practice-page.mjs
const base = process.env.BASE_URL
if (!base) { console.log('practice page: BASE_URL not set, not run'); process.exit(0) }
const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const res = await fetch(`${base}/practice`)
expect(res.status === 200, `/practice answers ${res.status}`)
const html = await res.text()
const wanted = ['/practice/quiz', '/practice/mastery', '/practice/week', '/2am']
for (const href of wanted) {
  expect(html.includes(`href="${href}"`), `/practice has no link to ${href}`)
  const r = await fetch(`${base}${href}`)
  expect(r.status === 200, `${href} answers ${r.status}`)
}
expect(!html.includes('href="/practice/daily"'), '/practice still links to the daily question')
const old = await fetch(`${base}/practice/daily`, { redirect: 'manual' })
expect(old.status === 308 && (old.headers.get('location') ?? '').endsWith('/practice/week'), `/practice/daily answers ${old.status} to ${old.headers.get('location')}, not a permanent redirect to /practice/week`)
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log('practice page: all checks passed')
