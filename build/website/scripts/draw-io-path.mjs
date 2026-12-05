// Writes public/infographics/io-path.svg from site-logic/infographics/ioPath.mjs (R-CONTENT-014).
//   node scripts/draw-io-path.mjs           writes the file
//   node scripts/draw-io-path.mjs --check   fails when the file is not what the module draws
import { readFileSync, writeFileSync } from 'node:fs'
import { drawIoPath } from '../site-logic/infographics/ioPath.mjs'

const FILE = 'public/infographics/io-path.svg'
const svg = drawIoPath()
if (process.argv.includes('--check')) {
  let have = ''
  try { have = readFileSync(FILE, 'utf8') } catch { /* missing */ }
  if (have !== svg) { console.error(`${FILE} is not what site-logic/infographics/ioPath.mjs draws; run node scripts/draw-io-path.mjs`); process.exit(1) }
  console.log('io-path infographic: the SVG is what the module draws')
} else {
  writeFileSync(FILE, svg)
  console.log(`wrote ${FILE}`)
}
