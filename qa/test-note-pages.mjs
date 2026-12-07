// T-CONTENT-025b, T-CONTENT-025c (R-CONTENT-025).
//   node ../../qa/test-note-pages.mjs                                  025b on a fixture note, no server
//   BASE_URL=http://localhost:3000 node ../../qa/test-note-pages.mjs   also 025c in Chromium against a running build
import { noteHtml } from '../build/website/site-logic/book-reading/noteHtml.mjs'
import { diagramKey } from '../build/website/site-logic/book-reading/noteBlocks.mjs'
import { req } from './lib/website-modules.mjs'

const problems = []
const expect = (ok, what) => { if (!ok) problems.push(what) }

// T-CONTENT-025b: a fixture note's words appear in order; its Mermaid block becomes an SVG and its formula MathML; no source stays as text.
{
  const source = 'flowchart LR\n  a[Alpha] --> b[Beta]'
  const md = ['# Fixture note', '', 'First paragraph before the diagram.', '', '```mermaid', source, '```', '', 'Second paragraph, then a formula $x = y^2$ in the line, and last words.', ''].join('\n')
  const html = noteHtml(md, (key) => (key === diagramKey(source) ? '<svg xmlns="http://www.w3.org/2000/svg"><text>Alpha</text></svg>' : undefined))
  const text = html.replace(/<svg[\s\S]*?<\/svg>/g, ' SVG ').replace(/<math[\s\S]*?<\/math>/g, ' MATH ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  const at = ['Fixture note', 'First paragraph before the diagram', 'SVG', 'Second paragraph', 'MATH', 'last words'].map((w) => text.indexOf(w))
  expect(at.every((n, i) => n >= 0 && (i === 0 || n > at[i - 1])), `025b: the words, the drawing and the formula appear in order (got ${at.join()})`)
  expect(/<svg/.test(html) && !/language-mermaid|flowchart LR|--&gt;/.test(html), '025b: the Mermaid block is an SVG and its source is not on the page')
  expect(/<math/.test(html) && !/\$x = y\^2\$|\\frac|class="katex-html"/.test(html), '025b: the formula is MathML and no TeX source is on the page')
  let threw = false
  try { noteHtml(md, () => undefined) } catch { threw = true }
  expect(threw, '025b: a diagram with no drawing fails the build')
}

const base = process.env.BASE_URL
if (base) {
  const { chromium } = req('playwright-core')
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
  try {
    const page = await browser.newPage()
    await page.goto(`${base}/read/part-3/cpu/architecture`)
    const link = page.locator('a[href="/read/notes/vmware-vsphere-numa-architecture-and-sizing-guide"]').first()
    expect(await link.count() > 0, '025c: the section "CPU vs vCPU" of /read/part-3/cpu/architecture links to the note on NUMA')
    expect(/Technical note/.test((await page.textContent('[data-note-link]')) ?? ''), '025c: the section shows "Technical note"')
    await page.goto(`${base}/read/notes/vmware-vsphere-numa-architecture-and-sizing-guide`)
    expect(await page.locator('a[href^="/read/part-3/cpu/architecture#cpu-vs-vcpu"]').count() > 0, '025c: the note links back to the section')
    await page.goto(`${base}/learn/cpu`)
    expect(((await page.textContent('#lesson-4')) ?? '').includes('NUMA'), '025c: lesson 4 of the CPU course lists the note')
    await page.goto(`${base}/read/notes/windows-disk-queue-architecture-i-o-data-path`)
    expect(await page.locator('figure.note-diagram svg').count() > 0, '025c: a diagram of a note shows as a drawing')
    // The page is dark by default: the text of every box must be dark on its light fill, not the page's light text.
    const light = await page.evaluate(() => {
      const bad = []
      for (const el of document.querySelectorAll('figure.note-diagram foreignObject div, figure.note-diagram foreignObject span, figure.note-diagram foreignObject p')) {
        if (!el.textContent.trim()) continue
        const m = getComputedStyle(el).color.match(/\d+/g).map(Number)
        if ((m[0] + m[1] + m[2]) / 3 > 110) bad.push(el.textContent.trim().slice(0, 30))
      }
      return bad
    })
    expect(light.length === 0, `025c: text in a diagram is dark in the dark theme (light: ${light.slice(0, 3).join(' | ')})`)
    expect(await page.locator('math').count() > 0, '025c: a formula of a note shows as MathML')
    const wide = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(wide <= 1, `025c: the note at desktop width is no wider than the screen (${wide})`)
    // No label of a diagram is cut off: its text fits the box the drawing gave it, on every note, in both themes.
    const { readFileSync } = await import('node:fs')
    const ids = JSON.parse(readFileSync('book/book-notes.json', 'utf8')).filter((n) => n.kind === 'note').map((n) => n.id)
    for (const theme of ['dark', 'light']) {
      for (const id of ids) {
        await page.goto(`${base}/read/notes/${id}`)
        await page.evaluate((t) => document.documentElement.setAttribute('data-theme', t), theme)
        const cut = await page.evaluate(() => [...document.querySelectorAll('figure.note-diagram foreignObject')].filter((fo) => { const d = fo.firstElementChild; if (!d) return false; const a = fo.getBoundingClientRect(), c = d.getBoundingClientRect(); return c.height > a.height + 1 || c.width > a.width + 1 }).map((fo) => fo.textContent.trim().slice(0, 30)))
        expect(cut.length === 0, `025c: no label of a diagram is cut off in ${id}, ${theme} (cut: ${cut.slice(0, 3).join(' | ')})`)
      }
    }

    const phone = await browser.newPage({ viewport: { width: 375, height: 800 } })
    await phone.goto(`${base}/read/notes/windows-disk-queue-architecture-i-o-data-path`)
    const w2 = await phone.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(w2 <= 1, `025c: the note at 375 px is no wider than the screen (${w2})`)
  } finally {
    await browser.close()
  }
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log(`note page tests pass${base ? ' (with the browser)' : ' (no server)'}`)
