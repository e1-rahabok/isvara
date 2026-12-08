// Test T-CONTENT-014a: the page of the I/O path infographic shows the SVG and the text of every box, and every link under it opens a section of the Book or of a note.
//   BASE_URL=http://localhost:3000 node ../../qa/test-io-path-page.mjs     (CHROME_PATH names a Chrome for Playwright)
import { ioPathText } from '../build/website/site-logic/infographics/ioPath.mjs'
import { wordingEntry } from './lib/wording.mjs'
import { req } from './lib/website-modules.mjs'

const wording = (file, entry) => wordingEntry(file, entry)
const STOPS = wording('infographic-io-path', 'stops')
const base = process.env.BASE_URL
if (!base) { console.log('test:io-path-page: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  const res = await page.goto(`${base}/infographics/io-path`, { waitUntil: 'networkidle' })
  expect(res.status() === 200, `014a: the page answers 200 (${res.status()})`)
  const img = await page.$eval('main img', (i) => ({ src: i.getAttribute('src'), ok: i.complete && i.naturalWidth > 0 }))
  expect(img.ok && img.src.endsWith('.svg'), `014a: the SVG loads (${JSON.stringify(img)})`)
  const svg = await page.request.get(`${base}${img.src}`)
  const svgText = await svg.text()
  const lines = ioPathText(wording)
  const text = (await page.textContent('[data-io-text]')).replace(/\s+/g, ' ')
  for (const l of lines) {
    const [head] = l.split(':')
    expect(text.includes(head.replace(/^\d+\. /, '')), `014a: the text under the drawing holds "${head}"`)
  }
  for (const l of lines.slice(0, 11)) expect(svgText.includes(l.split(':')[0].replace(/^\d+\. /, '').replace(/&/g, '&amp;')), `014a: the drawing holds the box "${l.split(':')[0]}"`)
  const links = await page.$$eval('[data-io-text] a', (l) => l.map((a) => a.getAttribute('href')))
  expect(links.length >= 11, `014a: every box has at least one link (${links.length})`)
  for (const href of [...new Set(links)]) {
    expect(/^\/read\//.test(href), `014a: ${href} is a section of the Book or of a note`)
    const [path, hash] = href.split('#')
    const p = await browser.newPage()
    const r = await p.goto(base + path, { waitUntil: 'domcontentloaded' })
    expect(r.status() === 200, `014a: ${path} resolves (${r.status()})`)
    if (hash) expect((await p.$(`[id="${hash}"]`)) !== null, `014a: ${href} names a heading that is on the page`)
    await p.close()
  }
  const phone = await browser.newPage({ viewport: { width: 375, height: 800 } })
  await phone.goto(`${base}/infographics/io-path`, { waitUntil: 'networkidle' })
  expect(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '014a: the page is no wider than a phone screen')
  // The text of the drawing stays readable on a phone: at 13 px in the drawing, a scale of 0.85 or more is about 11 px.
  const scale = await phone.$eval('main img', (i) => i.getBoundingClientRect().width / 860)
  expect(scale >= 0.85, `014a: the drawing keeps a readable size at 375 px (scale ${scale.toFixed(2)})`)

  // T-CONTENT-014b: no draft remark, the line where the drawing stops, noindex, and no listing anywhere else.
  expect((await page.$('[data-draft]')) === null && !/Draft|has not reviewed|not reviewed/.test(await page.textContent('main')), '014b: the page shows a draft remark')
  expect((await page.textContent('[data-io-stops]')).trim() === STOPS, '014b: the page says where the drawing stops')
  expect(svgText.includes(STOPS), '014b: the drawing says where it stops')
  expect((await page.$eval('meta[name=robots]', (m) => m.content)).includes('noindex'), '014b: the page itself is noindex')
  const address = '/infographics/io-path'
  for (const path of ['/sitemap.xml', '/llms.txt']) {
    const t = await (await page.request.get(base + path)).text()
    expect(!t.includes('io-path'), `014b: ${path} does not list the drawing`)
  }
  for (const path of ['/', '/learn', '/concept', '/tools', '/learn/storage', '/read/part-3/storage']) {
    const p = await browser.newPage()
    await p.goto(base + path, { waitUntil: 'domcontentloaded' })
    const hrefs = await p.$$eval('a', (l) => l.map((a) => a.getAttribute('href')))
    expect(!hrefs.includes(address), `014b: ${path} does not link to the drawing`)
    await p.close()
  }
  for (const q of ['io-path', 'infographic', 'I/O path of one write']) {
    const r = await (await page.request.get(`${base}/api/search?q=${encodeURIComponent(q)}`)).text()
    expect(!r.includes('io-path'), `014b: the search for "${q}" does not list the drawing`)
  }
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('io-path page tests pass')
