// T-WS-028b: the health address answers `ask: closed` with the day's spend when the daily ceiling is reached, `kill: true`
// when the kill switch is on, and `ok` with both open otherwise; none of it makes a model call or a network call.
import { readFileSync } from 'node:fs'
import { healthReport, DEFAULT_CEILING_USD } from '../build/website/site-logic/answering/health.mjs'

let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }
let calls = 0
globalThis.fetch = async () => { calls++; throw new Error('no network call allowed') }

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)
expect(same(healthReport({ env: {}, spend: 0 }), { ok: true, ask: 'open', kill: false }), 'open and no switch: ' + JSON.stringify(healthReport({ env: {}, spend: 0 })))
expect(same(healthReport({ env: {}, spend: 1.64 }), { ok: true, ask: 'open', kill: false }), 'spend just under the ceiling must stay open')

{ // the ceiling reached: closed, with the day's spend
  const r = healthReport({ env: {}, spend: DEFAULT_CEILING_USD })
  expect(r.ask === 'closed' && r.kill === false && r.spend_usd === 1.65 && r.ok === true, 'ceiling reached: ' + JSON.stringify(r))
  const o = healthReport({ env: { ASK_DAILY_CEILING_USD: '3' }, spend: 2.5 })
  expect(o.ask === 'open', 'a ceiling set to 3 with 2.5 spent must stay open')
  const c = healthReport({ env: { ASK_DAILY_CEILING_USD: '3' }, spend: 3.004 })
  expect(c.ask === 'closed' && c.spend_usd === 3, 'a ceiling set to 3 with 3.004 spent must close: ' + JSON.stringify(c))
}

for (const v of ['true', 'TRUE', '1', 'on']) { // the kill switch
  const r = healthReport({ env: { ASK_KILL_SWITCH: v }, spend: 0 })
  expect(r.kill === true && r.ask === 'closed' && r.ok === true, `kill switch "${v}": ` + JSON.stringify(r))
}
for (const v of ['', 'false', '0', 'off', undefined]) {
  expect(healthReport({ env: { ASK_KILL_SWITCH: v } }).kill === false, `kill switch "${v}" must read false`)
}
expect(healthReport({ env: { ASK_DAILY_CEILING_USD: 'junk' }, spend: 1.7 }).ask === 'closed', 'a bad ceiling setting must fall back to the default')

// The route and the module reach no model, no Agent E2 and no store.
for (const f of ['../build/website/app/health/route.ts', '../build/website/site-logic/answering/health.mjs']) {
  const src = readFileSync(new URL(f, import.meta.url), 'utf8')
  const banned = /from ['"][^'"]*(model|prompt|tools|chat|redis|blob|ai)['"]|@ai-sdk|gateway|fetch\(|redis|put\(/i
  const hit = src.split('\n').filter((l) => !l.trim().startsWith('//') && banned.test(l))
  expect(hit.length === 0, `${f} reaches a model or a store: ${hit.join(' | ')}`)
}
expect(calls === 0, 'a network call was made')

if (bad) { console.error(`test-health: ${bad} failure(s)`); process.exit(1) }
console.log('test-health: ok')
