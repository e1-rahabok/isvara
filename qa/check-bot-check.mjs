// T-PROTECT-002c: the only bot check is Vercel BotID. No other provider and no secret of ours appears outside the specification files, and the Ask
// route reaches BotID's server check.
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
const out = (() => { try { return execFileSync('git', ['grep', '-n', '-i', '-E', 'turnstile|recaptcha|hcaptcha|BOT_CHECK', '--', '..', ':!../../requirements', ':!../../design/design-directions.md', ':!../../design/directions', ':!../../design/visitor-experience.md', ':!../../design/wireframes', ':!../../qa/check-bot-check.mjs', ':!package-lock.json', ':!../package-lock.json'], { encoding: 'utf8' }) } catch { return '' } })()
let bad = 0
if (out.trim()) { bad++; console.error('FAIL 002c: another bot check or a bot-check secret is named:\n' + out) }
const guard = readFileSync(new URL('../build/website/site-logic/answering/askGuard.ts', import.meta.url), 'utf8')
const route = readFileSync(new URL('../build/website/app/api/ask/route.ts', import.meta.url), 'utf8') + readFileSync(new URL('../build/website/site-logic/answering/askDeps.ts', import.meta.url), 'utf8')
const client = readFileSync(new URL('../build/website/instrumentation-client.ts', import.meta.url), 'utf8')
if (!/initBotId\(\{ protect: \[\{ path: '\/api\/ask'/.test(client)) { bad++; console.error('FAIL 002c: the browser does not start BotID for the Ask route') }
if (!/checkBotId/.test(guard) || !/botid\/server/.test(guard)) { bad++; console.error("FAIL 002c: the guard does not call BotID's server check") }
if (!/guardQuestion/.test(route)) { bad++; console.error('FAIL 002c: the Ask route does not use the guard') }
if (bad) process.exit(1)
console.log("check:bot-check: BotID is the only bot check, no secret of ours, and the Ask route calls its server check")
