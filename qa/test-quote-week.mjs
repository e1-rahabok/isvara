// Tests of the quote of the week (R-SITE-012, R-SITE-013):
//   T-SITE-013a  the quote changes at Monday 00:00 in Singapore, and the schedule starts again after the last entry
//   T-SITE-013c  a changed word of a quote makes check:quotes fail, so the check reads the Book and not its own copy
//   T-SITE-012b  a week's address keeps its quote after later weeks, and a year with a 53rd week still counts
//   T-SITE-012c  (with BASE_URL) the wrong line comes first, then the label "Wrong", then the quote, on each of the 20 weeks' pages; a week with no wrong line shows the quote alone (the home box follows T-SITE-002i since 2026-12-07)
//   T-SITE-012a  (figure, with BASE_URL) every week with a figure shows it, and every week without one shows none and no empty frame
//   T-SITE-012a  (with BASE_URL) the home page's quote opens the week's page, with the quote, the text, a figure and Book links that resolve
// Run: node ../../qa/test-quote-week.mjs     BASE_URL=http://localhost:3000 node ../../qa/test-quote-week.mjs   (CHROME_PATH names a Chrome)
import { cpSync, mkdtempSync, readFileSync, writeFileSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import { currentWeek, entryOfAddress, WEEK_ONE_MONDAY } from '../build/website/site-logic/practice/quoteWeek.mjs'
import { req } from './lib/website-modules.mjs'
import { wordingEntry } from './lib/wording.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }
const weeks = JSON.parse(readFileSync('book/quote-weeks.json', 'utf8'))
const N = weeks.length
const at = (iso) => new Date(iso)
const entryOfIndex = (i) => currentWeek(new Date(Date.parse(`${WEEK_ONE_MONDAY}T00:00:00+08:00`) + i * 7 * 86400000 + 3600000), N).id

// T-SITE-013a. Singapore is UTC+8: Sunday 23:59 there is 15:59 UTC, and Monday 00:00 there is 16:00 UTC on the Sunday.
const sundayBefore = currentWeek(at('2026-12-13T15:59:59Z'), N)
const mondayAfter = currentWeek(at('2026-12-13T16:00:00Z'), N)
expect(sundayBefore.index === 0 && mondayAfter.index === 1, `013a: the quote changes at Monday 00:00 in Singapore (${sundayBefore.index}, ${mondayAfter.index})`)
expect(currentWeek(at('2026-12-07T00:00:00Z'), N).index === 0, '013a: Monday 08:00 in Singapore is week 1 (the first Monday is week 1)')
const weekOne = Date.parse(`${WEEK_ONE_MONDAY}T00:00:00+08:00`)
for (const [k, label] of [[N, 'a full run later'], [N + 3, 'a run and three weeks later'], [52, 'a year ahead']]) {
  const d = new Date(weekOne + k * 7 * 86400000 + 3600000)
  expect(currentWeek(d, N).index === k % N, `013a: ${label} the entry is ${k % N} (got ${currentWeek(d, N).index})`)
}
expect(currentWeek(at('2026-12-02T00:00:00Z'), N).index === 0, '013a: before the first Monday, week 1 shows')

// T-SITE-012b. The address alone fixes the quote.
const w50 = entryOfAddress('2026-w50', N)
expect(w50 && w50.index === 0 && w50.monday === WEEK_ONE_MONDAY, '012b: 2026-w50 is week 1')
expect(entryOfAddress('2026-w51', N).index === 1, '012b: 2026-w51 is week 2')
expect(entryOfAddress('2026-w53', N).index === 3, '012b: 2026-w53 (2026 has 53 ISO weeks) is week 4')
expect(entryOfAddress('2027-w01', N).index === 4, '012b: 2027-w01 follows 2026-w53 as week 5')
expect(entryOfAddress('2026-w49', N) === null, '012b: the week before week 1 is not a page')
expect(entryOfAddress('2025-w53', N) === null && entryOfAddress('abc', N) === null && entryOfAddress('2026-w54', N) === null, '012b: addresses that are no week are not pages')
const later = currentWeek(at('2027-06-01T00:00:00Z'), N)
expect(entryOfAddress('2026-w50', N).index === 0 && later.id !== '2026-w50', '012b: after later weeks, 2026-w50 still opens week 1')

// T-SITE-013c. Change one word of a quote in a copy of the Book: the check must fail; the real Book must pass.
const real = spawnSync('node', ['../../qa/check-quotes.mjs'], { encoding: 'utf8' })
expect(real.status === 0, `013c: the check passes on the Book (${real.stderr})`)
const copy = mkdtempSync(join(tmpdir(), 'books-'))
cpSync('book/books', copy, { recursive: true })
const file = readdirSync(copy).find((f) => readFileSync(join(copy, f), 'utf8').includes('Correct means the SLA is measured on each *paying* VM, and not at the infrastructure level.'))
if (file) {
  const text = readFileSync(join(copy, file), 'utf8')
  writeFileSync(join(copy, file), text.replace('Correct means the SLA is measured on', 'Correct means the SLA is counted on'))
  const bad = spawnSync('node', ['../../qa/check-quotes.mjs', '--books', copy], { encoding: 'utf8' })
  expect(bad.status !== 0 && /Week 1/.test(bad.stderr), `013c: one changed word fails the check and names week 1 (${bad.status}, ${bad.stderr.trim()})`)
} else expect(false, '013c: week 1 is not in a book file')

// The generated file follows the spec and the Book.
const gen = spawnSync('node', ['scripts/gen-quotes.mjs', '--check'], { encoding: 'utf8' })
expect(gen.status === 0, `book/quote-weeks.json is up to date (${gen.stderr.trim()})`)
for (const w of weeks) {
  expect(w.paragraphs.length > 0, `week ${w.n}: Book paragraphs are kept`)
  expect(w.links.length > 0 && w.section.href.startsWith('/read/'), `week ${w.n}: section and links are kept`)
}

// T-SITE-012a: the pages of a running build.
const base = process.env.BASE_URL
if (base) {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
    await page.goto(`${base}/`, { waitUntil: 'networkidle' })
    const link = await page.$('[data-quote-of-the-week]')
    expect(!!link, '012a: the home page shows the quote of the week')
    if (link) {
      const now = currentWeek(new Date(), N)
      // T-SITE-002i (the author's ruling of 2026-12-07): the home box holds one quote and, for a week with a mistake, a correction block. A week with
      // a method shows the Book's quote alone. The week's own page keeps the order of T-SITE-012c.
      const cur = weeks[now.index]
      const box = await link.evaluate((el) => ({
        text: el.textContent.replace(/\s+/g, ' '),
        quotes: el.querySelectorAll('[data-quote]').length,
        quote: el.querySelector('[data-quote]')?.textContent ?? null,
        red: (() => { const w = el.querySelector('[data-wrong-line]'); return w ? getComputedStyle(w).color : null })(),
        hasStrike: !!el.querySelector('s') || (el.querySelector('[data-wrong-line]') ? getComputedStyle(el.querySelector('[data-wrong-line]')).textDecorationLine.includes('line-through') : false),
        label: !!el.querySelector('[data-wrong-label]'),
        correction: el.querySelector('[data-correction]')?.textContent.replace(/\s+/g, ' ').trim() ?? null,
      }))
      const isRed = (c) => { const m = /rgba?\((\d+), (\d+), (\d+)/.exec(c ?? ''); return !!m && +m[1] >= 190 && +m[2] <= 110 && +m[3] <= 110 }
      if (cur.strike) {
        expect(box.quotes === 1 && box.quote === `“${cur.strike}”` && isRed(box.red) && !box.hasStrike && !box.label && !/Wrong/.test(box.text), `002i: the home box shows the belief as its one quote, in red, with no label "Wrong" (week ${now.index + 1})`)
        expect(!!box.correction && box.correction.startsWith(wordingEntry('home', 'correction-intro')) && box.text.indexOf(cur.strike) < box.text.indexOf(wordingEntry('home', 'correction-intro')), `002i: the correction block comes after the quote and opens with the wording's correction-intro (week ${now.index + 1})`)
      } else {
        expect(box.quotes === 1 && box.quote === `“${cur.quote}”` && box.correction === null && !box.label && !/Wrong/.test(box.text) && !box.text.includes(wordingEntry('home', 'correction-intro')), `002i: the home box of a week with no belief shows the Book's quote alone (week ${now.index + 1})`)
      }
      await link.click()
      await page.waitForURL(/\/week\/\d{4}-w\d{2}$/)
      const body = (await page.textContent('main')) ?? ''
      expect(body.includes(weeks[now.index].quote), '012a: the page of detail holds the quote')
      expect((await page.$$('main img')).length <= 1, '012a: at most one figure')
      const hrefs = await page.$$eval('main nav a', (l) => l.map((a) => a.getAttribute('href')))
      expect(hrefs.length >= 2, '012a: links to the Book are shown')
      for (const h of hrefs) {
        const r = await page.request.get(base + h.split('#')[0])
        expect(r.status() === 200, `012a: ${h} resolves (${r.status()})`)
      }
      if (weeks[now.index].figure) {
        const media = !!process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE // the figures live in the store, so a local build can only check the address
        const ok = await page.$$eval('main img', (l, m) => l.length === 1 && l.every((i) => i.complete && (!m || i.naturalWidth > 0)), media)
        expect(ok, '012a: the figure is drawn')
      }
    }
    // T-SITE-012a (figure): a week with a figure shows the figure of its quote's section; a week without one shows none and no empty frame.
    const books = readdirSync('book/books').map((f) => readFileSync(join('book/books', f), 'utf8')).join('\n')
    for (let i = 0; i < N; i++) {
      const id = entryOfIndex(i)
      await page.goto(`${base}/week/${id}`, { waitUntil: 'networkidle' })
      // T-SITE-012c: the order of the wrong line, the label and the quote, in the text and in the markup.
      const order = await page.evaluate(() => {
        const main = document.querySelector('main')
        const s = main.querySelector('s'), label = main.querySelector('[data-wrong-label]'), h1 = main.querySelector('h1')
        const before = (a, b) => !!(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING))
        return {
          s: s ? s.textContent : null,
          label: label ? label.textContent : null,
          caption: main.querySelector('[data-wrong-line]')?.textContent ?? '',
          text: main.textContent.replace(/\s+/g, ' '),
          sBeforeLabel: before(s, label),
          labelBeforeQuote: before(label, h1),
          strikes: main.querySelectorAll('s').length,
        }
      })
      if (weeks[i].strike) {
        const t = order.text, i1 = t.indexOf(weeks[i].strike), i2 = t.indexOf('Wrong'), i3 = t.indexOf(weeks[i].quote)
        expect(order.strikes === 1 && order.s === `“${weeks[i].strike}”` && order.label === 'Wrong' && order.sBeforeLabel && order.labelBeforeQuote && i1 >= 0 && i1 < i2 && i2 < i3 && order.caption.includes(wordingEntry('week', 'wrong-note')), `012c: week ${i + 1} shows the wrong line, then "Wrong", then the quote (${JSON.stringify({ i1, i2, i3 })})`)
      } else {
        expect(order.strikes === 0 && order.label === null && !/Wrong/.test(order.text) && !order.text.includes(wordingEntry('week', 'wrong-note')), `012c: week ${i + 1} has no wrong line and shows the quote alone`)
      }
      const imgs = await page.$$eval('main img', (l) => l.map((x) => x.getAttribute('src')))
      const frames = (await page.$$('main figure')).length
      if (weeks[i].figure) {
        expect(books.includes(weeks[i].figure.src), `012a: week ${i + 1}: the figure ${weeks[i].figure.src} is in the Book`)
        expect(imgs.length === 1 && imgs[0].endsWith(weeks[i].figure.src) && frames === 1, `012a: week ${i + 1} shows its one figure (${JSON.stringify(imgs)})`)
      } else {
        expect(imgs.length === 0 && frames === 0, `012a: week ${i + 1} has no figure in the Book and shows none, with no empty frame (${imgs.length} images, ${frames} frames)`)
      }
    }
    const first = await page.request.get(`${base}/week/${w50.id}`)
    expect(first.status() === 200, '012b: /week/2026-w50 opens')
    expect((await page.request.get(`${base}/week/2026-w49`)).status() === 404, '012b: /week/2026-w49 is not found')
    const phone = await browser.newPage({ viewport: { width: 375, height: 800 } })
    await phone.goto(`${base}/week/${w50.id}`, { waitUntil: 'networkidle' })
    expect(await phone.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth) <= 0, '012a: no sideways scroll at 375 pixels')
  } finally {
    await browser.close()
  }
} else console.log('test:quotes: no BASE_URL; the page test is not run')

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('test:quotes: the schedule, the address rule and the check pass' + (base ? ', and the pages pass' : ''))
