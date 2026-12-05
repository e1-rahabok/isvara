// Test T-CONTENT-024b: /knowledge/<id> of a file of the export shows the file's text and the note that it is written for an AI model.
//   BASE_URL=http://localhost:3000 node ../../qa/test-knowledge-page.mjs     (CHROME_PATH names a Chrome for Playwright)
import { field, readExport } from '../build/website/scripts/lib/export-reader.mjs'
import { KNOWLEDGE_NOTE } from '../build/website/site-logic/book-reading/knowledgeFile.mjs'
import { req } from './lib/website-modules.mjs'

const base = process.env.BASE_URL
if (!base) { console.log('test:knowledge-page: no BASE_URL; nothing run'); process.exit(0) }
const problems = []
const expect = (ok, name) => { if (!ok) problems.push(name) }
const records = readExport().records.map((r) => ({ id: field(r, 'id'), title: field(r, 'title'), sections: field(r, 'sections') ?? [] }))
const rec = records.find((r) => r.id.includes('/') && r.sections.some((s) => (s.text ?? '').trim().length > 80))
const section = rec.sections.find((s) => (s.text ?? '').trim().length > 80)
const words = section.text.replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w.length > 5).slice(0, 4)
const { chromium } = req('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } })
  const res = await page.goto(`${base}/knowledge/${rec.id}`, { waitUntil: 'networkidle' })
  expect(res.status() === 200, `024b: /knowledge/${rec.id} answers 200 (${res.status()})`)
  const note = await page.textContent('[data-knowledge-note]')
  expect(note.includes(KNOWLEDGE_NOTE), '024b: the page carries the note that the file is written for an AI model')
  expect((await page.textContent('h1')).trim() === rec.title, `024b: the page names the file "${rec.title}"`)
  const text = await page.textContent('main')
  for (const w of words) expect(text.includes(w), `024b: the text of the file shows "${w}"`)
  expect(await page.$eval('a[href="/learn"]', (a) => !!a), '024b: the note links to the Book')
  expect((await page.$eval('meta[name=robots]', (m) => m.content)).includes('noindex'), '024b: the page is not indexed')
  const miss = await page.goto(`${base}/knowledge/no/such-file`)
  expect(miss.status() === 404, `024b: a file the export lacks answers 404 (${miss.status()})`)
  const phone = await browser.newPage({ viewport: { width: 375, height: 800 } })
  await phone.goto(`${base}/knowledge/${rec.id}`, { waitUntil: 'networkidle' })
  expect(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '024b: the page is no wider than a phone screen')
} finally {
  await browser.close()
}
if (problems.length) { console.error(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1) }
console.log('knowledge page tests pass')
