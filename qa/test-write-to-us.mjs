// R-WRITE-001 to 004 against a built site: BASE_URL=http://localhost:3000 CHROME_PATH=... node ../../qa/test-write-to-us.mjs
// The site must be built with NEXT_PUBLIC_WRITE_TO_EMAIL=fixture@example.test: a deployment's own address never goes into a test.
//  001a: no page of the sitemap holds a form or a file input, but those of the pages that need them (Ask, search, practice, tools).
//  002a: /team#write-to-us shows the six kinds, both buttons and both sentences word for word; the footer's "Write to us" opens it.
//  003a: "Report a mistake" on a page of the Book builds a mailto: link with the title and the address of the page.
//  004a: no page of the sitemap, llms.txt, robots.txt or MCP answer without a model holds the address or `mailto:`; a click on the email button builds the link.
import { req } from './lib/website-modules.mjs'
const { chromium } = req('playwright-core')
const base = process.env.BASE_URL
if (!base) { console.error('test-write-to-us: set BASE_URL'); process.exit(2) }
const FIXTURE = 'fixture@example.test'
let bad = 0
const expect = (ok, msg) => { if (!ok) { bad++; console.error('FAIL ' + msg) } }
const text = async (p) => { const r = await fetch(base + p); return { status: r.status, body: await r.text() } }

const map = (await text('/sitemap.xml')).body
const paths = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
expect(paths.length > 20, `sitemap lists ${paths.length} pages`)
const FORMS_OK = /^\/(ask|search|assess|result|2am|tools|health-check|quiz|daily|your-own-vcenter)(\/|$)/
const pages = []
for (let i = 0; i < paths.length; i += 8) await Promise.all(paths.slice(i, i + 8).map(async (p) => { const r = await text(p); pages.push({ p, ...r }) }))
for (const { p, status, body } of pages) {
  expect(status === 200, `${p} answered ${status}`)
  if (!FORMS_OK.test(p)) expect(!/<form[\s>]|type="file"/.test(body), `001a: ${p} holds a form or a file input`)
  expect(!body.includes(FIXTURE) && !/mailto:/i.test(body), `004a: ${p} holds the address or a mailto: link`)
}
for (const f of ['/llms.txt', '/robots.txt']) { const { body } = await text(f); expect(!body.includes(FIXTURE) && !/mailto:/i.test(body), `004a: ${f} holds the address or a mailto: link`) }

// 004a, MCP: the answers that need no model (the tool list, the index resource, ops_score) hold neither the address nor `mailto:`.
{
  const { Client } = req('@modelcontextprotocol/sdk/client/index.js')
  const { StreamableHTTPClientTransport } = req('@modelcontextprotocol/sdk/client/streamableHttp.js')
  const client = new Client({ name: 'write-to-us-test', version: '1.0.0' })
  await client.connect(new StreamableHTTPClientTransport(new URL(base + '/api/mcp')))
  const answers = {
    'the tool list': JSON.stringify(await client.listTools()),
    'isvara://index': JSON.stringify(await client.readResource({ uri: 'isvara://index' })),
    'ops_score': JSON.stringify(await client.callTool({ name: 'ops_score', arguments: { metric: 'disk_latency', value: 40 } })),
  }
  for (const [name, body] of Object.entries(answers)) expect(body.length > 20 && !body.includes(FIXTURE) && !/mailto:/i.test(body), `004a: the MCP answer ${name} is empty or holds the address or a mailto: link`)
  await client.close()
}

const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const ctx = await browser.newContext()
await ctx.addInitScript(() => { window.__mail = []; const c = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { if (this.href.startsWith('mailto:')) { window.__mail.push(this.href); return } return c.call(this) } })
const p = await ctx.newPage()

await p.goto(base + '/team#write-to-us', { waitUntil: 'networkidle' })
const team = await p.locator('#write-to-us').innerText()
for (const k of ['Feedback:', 'Correction:', 'Addition:', 'Question:', 'Compliment:', 'Story:']) expect(team.includes(k), `002a: the kind ${k} is missing`)
expect(team.includes('Remove customer names, host names and IP addresses before sending.'), '002a: the first sentence is missing')
expect(team.includes('By sending, you agree that isvara.io may use what you send in Agent E2 and on the site, with credit only if you ask for it.'), '002a: the second sentence is missing')
expect((await p.locator('#write-to-us [data-write-email]').count()) === 1, '002a: no email button (build with NEXT_PUBLIC_WRITE_TO_EMAIL=fixture@example.test)')
expect((await p.locator('#write-to-us a[href*="linkedin.com/in/e1ang"]').count()) === 1, '002a: no LinkedIn button')
await p.locator('#write-to-us [data-write-email]').click()
const m1 = await p.evaluate(() => window.__mail)
expect(m1.length === 1 && m1[0].startsWith('mailto:' + FIXTURE), `004a: the email button built ${JSON.stringify(m1)}`)

await p.goto(base + '/', { waitUntil: 'networkidle' })
const foot = p.locator('footer [data-write-link]')
expect((await foot.count()) === 1 && (await foot.innerText()) === 'Write to us', "002a: the footer has no 'Write to us'")
await foot.click()
await p.waitForURL(/\/team#write-to-us$/, { timeout: 10000 }).catch(() => {})
expect(/\/team#write-to-us$/.test(p.url()), `002a: the footer's link opened ${p.url()}`)

await p.goto(base + '/read/part-3/cpu', { waitUntil: 'networkidle' })
await p.locator('[data-report-mistake] [data-write-email]').click()
const m2 = await p.evaluate(() => window.__mail)
const u = new URL(m2[m2.length - 1] ?? 'mailto:none')
expect(u.pathname === FIXTURE, `003a: the mail goes to ${u.pathname}`)
expect(u.searchParams.get('subject')?.startsWith('Correction: '), `003a: the subject is "${u.searchParams.get('subject')}"`)
expect((u.searchParams.get('body') ?? '').includes('/read/part-3/cpu'), '003a: the body does not hold the address of the page')
await browser.close()

if (bad) { console.error(`test-write-to-us: ${bad} failed`); process.exit(1) }
console.log(`test-write-to-us: ${pages.length} pages hold no form but where needed and no address, /team shows six kinds, both buttons and both sentences, the footer opens it, and the clicks build the mailto: links`)
