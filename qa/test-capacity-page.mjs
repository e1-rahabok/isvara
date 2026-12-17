// Page tests T-TOOL-015a to T-TOOL-015g of the capacity planner: the map of six steps, the steps in order, the three models side by side,
// the example mixes, the summary at the bottom, the one-line title, the metal colours, and what the page no longer shows.
//   BASE_URL=http://localhost:3000 node ../../qa/test-capacity-page.mjs     (CHROME_PATH names a Chrome for Playwright)
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'
const base = process.env.BASE_URL
if (!base) { console.log('test:capacity-page: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const W = (e) => wordingEntry('tool-capacity-planner', e)
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
const PATH = '/tools/capacity-planner'
const fitNumber = (page) => page.locator('[data-fit-number]').innerText()
try {
  for (const theme of ['dark', 'light']) {
    for (const [width, height] of [[1280, 900], [800, 700], [375, 667]]) {
      const at = `${theme} ${width}`
      const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme })
      await ctx.addInitScript((t) => { try { localStorage.setItem('iops:theme', t) } catch {} }, theme)
      const page = await ctx.newPage()
      await page.goto(base + PATH, { waitUntil: 'networkidle' })
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `layout at ${at}: no sideways scroll`)
      if (width === 375) {
        expect(await page.locator('[data-testid="desktop-invitation"]').isVisible(), `on a phone at ${at}: the invitation to the desktop shows`)
        await ctx.close(); continue
      }
      const main = page.locator('main:not(.desktop-invite)')
      // T-TOOL-015f: the title is on one line across the page, with no trail above it and no sentence under it
      const h1 = main.locator('h1')
      expect((await h1.innerText()) === W('page-title'), `015f at ${at}: the title reads "${W('page-title')}"`)
      const hb = await h1.boundingBox()
      expect(hb.height < parseFloat(await h1.evaluate((e) => getComputedStyle(e).fontSize)) * 1.6, `015f at ${at}: the title is on one line (${Math.round(hb.height)}px high)`)
      expect(await main.locator('a[href="/tools"]').count() === 0, `015f at ${at}: no trail above the title`)
      // T-TOOL-015a: the map has six boxes and the steps stand in order
      expect(await page.locator('[data-map-box]').count() === 6, `015a at ${at}: the map has six boxes`)
      const order = await page.locator('[data-step]').evaluateAll((els) => els.map((e) => [Number(e.getAttribute('data-step')), e.getBoundingClientRect().top + window.scrollY]))
      expect(order.length === 6 && order.every((o, i) => o[0] === i + 1 && (i === 0 || o[1] > order[i - 1][1])), `015a at ${at}: six steps in order, the cluster last`)
      for (let n = 1; n <= 6; n++) {
        expect((await page.locator(`[data-step="${n}"] h2, [data-step="${n}"] > section > div:first-child`).first().innerText()).includes(W(`step-${n}-name`)), `015a at ${at}: step ${n} is named ${W(`step-${n}-name`)}`)
      }
      // T-TOOL-015l: the long bar of step 4 is titled as a count of VMs and shows the total; the class cards are no wider than the model cards
      const mixText = await page.locator('[data-mix]').innerText()
      expect(mixText.includes(W('mix-bar-title')) && /\d+\s*VMs/.test(mixText), `015l at ${at}: the long bar is titled ${W('mix-bar-title')} and shows the total (${mixText.replace(/\s+/g, ' ')})`)
      const total = Number((await page.locator('[data-mix-total]').innerText()).replace(/[^0-9]/g, ''))
      const sum = (await Promise.all(['Gold', 'Silver', 'Bronze'].map((c) => page.getByLabel(`${c} VMs`).inputValue()))).reduce((a, b) => a + Number(b), 0)
      expect(total === sum, `015l at ${at}: the total equals the three counts (${total}, ${sum})`)
      const w = await page.evaluate(() => [Math.round(document.querySelector('[data-count-card]').getBoundingClientRect().width), Math.round(document.querySelector('[data-models="consumption"] > *').getBoundingClientRect().width)])
      if (width >= 1280) expect(w[0] <= w[1] + 2 && w[0] >= w[1] * 0.8, `015l at ${at}: a class card is no wider than a model card and at least four fifths as wide (${w})`)
      // T-TOOL-015k: each model card draws every line in three regions with three numbers; the allocation card is grouped by class
      const cards = page.locator('[data-models="usable"] [data-model-column]')
      const lineCounts = await cards.evaluateAll((els) => els.map((e) => e.querySelectorAll('[data-model-line]').length))
      expect(lineCounts.join() === '6,2,2', `015k at ${at}: the cards hold 6, 2 and 2 lines (${lineCounts})`)
      expect(await page.locator('[data-models="usable"] [data-model-line] [data-model-number]').count() === 30, `015k at ${at}: each line shows three numbers`)
      expect(await page.locator('[data-models="usable"] [data-model-line]').first().locator('[data-bar-part]').evaluateAll((els) => els.map((e) => e.getAttribute('data-bar-part')).join()) === 'hypervisor,usable,buffer', `015k at ${at}: each bar has hypervisor, usable and buffer regions`)
      expect((await cards.first().locator('[data-model-class]').evaluateAll((els) => els.map((e) => e.getAttribute('data-model-class')).join())) === 'Gold,Silver,Bronze', `015k at ${at}: the allocation card is grouped by class`)
      expect((await cards.first().locator('[data-model-class="Gold"] [data-model-line]').count()) === 2, `015k at ${at}: each class holds its CPU line and its memory line`)
      const barW = async (cls, i) => (await cards.first().locator(`[data-model-class="${cls}"] [data-line-bar]`).nth(i).evaluate((e) => e.getBoundingClientRect().width))
      const [gc, bc, gm, bm] = [await barW('Gold', 0), await barW('Bronze', 0), await barW('Gold', 1), await barW('Bronze', 1)]
      expect(Math.abs(bc / gc - 3) < 0.05 && Math.abs(bm / gm - 1.4) < 0.03, `015k at ${at}: Bronze CPU is 3 times Gold CPU and Bronze memory 1.4 times Gold (${(bc / gc).toFixed(2)}, ${(bm / gm).toFixed(2)})`)
      const fill = await page.locator('[data-models="usable"] [data-model-column]').nth(1).locator('[data-line-bar]').first().evaluate((e) => [e.getBoundingClientRect().width, e.parentElement.getBoundingClientRect().width])
      expect(Math.abs(fill[0] - fill[1]) < 1.5, `015k at ${at}: the bar of the reservation card fills its width with no grey part (${fill})`)
      const [gcw, gmw] = [await barW('Gold', 0), await barW('Gold', 1)]
      expect(Math.abs(gcw - gmw) < 1.5, `015m at ${at}: the Gold CPU bar and the Gold memory bar have one equal length (${gcw}, ${gmw})`)
      const [scw, smw] = [await barW('Silver', 0), await barW('Silver', 1)]
      expect(Math.abs(scw / gcw - 2) < 0.05 && Math.abs(smw / gmw - 1.2) < 0.03, `015m at ${at}: Silver follows Gold per resource (${(scw / gcw).toFixed(2)}, ${(smw / gmw).toFixed(2)})`)
      const goldNums = await cards.first().locator('[data-model-class="Gold"] [data-model-line]').first().locator('[data-model-number]').allInnerTexts()
      expect(goldNums.length === 3 && goldNums[0].replace(/\s+/g, ' ').startsWith('14') , `015k at ${at}: the hypervisor number leads the Gold CPU line (${goldNums})`)
      // T-TOOL-015j: the map has no heading and no "Step n" line, shorter names for steps 2 and 3, bolder arrows, icons kept; step 2 has two columns, CPU and memory
      const flow = page.locator('[data-flow-map]')
      const flowText = await flow.innerText()
      expect(!flowText.includes(W('map-label')) && !/Step \d/.test(flowText), `015j at ${at}: the map has neither its heading nor a Step line (${flowText.replace(/\s+/g, ' ').slice(0, 80)})`)
      expect(flowText.includes(W('map-name-2')) && flowText.includes(W('map-name-3')) && !/\bhost\b/.test(flowText), `015j at ${at}: steps 2 and 3 carry their short names in the map`)
      expect(await flow.locator('svg').count() >= 6, `015j at ${at}: each box of the map keeps its icon`)
      const arrow = await page.evaluate(() => { const li = document.querySelector('.cap-flow li'); const c = getComputedStyle(li, '::after'); return [parseFloat(c.fontSize), parseInt(c.fontWeight, 10)] })
      expect(arrow[0] >= 24 && arrow[1] >= 700, `015j at ${at}: the arrows are large and bold (${arrow})`)
      const cols2 = await page.locator('[data-step="2"] [data-step2-column]').evaluateAll((els) => els.map((e) => [e.getAttribute('data-step2-column'), Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().top)]))
      expect(cols2.length === 2 && cols2[0][0] === 'cpu' && cols2[1][0] === 'memory' && cols2[1][1] > cols2[0][1] && cols2[1][2] === cols2[0][2], `015j at ${at}: step 2 has the CPU column and the memory column side by side (${JSON.stringify(cols2)})`)
      // T-TOOL-015i: step 3 takes the hypervisor's share and a buffer off the total; the bar has three regions, hypervisor, usable, buffer
      const s3 = page.locator('[data-step="3"]')
      const s3text = await s3.innerText()
      expect(s3text.includes(W('step-3-lead')) && s3text.includes(W('hyp-mem')) && s3text.includes(W('buffer-cpu')) && s3text.includes(W('buffer-mem')), `015i at ${at}: step 3 carries its sentence, the hypervisor fields and the buffer fields`)
      expect(!s3text.includes('System CPU reservation') && !s3text.includes('overhead'), `015i at ${at}: the old labels are gone`)
      const parts = await s3.locator('[data-usable-bar]').first().locator('[data-bar-part]').evaluateAll((els) => els.map((e) => e.getAttribute('data-bar-part') + ':' + e.getBoundingClientRect().left))
      expect(parts.map((p) => p.split(':')[0]).join() === 'hypervisor,usable,buffer' && parts.every((p, i) => i === 0 || Number(p.split(':')[1]) >= Number(parts[i - 1].split(':')[1])), `015i at ${at}: the bar runs hypervisor, usable, buffer (${parts})`)
      const usableBefore = (await s3.locator('[data-usable-bar]').first().innerText())
      await s3.getByLabel(W('buffer-cpu')).first().fill('10')
      const usableAfter = (await s3.locator('[data-usable-bar]').first().innerText())
      expect(usableBefore !== usableAfter, `015i at ${at}: a buffer of 10 percent lowers the usable threads (${usableBefore.replace(/\s+/g, ' ')} then ${usableAfter.replace(/\s+/g, ' ')})`)
      expect(await s3.locator('[data-usable-bar]').count() === 3, `015i at ${at}: step 3 draws three bars, CPU threads, CPU GHz and memory`)
      expect(!s3text.includes('ESXi + vSAN + NSX'), `015i at ${at}: the small text under the first Hypervisor CPU field is gone`)
      expect((await s3.locator('[data-usable-bar]').nth(1).innerText()).includes(W('bar-cpu-ghz')), `015i at ${at}: the second bar is the CPU in GHz`)
      expect((await s3.locator('label').filter({ hasText: W('buffer-cpu') }).first().innerText()).includes('%'), `015i at ${at}: the buffer is in percent`)
      await s3.getByLabel(W('buffer-cpu')).first().fill('0')
      // T-TOOL-015h: step 2 holds four fields in order, no picture and no sentence under the title; the threads of a core default to 2 and set the threads of the host; the clock note stands under the speed
      const s2 = page.locator('[data-step="2"]')
      expect((await s2.locator('h2, section > div:first-child').first().innerText()).includes(W('step-2-name')), `015h at ${at}: step 2 carries its title from the wording file`)
      expect((await s2.locator('label').allInnerTexts()).map((t) => t.split('\n')[0].trim()).join('|') === [W('cpu-cores'), W('cpu-threads'), W('cpu-speed'), W('physical-memory')].join('|'), `015h at ${at}: step 2 holds cores, threads per core, speed and memory, in that order`)
      expect(await s2.locator('svg').count() === 0 && !(await s2.innerText()).includes('One physical host'), `015h at ${at}: step 2 has no picture and no sentence under its title`)
      expect((await s2.innerText()).includes(W('cpu-speed-hint')), `015h at ${at}: the clock note stands under the CPU speed`)
      expect(await page.getByLabel(W('cpu-threads')).inputValue() === '2', `015h at ${at}: the threads of a core default to 2`)
      expect(!(await s2.innerText()).includes('Physical memory'), `015h at ${at}: no "Physical memory" label`)
      const mapBefore = await page.locator('[data-map-box="3"]').innerText()
      await page.getByLabel(W('cpu-threads')).fill('1')
      expect((await page.locator('[data-map-box="3"]').innerText()) !== mapBefore, `015h at ${at}: one thread per core changes the usable threads of step 3`)
      await page.getByLabel(W('cpu-threads')).fill('2')
      // T-TOOL-015g: hosts in the cluster and hosts kept for HA are in step 6, drawn as capacity plus availability, each with its own colour
      expect(await page.locator('[data-step="2"]').getByLabel(W('hosts-in-cluster')).count() === 0 && await page.locator('[data-step="6"]').getByLabel(W('hosts-in-cluster')).count() === 1, `015g at ${at}: the hosts of the cluster are in step 6 and not in step 2`)
      expect(await page.locator('[data-step="6"] [data-pillar]').count() === 3, `015g at ${at}: step 6 draws capacity, availability and the cluster`)
      const pillarColours = await page.evaluate(() => ['--capacity', '--availability'].map((v) => getComputedStyle(document.querySelector('.sig')).getPropertyValue(v).trim()))
      expect(pillarColours.every((c) => /^#[0-9a-f]{6}$/i.test(c)) && pillarColours[0] !== pillarColours[1], `015g at ${at}: capacity and availability have two colours (${pillarColours})`)
      const hostFit = await fitNumber(page)
      await page.getByLabel(W('hosts-in-cluster')).fill('5'); await page.getByLabel(W('hosts-ha')).fill('1')
      expect(await page.locator('[data-step="6"] [data-host-icon="run"]').count() === 4 && await page.locator('[data-step="6"] [data-host-icon="ha"]').count() === 1, `015g at ${at}: five hosts with one kept for HA draw four filled and one dashed`)
      expect((await fitNumber(page)) === hostFit, `015g at ${at}: the summary of one host does not change with the hosts of the cluster`)
      const cl = Number(await page.locator('[data-cluster-fit]').innerText())
      expect(cl >= Number(hostFit) * 4 && cl < Number(hostFit) * 4 + 4, `015g at ${at}: the cluster of four carrying hosts holds four times the exact fit of one host (${cl} against ${hostFit})`)
      // HA at or above the hosts: a plain sentence, no bare mark, in the card and in the map
      await page.getByLabel(W('hosts-in-cluster')).fill('2'); await page.getByLabel(W('hosts-ha')).fill('2')
      expect(await page.locator('[data-cluster-none]').innerText() === W('pillar-cluster-none') && await page.locator('[data-cluster-fit]').count() === 0, `015g at ${at}: two hosts with two kept for HA say that no host is left`)
      expect((await page.locator('[data-map-box="6"]').innerText()).includes(W('map-6-none')), `015g at ${at}: the box of step 6 says no host runs VMs`)
      expect(/high availability \(HA\)/.test(await page.locator('[data-step="6"]').innerText()), `015g at ${at}: step 6 defines HA`)
      await page.getByLabel(W('hosts-in-cluster')).fill('1'); await page.getByLabel(W('hosts-ha')).fill('0')
      // T-TOOL-015d: what the page no longer shows
      const text = await main.innerText()
      for (const gone of ['Takes from', 'Gives', 'If the host ran one class', 'Reset to the catalog numbers', 'Ask about this plan', 'Copy as Markdown', 'Print report', 'Sources of the numbers', 'In the guide']) expect(!text.includes(gone), `015d at ${at}: the page no longer shows "${gone}"`)
      expect(await page.locator('[data-flow-line]').count() === 0, `015d at ${at}: no Takes from or Gives line`)
      expect(text.includes(W('reference-title')) && await page.locator('section').filter({ hasText: W('reference-title') }).count() >= 1, `015d at ${at}: one card named ${W('reference-title')}`)
      // T-TOOL-015b: step 1 draws the VM and the host of each class; step 3 draws the three models side by side
      expect(await page.locator('[data-class-card]').count() === 3 && await page.locator('[data-class-card] [data-card-vm]').count() === 3 && await page.locator('[data-class-card] [data-card-host]').count() === 3, `015b at ${at}: three class cards, each with a VM and a host`)
      const cols = await page.locator('[data-models="usable"] [data-model-column]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
      if (width >= 1000) expect(cols.length === 3 && cols.every((t) => Math.abs(t - cols[0]) < 2), `015b at ${at}: step 3 shows the three models side by side (${cols})`)
      // QA fix: the Bronze reservation shows as 12.5%, the three cards share one row at 1,280 and 1,024, and no commit hash shows
      expect((await page.locator('[data-class-card="Bronze"]').innerText()).includes('12.5%'), `015b at ${at}: the Bronze card shows 12.5% reserved`)
      const tops = await page.locator('[data-class-card]').evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().top)))
      if (width >= 1000) expect(tops.every((t) => Math.abs(t - tops[0]) < 2), `015b at ${at}: the three class cards share one row (${tops})`)
      expect(!/\\b[0-9a-f]{7}\\b/.test(text), `015d at ${at}: no commit hash on the page`)
      // a class's overcommit changes the host side of its card and the allocation figures of step 3
      const before = await page.locator('[data-models="usable"] [data-model-column]').first().innerText()
      await page.getByLabel('Silver CPU overcommit').fill('4')
      const after = await page.locator('[data-models="usable"] [data-model-column]').first().innerText()
      expect(before !== after && (await page.locator('[data-class-card="Silver"]').innerText()).includes('4:1'), `015b at ${at}: the Silver overcommit changes the allocation model and the Silver card`)
      await page.getByLabel('Silver CPU overcommit').fill('2')
      // T-TOOL-015c: the example mixes are editable and the summary follows
      await page.locator('[data-preset="silver"]').click()
      const counts = await Promise.all(['Gold', 'Silver', 'Bronze'].map((c) => page.getByLabel(`${c} VMs`).inputValue()))
      expect(counts.join() === '2,18,3', `015c at ${at}: Mostly Silver sets the counts to 2, 18 and 3 (${counts})`)
      const silverFit = await fitNumber(page)
      await page.getByLabel('Silver VMs').fill('1')
      expect((await fitNumber(page)) !== silverFit, `015c at ${at}: editing a count of the example mix changes the summary (${silverFit})`)
      await page.locator('[data-preset="silver"]').click()
      expect((await fitNumber(page)) === silverFit, `015c at ${at}: the same example gives the same number again`)
      const map5 = await page.locator('[data-map-box="5"]').innerText()
      expect(map5.includes(silverFit), `015c at ${at}: the box of step 5 shows the same number as the summary (${silverFit})`)
      await page.locator('[data-step="2"] label').filter({ hasText: W('physical-memory') }).locator('input').fill('1536')
      expect((await page.locator('[data-map-box="2"]').innerText()).replace(/,/g, '').includes('1536'), `015c at ${at}: the box of step 2 follows the memory`)
      // T-TOOL-015e: the classes wear gold, silver and bronze
      const colours = await page.evaluate(() => ['--gold', '--silver', '--bronze'].map((v) => getComputedStyle(document.querySelector('.sig')).getPropertyValue(v).trim()))
      expect(colours.every((c) => /^#[0-9a-f]{6}$/i.test(c)) && new Set(colours).size === 3, `015e at ${at}: three metal colours are set (${colours})`)
      const gold = parseInt(colours[0].slice(1), 16), bronze = parseInt(colours[2].slice(1), 16), silver = parseInt(colours[1].slice(1), 16)
      const rgb = (n) => [n >> 16, (n >> 8) & 255, n & 255]
      expect(rgb(gold)[0] > rgb(gold)[2] + 60 && rgb(bronze)[0] > rgb(bronze)[2] + 60 && Math.abs(rgb(silver)[0] - rgb(silver)[2]) < 30, `015e at ${at}: gold and bronze are warm and silver is grey`)
      // names for inputs, one h1
      const unnamed = await page.evaluate(() => [...document.querySelectorAll('main input, main button')].filter((e) => !(e.getAttribute('aria-label') || e.labels?.length || e.textContent.trim())).length)
      expect(unnamed === 0, `a11y at ${at}: every input and button has a name (${unnamed} without)`)
      expect(await main.locator('h1').count() === 1, `a11y at ${at}: one h1`)
      const seen = text.match(/\bR-[A-Z]+-\d+|\bT-[A-Z]+-\d+|planning-|\bDESIGN-\d+/g)
      expect(!seen, `rule 10 at ${at}: no internal ID on the page (${seen})`)
      await page.screenshot({ path: `/tmp/capacity-${theme}-${width}.png`, fullPage: true })
      await ctx.close()
    }
  }
} finally { await browser.close() }
if (problems.length) { console.log(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:capacity-page: all checks passed')
