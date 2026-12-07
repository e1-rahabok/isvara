// T-PERF-001c (R-PERF-001): type a query in the ⌘K search box and open a result. The delay of the interactions, read with the browser's
// event timing, is at most 200 ms at the 75th percentile of ten tries.
export const id = 'search-delay'
const LIMIT_MS = 200
const TRIES = 10

export async function run(j) {
  const { page } = j
  await page.addInitScript(() => {
    window.__events = []
    try {
      new PerformanceObserver((list) => { for (const e of list.getEntries()) if (e.interactionId) window.__events.push(e.duration) })
        .observe({ type: 'event', durationThreshold: 16, buffered: true })
    } catch { /* the browser has no event timing: the journey fails below with no readings */ }
  })
  const delays = []
  for (let i = 0; i < TRIES; i++) {
    await j.step(`try ${i + 1}: search and open a result`, async () => {
      await j.open('/read/part-3/cpu/architecture')
      // A section is a short page: the browser's load event can come before the page is interactive, and a key pressed then is lost. Wait for React to own the page, then measure.
      await page.waitForFunction(() => Object.keys(document.querySelector('main') ?? {}).some((k) => k.startsWith('__reactFiber')), null, { timeout: 10000 })
      await page.evaluate(() => { window.__events = [] })
      await page.keyboard.press('Control+K')
      const box = page.locator('[role="dialog"] input[aria-label^="Search"]')
      await box.waitFor({ timeout: 10000 })
      await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label')?.startsWith('Search'), null, { timeout: 10000 })
      await box.pressSequentially('co-stop', { delay: 40 })
      // Enter would take the row that leads, which can be a page or the Ask row, and the Ask row sends a question to Agent E2: open the first result of the Book.
      const passage = page.locator('[role="dialog"] [role="option"][data-kind="book"]').first()
      await passage.waitFor({ timeout: 10000 })
      await Promise.all([page.waitForLoadState('load'), passage.click()])
      await page.waitForTimeout(300)
      const events = await page.evaluate(() => window.__events)
      if (!events.length) throw new Error('the browser reported no event timing')
      delays.push(Math.max(...events))
    })
  }
  await j.step('the 75th percentile of the ten delays is within the limit', async () => {
    const sorted = [...delays].sort((a, b) => a - b)
    const p75 = sorted[Math.ceil(0.75 * sorted.length) - 1]
    if (!(p75 <= LIMIT_MS)) throw new Error(`the 75th percentile of ${TRIES} tries is ${Math.round(p75)} ms, over ${LIMIT_MS} ms (all: ${sorted.map(Math.round).join(', ')})`)
  })
}
