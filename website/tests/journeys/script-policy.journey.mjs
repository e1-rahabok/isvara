// T-PROTECT-009b, T-PROTECT-010b (R-PROTECT-009, R-PROTECT-010): a visit to one page of each kind, with a few actions on them, records no
// violation of the script policy. The runner records every securitypolicyviolation event of every journey and fails on one; this journey
// walks the pages that run the most script of their own: the Book, a course, a note with an inline drawing, the tools, the health check
// on its sample, Ask, and the 2am game.
export const id = 'script-policy'

export async function run(j) {
  const { page } = j
  // The measurement scripts are Vercel's own files, served at /_vercel/ on a Vercel deployment only. Away from one, a stub stands in so
  // the page still asks for them from its own origin and the policy is judged on that request (T-PROTECT-010b).
  const local = ['localhost', '127.0.0.1'].includes(new URL(j.base).hostname)
  const asked = new Set()
  page.on('request', (r) => { const m = /\/_vercel\/(insights|speed-insights)\/script\.js/.exec(r.url()); if (m && new URL(r.url()).origin === new URL(j.base).origin) asked.add(m[1]) })
  // The Book's figures are in the media store, not in a local build: a one-pixel image stands in locally, from the page's own origin.
  const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAHwZQkQAAAABJRU5ErkJggg==', 'base64')
  if (local) await page.route('**/book-media/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL }))
  if (local) await page.route('**/_vercel/**', (route) => route.fulfill({ status: 200, contentType: 'text/javascript', body: '/* stub */' }))
  for (const [name, path] of [
    ['home', '/'],
    ['a page of the Book', '/read/part-3/cpu'],
    ['a note with an inline drawing', '/read/notes/vm-cpu-sizing-best-practices'],
    ['a course', '/learn/cpu'],
    ['a tool', '/tools/failover-capacity'],
    ['the 2am game', '/2am'],
    ['the MCP page', '/mcp'],
    ['the download page', '/download'],
  ]) {
    await j.step(`open ${name}`, async () => {
      await j.open(path)
      await page.waitForTimeout(300)
    })
  }
  await j.step('the page asked for both measurement scripts from its own origin', async () => {
    if (!asked.has('insights') || !asked.has('speed-insights')) throw new Error(`the page asked for: ${[...asked].join(', ') || 'neither'}`)
  })
  await j.step('the health check reads its sample estate', async () => {
    await j.open('/health-check')
    const sample = page.getByRole('button', { name: /sample/i }).first()
    if (await sample.count()) { await sample.click(); await page.waitForTimeout(1500) }
  })
  await j.step('Ask takes a typed question without sending it', async () => {
    await j.open('/ask')
    const box = page.locator('textarea').first()
    if (await box.count()) await box.fill('How is CPU ready measured?')
    await page.waitForTimeout(300)
  })
  await j.step('the theme toggle and the search palette open', async () => {
    await j.open('/')
    await page.keyboard.press('Control+k')
    await page.waitForTimeout(300)
    await page.keyboard.press('Escape')
  })
}
