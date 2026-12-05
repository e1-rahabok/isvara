// R-JOURNEY-001, T-JOURNEY-001a (1,000 px) and T-JOURNEY-001b (375 px): a first visitor from a search reaches the topic.
export const id = 'first-visit'

export async function run(j) {
  const { page } = j
  await j.step('open the CPU page by its address', () => j.open('/read/part-3/cpu'))
  await j.step('the trail names the Book, the Part and the chapter', async () => {
    const crumbs = (await page.textContent('article > div:first-child')) ?? ''
    if (!/The Book\s*\/\s*Part 3[^/]*\/\s*(\d+\s*·\s*)?CPU/.test(crumbs)) throw new Error(`the trail reads "${crumbs.trim().slice(0, 80)}"`)
  })
  await j.step('the page reads in one column (no sideways scroll)', async () => {
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    if (wide > 1) throw new Error(`the page is ${wide} px wider than the screen`)
  })
  await j.step('Next opens Memory', async () => {
    await j.follow(page.locator('article a[href="/read/part-3/memory"]').filter({ hasText: /Next/ }).first())
    if (!page.url().endsWith('/read/part-3/memory')) throw new Error(`opened ${page.url()}`)
  })
  await j.step('back, then the CPU course from "In these courses"', async () => {
    await page.goBack({ waitUntil: 'load' })
    await j.follow(page.locator('[data-courses] a[href="/learn/cpu"]').first())
  })
  await j.step('the course shows its lessons in order', async () => {
    const ids = await page.$$eval('[id^="lesson-"]', (els) => els.map((e) => e.id))
    if (ids.length < 5) throw new Error(`only ${ids.length} lessons`)
    ids.forEach((x, i) => { if (x !== `lesson-${i + 1}`) throw new Error(`lesson ${i + 1} is ${x}`) })
  })
}
