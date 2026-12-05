// R-JOURNEY-002, T-JOURNEY-002a: a learner picks a topic on /learn, narrows it, opens the first lesson's section, then "Next lesson".
import { readFileSync } from 'node:fs'

export const id = 'learn-topic'

const map = JSON.parse(readFileSync(new URL('../../build/website/book/book-map.json', import.meta.url), 'utf8'))
const cpu = map.courses.find((c) => c.id === 'cpu')
const pathOf = (lesson) => `/read/${lesson.sections[0].book}/${lesson.sections[0].page}`

export async function run(j) {
  const { page } = j
  await j.step('open /learn', () => j.open('/learn'))
  await j.step('pick the CPU topic', () => j.follow(page.locator('a[href="/learn/cpu"]').first()))
  await j.step('narrow by Performance', async () => {
    await j.follow(page.locator('a[href="/learn/cpu/performance"]').first())
    await j.open('/learn/cpu')
  })
  await j.step('the first lesson opens the first section the map lists', async () => {
    await j.follow(page.locator(`#lesson-1 a[href^="${pathOf(cpu.lessons[0])}"]`).first())
    if (!new URL(page.url()).pathname.startsWith(pathOf(cpu.lessons[0]))) throw new Error(`opened ${page.url()}`)
  })
  await j.step('"Next lesson" leads to lesson 2, whose first section opens', async () => {
    await j.follow(page.locator('[data-course-trail] a', { hasText: 'Next lesson' }).first())
    if (!page.url().includes('/learn/cpu/lessons/2')) throw new Error(`"Next lesson" opened ${page.url()}`)
    await j.follow(page.locator(`#lesson-2 a[href^="${pathOf(cpu.lessons[1])}"]`).first())
    if (!new URL(page.url()).pathname.startsWith(pathOf(cpu.lessons[1]))) throw new Error(`opened ${page.url()}, expected ${pathOf(cpu.lessons[1])}`)
  })
}
