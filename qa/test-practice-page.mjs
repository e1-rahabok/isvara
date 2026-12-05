// Test of the Practice page (R-PRACTICE-001):
//   T-PRACTICE-001a  /practice offers the quiz, the mastery map, today's question, the quiz of the week and the 2am game as five links, and each link resolves.
// Run with a running site: BASE_URL=http://localhost:3000 node ../../qa/test-practice-page.mjs
const base = process.env.BASE_URL
if (!base) { console.log('practice page: BASE_URL not set, not run'); process.exit(0) }
const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const res = await fetch(`${base}/practice`)
expect(res.status === 200, `/practice answers ${res.status}`)
const html = await res.text()
const wanted = ['/practice/quiz', '/practice/mastery', '/practice/daily', '/practice/week', '/2am']
for (const href of wanted) {
  expect(html.includes(`href="${href}"`), `/practice has no link to ${href}`)
  const r = await fetch(`${base}${href}`)
  expect(r.status === 200, `${href} answers ${r.status}`)
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log('practice page: all checks passed')
