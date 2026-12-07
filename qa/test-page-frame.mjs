// The frame of a page of the Book: T-CONTENT-006a, T-CONTENT-006b, T-CONTENT-007a, T-CONTENT-008a, T-CONTENT-019a.
//   node ../../qa/test-page-frame.mjs                                  006b and 008a on fixtures, no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-page-frame.mjs   also 006a, 007a and 019a in Chromium against a running build
//   CHECK_DOWNLOADS=1 ...                                           also asks the download to answer (it needs the edition's files in the store)
//   SHOTS=dir ...                                                   keeps the screenshots of 019a in dir
import { mkdirSync } from 'node:fs'
import { linkTargets, linkTitles, coursesOfPage, lessonOf } from '../build/website/site-logic/book-reading/pageFrame.mjs'
import { updatePageDates } from '../build/website/site-logic/book-reading/pageDates.mjs'
import { req } from './lib/website-modules.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }

// T-CONTENT-006b: a title is a link, a word that is not a title stays plain.
{
  const index = [
    { level: 1, title: 'Capacity Management', href: '/fixture/capacity-management#capacity-management' },
    { level: 1, title: 'Memory', href: '/fixture/memory#memory' },
    { level: 2, title: 'Overview', href: '/fixture/a#overview' },
    { level: 2, title: 'Overview', href: '/fixture/b#overview' },
    { level: 3, title: 'Deep Section', href: '/fixture/a#deep-section' },
  ]
  const targets = linkTargets(index)
  expect(targets.length === 1 && targets[0].title === 'Capacity Management', '006b: only a unique title of two words or more is a target (not "Memory", "Overview" twice, or a level 3 heading)')
  const out = linkTitles('See Capacity Management for sizing. Memory is not linked. Capacity Management again.\n\n# Capacity Management\n\n`Capacity Management` and [Capacity Management](/x) and <a href="/y">Capacity Management</a> stay.', targets)
  expect(out.includes('[Capacity Management](/fixture/capacity-management#capacity-management) for sizing'), '006b: the first mention of a title is a link')
  expect((out.match(/\]\(\/fixture\/capacity-management/g) ?? []).length === 1, '006b: the title is linked once')
  expect(out.includes('Memory is not linked'), '006b: a word that is not a target stays plain')
  expect(out.includes('# Capacity Management\n') && out.includes('`Capacity Management`') && out.includes('<a href="/y">Capacity Management</a>'), '006b: headings, code and existing links are left alone')
  expect(linkTitles('<table><tr><td>Capacity Management</td></tr></table>\n\nText.', targets) === '<table><tr><td>Capacity Management</td></tr></table>\n\nText.', '006b: the text of an HTML table is left alone, as Markdown is not read inside it')
  expect(linkTitles('Capacity Management here.', targets, ['Capacity Management']) === 'Capacity Management here.', '006b: a page does not link to itself')
  expect(linkTitles('Capacity Management here.', targets).replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') === 'Capacity Management here.', '006b: the words of the page do not change')
}

// T-CONTENT-006a, the lesson of a reader who came from a course.
{
  const courses = [{ id: 'cpu', name: 'CPU', lessons: [
    { n: 1, title: 'One', readFirst: [], sections: [{ book: 'part-3', page: 'cpu', anchor: 'architecture' }] },
    { n: 2, title: 'Two', readFirst: [], sections: [{ book: 'part-3', page: 'cpu', anchor: 'vm' }, { book: 'part-3', page: 'memory', anchor: 'm' }] },
  ] }]
  const uses = coursesOfPage(courses, 'part-3', 'cpu')
  expect(uses.length === 1 && uses[0].lessons.map((l) => l.n).join() === '1,2', '006a: a course lists the lessons that name the page')
  expect(coursesOfPage(courses, 'part-3', 'storage').length === 0, '006a: a page no lesson names has no course')
  const lessons = { cpu: [{ n: 1, title: 'One' }, { n: 2, title: 'Two' }] }
  expect(lessonOf(uses, lessons, 'cpu', '')?.next?.n === 2, '006a: from lesson 1 the next lesson is lesson 2')
  expect(lessonOf(uses, lessons, 'cpu', '#vm')?.lesson.n === 2 && lessonOf(uses, lessons, 'cpu', '#vm')?.next === null, '006a: the fragment picks the lesson, the last lesson has no next')
  expect(lessonOf(uses, lessons, '', '') === null && lessonOf(uses, lessons, 'memory', '') === null, '006a: with no course in the referrer there is no trail')
}

// T-CONTENT-008a: only a changed page's date moves; a correction shows both dates.
{
  const first = updatePageDates({}, { a: 'one', b: 'two' }, '2026-12-01')
  const second = updatePageDates(first, { a: 'one', b: 'two changed' }, '2026-12-08')
  expect(second.a.changed === '2026-12-01' && second.b.changed === '2026-12-08' && !second.b.corrected, '008a: with one changed page, only that page\'s date moves')
  const third = updatePageDates(second, { a: 'one', b: 'two fixed' }, '2026-12-15', ['b'])
  expect(third.b.changed === '2026-12-15' && third.b.corrected === '2026-12-15' && !third.a.corrected, '008a: marked a correction, the page shows both dates')
  const fourth = updatePageDates(third, { a: 'one', b: 'two fixed' }, '2026-12-22')
  expect(fourth.b.changed === '2026-12-15' && fourth.b.corrected === '2026-12-15', '008a: a page whose text did not change keeps both dates')
  const fifth = updatePageDates(third, { a: 'one', b: 'two fixed again' }, '2026-12-22')
  expect(fifth.b.changed === '2026-12-22' && fifth.b.corrected === '2026-12-15', '008a: a later change that is not a correction keeps the earlier correction date')
}

const base = process.env.BASE_URL
if (base) {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  try {
    const page = await browser.newPage()

    // T-CONTENT-006a in the browser.
    await page.goto(`${base}/read/part-3/cpu`)
    expect(await page.$('[data-report-mistake], [data-courses], [data-diagrams], [data-changed]') === null, '006a: nothing above the title: no trail line, courses, diagrams, report a mistake or date (E1, 2026-12-07)')
    expect(!/The Book\s*\/\s*Part 3/.test((await page.textContent('article')) ?? ''), '006a: the page shows no trail')
    expect((await page.$$eval('nav.sig-reader-nav a[aria-current="page"]', (e) => e.map((x) => x.textContent ?? ''))).some((t) => /CPU/.test(t)), '006a: the left list marks the chapter in view')
    const adj = (await page.textContent('article')) ?? ''
    expect(/← Previous\s*1\.3 · Modeling/.test(adj) && /Next →\s*2\.1 · Architecture/.test(adj), '006a: the chapter page walks on section by section: the previous page is 1.3 Modeling and the next is 2.1 Architecture (R-CONTENT-031)')
    expect(await page.$('[data-course-trail]') === null, '006a: opened directly, the page shows no lesson')
    await page.goto(`${base}/learn/cpu`)
    await page.locator('#lesson-1 a[href="/read/part-3/cpu/architecture"]').first().click()
    await page.waitForURL(/\/read\//)
    await page.waitForSelector('[data-course-trail]')
    const trail = (await page.textContent('[data-course-trail]')) ?? ''
    expect(/CPU course, lesson 1/.test(trail) && /Next lesson/.test(trail), `006a: opened from the CPU course's lesson 1, the page shows the lesson and "Next lesson" (got "${trail}")`)

    // T-CONTENT-006c: the layout of the page of the Book, light and dark, at four widths.
    const ratioOf = () => {
      const px = (el) => parseFloat(getComputedStyle(el).fontSize)
      const hs = [...document.querySelectorAll('.sig-prose h1, .sig-prose h2, .sig-prose h3, .sig-prose h4')]
      return hs.length > 1 ? px(hs[0]) / px(hs[1]) : 0
    }
    for (const scheme of ['light', 'dark']) {
      for (const width of [1440, 1024, 768, 375]) {
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme })
        const p = await ctx.newPage()
        await p.goto(`${base}/read/part-1/performance-management/baseline-profiling`, { waitUntil: 'networkidle' })
        const m = await p.evaluate(() => {
          const aside = document.querySelector('aside.sig-reader-rail')
          const nav = document.querySelector('nav[aria-label="The guide"]')
          const art = document.querySelector('main article')
          const cur = nav && nav.querySelector('a[aria-current="page"]')
          const nested = cur && cur.nextElementSibling
          const heads = [...document.querySelectorAll('main article h2, main article h3, main article h4')].map((h) => h.textContent.trim())
          const listed = nested ? [...nested.querySelectorAll('a[data-anchor]')].map((a) => a.textContent.trim()) : []
          return {
            aside: !!aside,
            onThisPage: /On this page/i.test(document.body.innerText),
            askCard: /Ask about this chapter/.test(document.body.innerText),
            over: document.documentElement.scrollWidth - innerWidth,
            nestedCount: listed.length,
            articleWidth: art ? art.getBoundingClientRect().width : 0,
            navRight: nav ? nav.getBoundingClientRect().right : 0,
            artLeft: art ? art.getBoundingClientRect().left : 0,
            columns: new Set([...document.querySelectorAll('main > *')].filter((e) => e.getBoundingClientRect().height > 0).map((e) => Math.round(e.getBoundingClientRect().left / 40))).size,
          }
        })
        const ratio = await p.evaluate(ratioOf)
        const tag = `006c: ${scheme} ${width} px`
        expect(ratio >= 1.2 && ratio <= 1.8, `${tag}: the title is ${ratio.toFixed(2)} times the heading under it, not 1.2 to 1.8`)
        expect(m.over <= 1, `${tag}: the page is ${m.over} px wider than the screen`)
        expect(!m.aside, `${tag}: the right column is still on the page`)
        expect(!m.onThisPage, `${tag}: the text "On this page" is still on the page`)
        expect(!m.askCard, `${tag}: the card "Ask about this chapter" is drawn before E1 decides`)
        expect(m.nestedCount > 0, `${tag}: the headings of the section are not nested under it in the left list`)
        if (width >= 1024) expect(m.artLeft >= m.navRight - 1 && m.columns <= 2, `${tag}: the page has more than two columns`)
        if (width >= 1440) expect(m.articleWidth >= 760, `${tag}: the text is only ${m.articleWidth.toFixed(0)} px wide`)
        await ctx.close()
      }
    }
    // Every title of the left list on one line from 1024 px up: the chapters and sections of every Part, the introductions and the technical notes.
    {
      await page.goto(`${base}/learn`)
      const titles = await page.$$eval('[data-chapter] > a, [data-section] a, [data-intro] a', (els) => els.map((e) => (e.textContent ?? '').trim().replace(/\s+/g, ' ')))
      expect(titles.length > 100, `006c: /learn lists ${titles.length} titles`)
      for (const width of [1024, 1440]) {
        const ctx = await browser.newContext({ viewport: { width, height: 900 } })
        const p = await ctx.newPage()
        await p.goto(`${base}/read/part-1/performance-management/baseline-profiling`, { waitUntil: 'networkidle' })
        const bad = await p.evaluate((all) => {
          const nav = document.querySelector('nav.sig-reader-nav')
          const rows = [...nav.querySelectorAll('a')]
          const notes = rows.filter((a) => !a.dataset.num).map((a) => (a.textContent ?? '').trim())
          const deep = nav.querySelector('a[data-num="2.1"]')
          const probe = deep.cloneNode(false)
          probe.removeAttribute('href')
          deep.parentElement.append(probe)
          const line = parseFloat(getComputedStyle(deep).lineHeight) || 20
          const wrapped = []
          for (const t of new Set([...all, ...notes])) {
            probe.textContent = t
            if (probe.getBoundingClientRect().height > line + 14) wrapped.push(t)
          }
          return wrapped
        }, titles)
        expect(bad.length === 0, `006c: at ${width} px these titles wrap in the left list: ${bad.join(' | ')}`)
        await ctx.close()
      }
    }
    // The title against the heading under it, on every page of the sitemap that has both.
    {
      const sm = await (await fetch(`${base}/sitemap.xml`)).text()
      const addrs = [...sm.matchAll(/<loc>[^<]*?(\/read\/[^<]+)<\/loc>/g)].map((x) => x[1])
      const odd = []
      for (const a of addrs) {
        await page.goto(`${base}${a}`, { waitUntil: 'domcontentloaded' })
        const r = await page.evaluate(ratioOf)
        if (r !== 0 && (r < 1.2 || r > 1.8)) odd.push(`${a} ${r.toFixed(2)}`)
      }
      expect(odd.length === 0, `006c: the title is not 1.2 to 1.8 times the heading under it on ${odd.join(', ')}`)
    }

    // T-CONTENT-028c: the sidebar shows the chapters of the open Part, and the sections under the open chapter.
    const sidebar = async (path) => {
      await page.goto(`${base}${path}`)
      return page.$$eval('nav.sig-reader-nav a[data-num]', (els) => els.map((e) => ({ num: e.dataset.num, text: (e.textContent ?? '').trim(), current: e.getAttribute('aria-current') === 'page' })))
    }
    const s1 = await sidebar('/read/part-1/performance-management')
    const top1 = s1.filter((x) => !x.num.includes('.')).map((x) => x.num).join()
    expect(top1 === '1,2,3,4,5', `028c: the sidebar of Part 1 shows chapters 1,2,3,4,5 (got ${top1})`)
    expect(s1.some((x) => x.text === '2 · Performance Management' && x.current), '028c: the sidebar shows "2 · Performance Management" as the open page')
    expect(s1.filter((x) => x.num.startsWith('2.')).map((x) => x.num).join() === '2.1,2.2,2.3,2.4,2.5', '028c: chapter 2 shows its five sections 2.1 to 2.5 under it')
    expect(!s1.some((x) => /^1\.\d/.test(x.num)), '028c: only the open chapter lists its sections')
    const s3 = await sidebar('/read/part-3/provider-objects')
    const top3 = s3.filter((x) => !x.num.includes('.')).map((x) => x.num).join()
    expect(top3 === '1,2,3,4,5,6,7,8', `028c: the sidebar of Part 3 shows 8 chapters (got ${top3})`)
    const sec7 = s3.filter((x) => x.num.startsWith('7.')).map((x) => `${x.num} ${x.text.replace(/^[\d.]+ · /, '')}`).join('|')
    expect(sec7 === '7.1 Overview|7.2 Performance|7.3 Capacity|7.4 Other Metrics|7.5 esxtop', `028c: chapter 7 of Part 3 shows its five sections (got ${sec7})`)
    const s4 = await sidebar('/read/part-4/sddc-vs-iaas')
    expect(s4.filter((x) => !x.num.includes('.')).map((x) => x.num).join() === '3,4', '028c: Part 4 keeps the Word numbers 3 and 4')
    const s2 = await sidebar('/read/part-2/performance')
    expect(s2.filter((x) => !x.num.includes('.')).map((x) => x.num).join() === '1,2,3,4,5,6,7,8,9,10' && s2.filter((x) => x.num.startsWith('4.')).length === 9, '028c: Part 2 shows chapters 1 to 10, with the nine sections of chapter 4 under Performance')

    // T-CONTENT-028d: the panel of the Book's home page lists the chapters of each Part, and the sections one level in.
    await page.goto(`${base}/learn`)
    const panel = async (id) => page.$$eval(`#book details:nth-of-type(${id}) li[data-chapter]`, (els) => els.map((e) => ({ num: e.getAttribute('data-chapter'), title: (e.querySelector('a')?.textContent ?? '').trim(), sections: [...e.querySelectorAll('li[data-section]')].map((x) => (x.textContent ?? '').trim()) })))
    const p1 = await panel(2)
    const p3 = await panel(4)
    expect(p1.length === 5, `028d: the panel lists 5 chapters under Part 1 (got ${p1.length})`)
    expect(p3.length === 8, `028d: the panel lists 8 chapters under Part 3 (got ${p3.length})`)
    const withPerformance = p3.filter((c) => c.sections.some((x) => /^\d+\.\d+ Performance$/.test(x)))
    expect(withPerformance.length === 1 && withPerformance[0].title.includes('Provider Objects'), `028d: "Performance" is a section under Provider Objects of Part 3 and under no other chapter (got ${withPerformance.map((c) => c.title).join()})`)
    expect(!p3.some((c) => /^(Performance|Capacity|Other Metrics|esxtop)$/.test(c.title.replace(/^[\d.]+\s*/, ''))), '028d: no section of Provider Objects stands beside a chapter')

    // T-CONTENT-007a.
    await page.goto(`${base}/read/part-1/capacity-management`)
    const foot = (await page.textContent('footer[data-edition]')) ?? ''
    expect(/Part 1/.test(foot) && /edition/.test(foot), '007a: the footer names Part 1 and its edition')
    const dl = await page.getAttribute('footer[data-edition] a', 'href')
    expect(dl === '/api/download/part-1', `007a: the footer links to the download of Part 1 (got ${dl})`)
    if (process.env.CHECK_DOWNLOADS) {
      const r = await fetch(`${base}${dl}`, { redirect: 'manual' })
      expect(r.status === 200 || r.status === 307, `007a: the download answers 200 or 307 (got ${r.status})`)
    } else console.log('007a: the download\'s answer is not run: the edition\'s files are not in the store yet (set CHECK_DOWNLOADS=1 after the upload)')

    // T-CONTENT-019a.
    const shots = process.env.SHOTS
    if (shots) mkdirSync(shots, { recursive: true })
    for (const [width, height] of [[375, 800], [1280, 900]]) {
      for (const theme of ['dark', 'light']) {
        const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: theme })
        const p = await ctx.newPage()
        await p.addInitScript((t) => { try { localStorage.setItem('iops:theme', t) } catch { /* no storage */ } }, theme)
        for (const path of ['/read/part-3/cpu', '/learn/cpu', '/learn']) {
          await p.goto(`${base}${path}`, { waitUntil: 'load' })
          const wide = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth)
          expect(wide <= 1, `019a: ${path} at ${width} px in the ${theme} theme is ${wide} px wider than the screen`)
          if (shots) await p.screenshot({ path: `${shots}/${path.replace(/\W+/g, '-').replace(/^-/, '')}-${width}-${theme}.png` })
        }
        if (width === 375) {
          await p.goto(`${base}/learn/cpu`)
          const nums = await p.$$eval('[id^="lesson-"]', (els) => els.map((e) => Number(e.id.slice(7))))
          expect(nums.length > 1 && nums.every((n, i) => n === i + 1), `019a: the course page at 375 px shows its lessons in order (got ${nums.join()})`)
        }
        await ctx.close()
      }
    }
    console.log('019a: the invitation of R-SITE-008 at 375 px is tested by qa/test-menu.mjs')
  } finally {
    await browser.close()
  }
}

if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log(`page frame tests pass${base ? ' (with the browser)' : ' (no server)'}`)
