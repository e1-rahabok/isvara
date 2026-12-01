// The checks before a question reaches Agent E2: the bot check and the hidden field (T-PROTECT-002a), the filter,
// the hour limit (T-PROTECT-003a) and the day limit with a moved clock (T-PROTECT-003b). A stub Agent E2 records
// each call that gets past the guard; a refused question must leave it at zero.
import { guardQuestion, firstStep, makeLimiter, memoryStore, LIMITS, REPLIES } from '../site-logic/answering/protection.mjs'

let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }

let clock = Date.UTC(2026, 11, 1, 8, 0, 0)
const req = (ip = '10.20.0.1') => new Request('http://x/api/chat', { headers: { 'x-forwarded-for': ip } })

// `person` stands for BotID's answer: true for a person, false for a bot.
function rig({ bot = true, person = true } = {}) {
  const stub = { calls: 0 }
  const deps = { limiter: makeLimiter({ now: () => clock, store: memoryStore() }), verify: bot ? async () => person : undefined, now: () => clock }
  const ask = async (text, o = {}) => {
    const r = await guardQuestion(req(o.ip), { text, earlier: o.earlier ?? [], first: o.first ?? true, hidden: o.hidden }, deps)
    if (r === null) stub.calls++
    return r
  }
  return { stub, ask }
}

{ // 002a: a request BotID calls a bot and a filled hidden field are each refused; the stub sees nothing
  const bot = rig({ person: false })
  let r = await bot.ask('How is CPU ready measured?')
  expect(r?.status === 403, '002a: a request the bot check failed gave ' + r?.status)
  const t = rig()
  r = await t.ask('How is CPU ready measured?', { hidden: 'http://spam' })
  expect(r?.status === 403, '002a: a filled hidden field gave ' + r?.status)
  expect(bot.stub.calls === 0 && t.stub.calls === 0, '002a: Agent E2 was called after a refusal')
  const ok = await t.ask('How is CPU ready measured?')
  expect(ok === null && t.stub.calls === 1, '002a: a person\'s first question did not pass')
  const later = await bot.ask('And memory?', { first: false })
  expect(later === null, '002a: the bot check ran on a later question')
}

{ // the filter: each kind gets its fixed reply and the stub sees nothing
  const { stub, ask } = rig({ bot: false })
  const cases = [['', REPLIES.empty], ['  ', REPLIES.empty], ['a?', REPLIES.short], ['12345', REPLIES.short], ['x'.repeat(LIMITS.maxChars + 1), REPLIES.long]]
  for (const [text, want] of cases) {
    const r = await ask(text)
    expect(r?.status === 200 && (await r.json()).reply === want, `filter: "${text.slice(0, 8)}" did not get its fixed reply`)
  }
  const rep = await ask('what is cpu ready', { earlier: ['What is CPU ready', 'what is cpu ready'] })
  expect(rep && (await rep.json()).reply === REPLIES.repeated, 'filter: a question repeated 3 times in a row passed')
  expect(stub.calls === 0, 'filter: Agent E2 was called after a filtered question')
  expect((await ask('what is cpu ready', { earlier: ['What is CPU ready', 'something else'] })) === null, 'filter: a question not repeated 3 times was filtered')
}

{ // 003a: the 11th question in an hour is refused
  const { stub, ask } = rig({ bot: false })
  for (let i = 1; i <= LIMITS.perHour; i++) { clock += 60_000; expect((await ask(`question number ${i} about cpu`)) === null, `003a: question ${i} was refused`) }
  const r = await ask('question number 11 about cpu')
  const body = r ? await r.json() : null
  expect(r?.status === 429 && body.scope === 'hour' && /minute/.test(body.error) && body.retryAt, '003a: the 11th question was not refused with the time it lifts')
  expect(stub.calls === LIMITS.perHour, '003a: the stub saw ' + stub.calls + ' calls')
  expect((await ask('question from another address', { ip: '10.20.0.2' })) === null, '003a: a second address was limited by the first')
}

{ // 003b: the 31st question in a day is refused though each hour stayed under 10; the next is answered after the stated time
  const { stub, ask } = rig({ bot: false })
  let refusedAt = null
  for (let i = 1; i <= LIMITS.perDay + 1; i++) {
    clock += 23 * 60_000 // 23 minutes apart: under 10 in any hour, 31 within 12 hours
    const r = await ask(`question number ${i} about memory`)
    if (r) { refusedAt = { i, body: await r.json(), status: r.status }; break }
  }
  expect(refusedAt?.i === LIMITS.perDay + 1 && refusedAt.status === 429 && refusedAt.body.scope === 'day', '003b: the 31st question was not refused for the day: ' + JSON.stringify(refusedAt && { i: refusedAt.i, s: refusedAt.status, sc: refusedAt.body?.scope }))
  const lift = new Date(refusedAt.body.retryAt).getTime()
  clock = lift - 1000
  expect((await ask('asked a second early')) !== null, '003b: answered before the stated time')
  clock = lift + 1000
  expect((await ask('asked after the stated time')) === null, '003b: refused after the stated time')
  expect(stub.calls === LIMITS.perDay + 1, '003b: the stub saw ' + stub.calls + ' calls, not ' + (LIMITS.perDay + 1))
}

{ // 001b: the rule's setting kept in the repository says 60 a minute per address
  const { readFileSync } = await import('node:fs')
  const f = JSON.parse(readFileSync(new URL('../vercel-firewall.json', import.meta.url), 'utf8')).rule
  expect(f.limit === 60 && f.windowSeconds === 60 && f.keys.join() === 'ip', '001b: the firewall setting file is not 60 a minute per address')
  expect(['/ask', '/api/ask', '/api/chat'].every((x) => f.paths.includes(x)), '001b: the firewall setting file leaves out an Ask path')
}

{ // T-ASK-010b: after 10 questions in an hour a sample still answers, the limit counters do not move, and the 11th typed question is refused
  const { stub, ask } = rig({ bot: false })
  const sample = (q) => (q === 'What is CPU ready?' ? 'A sample answer.' : null)
  const typed = (q, first = true) => firstStep({ question: q, turn: 1, sampleAnswer: sample, guard: async () => { const r = await ask(q, { first }); if (r === null) return null; return r } })
  for (let i = 1; i <= LIMITS.perHour; i++) { clock += 60_000; const r = await typed(`typed question number ${i}`); expect(r.kind === 'go', `010b: typed question ${i} was ${r.kind}`) }
  const before = stub.calls
  const s1 = await typed('What is CPU ready?')
  expect(s1.kind === 'sample' && s1.text === 'A sample answer.', '010b: a sample was not answered from the cache')
  expect(stub.calls === before, '010b: the sample reached the guard or Agent E2')
  const eleventh = await typed('typed question number 11')
  expect(eleventh.kind === 'refused' && eleventh.response.status === 429, '010b: the 11th typed question was not refused after a sample; the sample moved the counters')
  const retried = await firstStep({ question: 'What is CPU ready?', turn: 1, escalate: true, sampleAnswer: sample, guard: async () => ask('What is CPU ready?') })
  expect(retried.kind === 'refused', '010b: a retry of a sample skipped the guard')
}

if (bad) { console.error(`test:protection: ${bad} failed`); process.exit(1) }
console.log('test:protection: the bot check, the hidden field, the filter, the hour limit and the day limit refuse before Agent E2, and let a good question through')
