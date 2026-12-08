// Writes public/infographics/io-path.svg from site-logic/infographics/ioPath.mjs and wording/infographic-io-path.md (R-CONTENT-014).
//   node scripts/draw-io-path.mjs           writes the file
//   node scripts/draw-io-path.mjs --check   fails when the file is not what the module draws
import { readFileSync, writeFileSync } from 'node:fs'
import { drawIoPath } from '../site-logic/infographics/ioPath.mjs'
import { parseWording } from '../site-logic/wording/parse.mjs'

const FILE = 'public/infographics/io-path.svg'
// The words are in wording/infographic-io-path.md (R-WORDING-006).
const words = Object.fromEntries(parseWording(readFileSync('wording/infographic-io-path.md', 'utf8')).entries.map((e) => [e.name, e.value]))
const wording = (file, entry) => { if (words[entry] === undefined) throw new Error(`wording/${file}.md has no entry ${entry}`); return words[entry] }
const svg = drawIoPath(wording)
if (process.argv.includes('--check')) {
  let have = ''
  try { have = readFileSync(FILE, 'utf8') } catch { /* missing */ }
  if (have !== svg) { console.error(`${FILE} is not what site-logic/infographics/ioPath.mjs draws; run node scripts/draw-io-path.mjs`); process.exit(1) }
  console.log('io-path infographic: the SVG is what the module draws')
} else {
  writeFileSync(FILE, svg)
  console.log(`wrote ${FILE}`)
}
