// Draws the Mermaid diagrams of the technical notes into book/note-diagrams/<key>.svg (R-CONTENT-025), the only step that needs a browser.
//   node scripts/render-note-diagrams.mjs            draws the diagrams that have no SVG yet
//   node scripts/render-note-diagrams.mjs --check    fails when a diagram of a note has no SVG, or an SVG belongs to no diagram
// The refresh workflow runs it after taking the export. Text stays text in the SVG (no HTML labels), so search and a screen reader read it.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { DIAGRAM_DIR, diagramKey, mermaidBlocks } from '../site-logic/book-reading/noteBlocks.mjs'

const NOTES = 'book/notes'
const check = process.argv.includes('--check')
const sources = new Map()
for (const f of existsSync(NOTES) ? readdirSync(NOTES).filter((n) => n.endsWith('.md')) : []) {
  for (const s of mermaidBlocks(readFileSync(`${NOTES}/${f}`, 'utf8'))) sources.set(diagramKey(s), s)
}
const have = new Set(existsSync(DIAGRAM_DIR) ? readdirSync(DIAGRAM_DIR).filter((f) => f.endsWith('.svg')).map((f) => f.slice(0, -4)) : [])
const missing = [...sources.keys()].filter((k) => !have.has(k))
const stray = [...have].filter((k) => !sources.has(k))
if (check) {
  const broken = [...have].filter((k) => /Unsupported markdown/.test(readFileSync(`${DIAGRAM_DIR}/${k}.svg`, 'utf8')))
  if (broken.length) {
    console.error(`note diagrams: ${broken.length} SVG show "Unsupported markdown" in place of a label (${broken.join(', ')}): a label starts like a Markdown list`)
    process.exit(1)
  }
  if (missing.length || stray.length) {
    console.error(`note diagrams: ${missing.length} with no SVG (${missing.join(', ')}), ${stray.length} SVG with no diagram (${stray.join(', ')}); run node scripts/render-note-diagrams.mjs`)
    process.exit(1)
  }
  console.log(`note diagrams: ${sources.size} diagrams, each with its SVG`)
  process.exit(0)
}
if (!missing.length) { console.log(`note diagrams: all ${sources.size} drawn`); process.exit(0) }
mkdirSync(DIAGRAM_DIR, { recursive: true })
const { chromium } = await import('playwright-core')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
try {
  const page = await browser.newPage()
  await page.setContent('<!doctype html><html><body></body></html>')
  await page.addScriptTag({ path: 'node_modules/mermaid/dist/mermaid.min.js' })
  await page.evaluate(() => window.mermaid.initialize({ startOnLoad: false, theme: 'neutral', securityLevel: 'strict', flowchart: { htmlLabels: true, wrappingWidth: 400 }, fontFamily: 'Arial, Helvetica, sans-serif' }))
  // The note's text is the author's and is never edited. Mermaid's timeline reads the colon of a time such as 00:00 as its own
  // separator, so only the text handed to Mermaid shows that colon as a look-alike (U+A789).
  // A label that starts "1. " is read by Mermaid as a Markdown list and drawn as "Unsupported markdown: list": the point is escaped with a backslash.
  const forMermaid = (src) => {
    const t = /^timeline\b/m.test(src) ? src.replace(/^(\s+)(\d{1,2}):(\d{2})(\s+:)/gm, '$1$2\uA789$3$4') : src
    return t.replace(/(["\[(])(\d+)\.(\s)/g, '$1$2\\.$3')
  }
  for (const key of missing) {
    const svg = await page.evaluate(async ([k, src]) => (await window.mermaid.render(`d${k}`, src)).svg, [key, forMermaid(sources.get(key))])
    writeFileSync(`${DIAGRAM_DIR}/${key}.svg`, svg + '\n')
    console.log(`drew ${key}`)
  }
} finally {
  await browser.close()
}
