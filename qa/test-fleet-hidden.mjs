// Test of the hidden Fleet Console (R-TOOL-007):
//   T-TOOL-007a  the health check's pages have no link to /fleet; with BASE_URL, /fleet answers 404
//   T-TOOL-007b  with BASE_URL, /fleet-console/index.html and its script answer 404
// Run: node ../../qa/test-fleet-hidden.mjs      BASE_URL=http://localhost:3000 node ../../qa/test-fleet-hidden.mjs
import { readFileSync } from 'node:fs'
const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
for (const f of ['user-interface/screens/HealthCheck.tsx', 'user-interface/screens/HealthCheckReport.tsx']) {
  expect(!/\/fleet/i.test(readFileSync(f, 'utf8')), `007a: ${f} still names /fleet`)
}
const mw = readFileSync('middleware.ts', 'utf8')
expect(mw.includes("'/fleet'") && mw.includes("'/fleet-console/'") && mw.includes('status: 404'), '007a/007b: the middleware answers 404 for /fleet and /fleet-console')
const base = process.env.BASE_URL
if (base) {
  for (const p of ['/fleet', '/fleet-console/index.html', '/fleet-console/xlsx.full.min.js']) {
    const r = await fetch(`${base}${p}`)
    expect(r.status === 404, `${p} answers ${r.status}, not 404`)
  }
} else console.log('fleet hidden: page checks need BASE_URL, not run')
if (problems.length) { console.error(problems.join('\n')); process.exit(1) }
console.log('fleet hidden: all checks passed')
