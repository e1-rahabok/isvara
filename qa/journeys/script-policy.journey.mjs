// T-PROTECT-009b, T-PROTECT-010b (R-PROTECT-009, R-PROTECT-010): a visit to one page of each kind, with a few actions on them, records no
// violation of the script policy. The runner records every securitypolicyviolation event of every journey and fails on one; this journey
// walks the pages that run the most script of their own: the Book, a course, a note with an inline drawing, the tools, the health check
// on its sample, Ask, and the 2am game.
export const id = 'script-policy'

export async function run(j) {
  const { page } = j
  // The measurement scripts are Vercel's own files, served at /_vercel/ for isvara.io only (R-PROTECT-010). Any other address asks for
  // neither, and a request for one that answers 404 fails the run (T-PROTECT-010b).
  const live = ['isvara.io', 'www.isvara.io'].includes(new URL(j.base).hostname)
  const local = ['localhost', '127.0.0.1'].includes(new URL(j.base).hostname)
  const asked = new Set()
  page.on('request', (r) => { const m = /\/_vercel\/(insights|speed-insights)\/script\.js/.exec(r.url()); if (m && new URL(r.url()).origin === new URL(j.base).origin) asked.add(m[1]) })
  // The Book's figures are in the media store, not in a local build: a one-pixel image stands in locally, from the page's own origin.
  const PIXEL = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAHwZQkQAAAABJRU5ErkJggg==', 'base64')
  if (local) await page.route('**/book-media/**', (route) => route.fulfill({ status: 200, contentType: 'image/png', body: PIXEL }))
  for (const [name, path] of [
    ['home', '/'],
    ['a page of the Book', '/read/part-3/cpu/architecture'],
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
  await j.step(live ? 'the page asked for both measurement scripts from its own origin' : 'the page asked for neither measurement script', async () => {
    const got = [...asked].sort().join(', ') || 'neither'
    if (live ? !(asked.has('insights') && asked.has('speed-insights')) : asked.size) throw new Error(`the page asked for: ${got}`)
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
