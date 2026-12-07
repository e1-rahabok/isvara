// T-PERF-002c (R-PERF-002; its Ask part from M5): the first load of a Book page makes no request for the spreadsheet reader.
export const id = 'first-load'

export async function run(j) {
  const { page } = j
  const scripts = []
  page.on('response', (r) => {
    if (new URL(r.url()).origin === new URL(j.base).origin && /\.js(\?|$)/.test(r.url())) scripts.push(r)
  })
  await j.step('open a Book page with an empty cache', () => j.open('/read/part-3/cpu/architecture'))
  await j.step('no script of the first load holds the spreadsheet reader', async () => {
    // The page releases its scripts after its first frame (R-PERF-001), so they arrive a moment after the page's own load.
    for (let i = 0; i < 100 && !scripts.length; i++) await page.waitForTimeout(100)
    await page.waitForLoadState('networkidle')
    if (!scripts.length) throw new Error('the page loaded no script of its own')
    for (const r of scripts) {
      if (/xlsx|sheetjs/i.test(r.url())) throw new Error(`${r.url()} is the spreadsheet reader`)
      const body = await r.text().catch(() => '')
      if (/SheetJS/.test(body)) throw new Error(`${new URL(r.url()).pathname} holds the spreadsheet reader (SheetJS)`)
    }
  })
}
