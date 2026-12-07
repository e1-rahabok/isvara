// R-JOURNEY-001, T-JOURNEY-001a (1,000 px) and T-JOURNEY-001b (375 px): a first visitor from a search reaches the topic.
export const id = 'first-visit'

export async function run(j) {
  const { page } = j
  await j.step('open the CPU section by its address', () => j.open('/read/part-3/cpu/architecture'))
  await j.step('the left list marks the section in view', async () => {
    const here = await page.$$eval('nav.sig-reader-nav a[aria-current="page"]', (els) => els.map((e) => (e.textContent ?? '').trim()))
    if (!here.some((t) => /Architecture/.test(t))) throw new Error(`the list marks "${here.join('|')}"`)
  })
  await j.step('the page reads in one column (no sideways scroll)', async () => {
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (wide > 1) throw new Error(`the page is ${wide} px wider than the screen`)
  })
  await j.step('Next opens the next section, VM', async () => {
    await j.follow(page.locator('article a[href="/read/part-3/cpu/vm"]').filter({ hasText: /Next/ }).first())
    if (!page.url().endsWith('/read/part-3/cpu/vm')) throw new Error(`opened ${page.url()}`)
  })
  await j.step('the CPU course from Learn', async () => {
    await j.open('/learn')
    await j.follow(page.locator('a[href="/learn/cpu"]').first())
  })
  await j.step('the course shows its lessons in order', async () => {
    const ids = await page.$$eval('[id^="lesson-"]', (els) => els.map((e) => e.id))
    if (ids.length < 5) throw new Error(`only ${ids.length} lessons`)
    ids.forEach((x, i) => { if (x !== `lesson-${i + 1}`) throw new Error(`lesson ${i + 1} is ${x}`) })
  })
}
