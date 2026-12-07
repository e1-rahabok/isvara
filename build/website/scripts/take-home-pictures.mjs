// Takes the pictures of the home page's cards into public/home/ (R-SITE-002, T-SITE-002i):
//   - Private Cloud Manager: a crop of a screen of the application's own synthetic demo (its repository's test screenshot), given as PCM_SHOT;
//   - Your own vCenter: its Fleet screen, from the built copy in public/applications/your-own-vcenter/;
//   - the Capacity planner and the TCO calculator: the tools' own pages, in the light and the dark theme;
//   - More tools: a drawing of six icons, in the light and the dark theme.
// Run against a running site:  BASE_URL=http://localhost:3000 PCM_SHOT=/path/l2-agent-e2-panel.png node scripts/take-home-pictures.mjs
//   (More tools is drawn, not photographed.)
// Every picture is a WebP of 640 pixels wide, under 40 kB; the home page shows each with its width and height.
import { mkdirSync, statSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const { chromium } = require('playwright-core')
const sharp = require('sharp')
const base = process.env.BASE_URL
if (!base) throw new Error('BASE_URL names the running site')
const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH
mkdirSync('public/home', { recursive: true })

const save = async (input, out, w, h, quality = 72) => {
  await sharp(input).resize(w, h, { fit: 'cover', position: 'left top' }).webp({ quality, effort: 6 }).toFile(`public/home/${out}`)
  const kb = Math.round(statSync(`public/home/${out}`).size / 1024)
  console.log(`public/home/${out} ${w}x${h} ${kb} kB`)
  if (kb > 40) throw new Error(`${out} is over 40 kB`)
}

// "More tools": not a screenshot, because the card is narrow and a screen of the tools page cannot be read at its size. An illustration of six
// tiles, one for each tool, in the site's colours (shapes only, no text): a line chart, bars, a stacked bar, a coin, a host with an arrow, a magnifier.
const tile = (x, y, glyph, c) => `<rect x="${x}" y="${y}" width="180" height="130" rx="18" fill="${c.panel}" stroke="${c.line}" stroke-width="3"/>${glyph(x + 90, y + 65, c)}`
const glyphs = [
  (cx, cy, c) => `<polyline points="${cx - 50},${cy + 28} ${cx - 20},${cy - 4} ${cx + 8},${cy + 12} ${cx + 50},${cy - 34}" fill="none" stroke="${c.accent}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  (cx, cy, c) => [0, 1, 2, 3].map((i) => `<rect x="${cx - 46 + i * 25}" y="${cy + 34 - [30, 56, 42, 68][i]}" width="18" height="${[30, 56, 42, 68][i]}" rx="4" fill="${i === 3 ? c.accent : c.mute}"/>`).join(''),
  (cx, cy, c) => `<rect x="${cx - 52}" y="${cy - 16}" width="62" height="32" rx="6" fill="${c.accent}"/><rect x="${cx + 12}" y="${cy - 16}" width="26" height="32" rx="6" fill="${c.mute}"/><rect x="${cx + 40}" y="${cy - 16}" width="12" height="32" rx="6" fill="${c.line}"/>`,
  (cx, cy, c) => `<circle cx="${cx}" cy="${cy}" r="38" fill="none" stroke="${c.accent}" stroke-width="9"/><rect x="${cx - 5}" y="${cy - 20}" width="10" height="40" rx="4" fill="${c.mute}"/>`,
  (cx, cy, c) => `<rect x="${cx - 50}" y="${cy - 8}" width="52" height="36" rx="6" fill="${c.mute}"/><path d="M${cx + 14},${cy - 30} H${cx + 48} M${cx + 36},${cy - 42} L${cx + 50},${cy - 30} L${cx + 36},${cy - 18}" fill="none" stroke="${c.accent}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>`,
  (cx, cy, c) => `<circle cx="${cx - 8}" cy="${cy - 8}" r="28" fill="none" stroke="${c.accent}" stroke-width="9"/><path d="M${cx + 14},${cy + 14} L${cx + 40},${cy + 40}" stroke="${c.mute}" stroke-width="10" stroke-linecap="round"/>`,
]
const moreSvg = (c) => `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="320" viewBox="0 0 640 320"><rect width="640" height="320" fill="${c.bg}"/>${glyphs.map((g, i) => tile(30 + (i % 3) * 200, 20 + Math.floor(i / 3) * 150, g, c)).join('')}</svg>`
const COLOURS = {
  light: { bg: '#f3f4f1', panel: '#ffffff', line: '#d5d8d0', accent: '#5a8a00', mute: '#8a8f86' },
  dark: { bg: '#0e1014', panel: '#15181e', line: '#2c323b', accent: '#d2f04a', mute: '#6b7280' },
}

const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] })
try {
  if (process.env.PCM_SHOT) {
    const m = await sharp(process.env.PCM_SHOT).metadata()
    const w = Math.round((m.height * 4) / 3)
    await save(await sharp(process.env.PCM_SHOT).extract({ left: m.width - w, top: 0, width: w, height: m.height }).toBuffer(), 'pcm.webp', 640, 480)
  }
  const page = await browser.newPage({ viewport: { width: 1200, height: 960 } })
  await page.goto(`${base}/applications/your-own-vcenter/index.html`, { waitUntil: 'networkidle' })
  await save(await page.screenshot({ clip: { x: 0, y: 48, width: 1200, height: 900 } }), 'vcenter.webp', 640, 480)
  const tools = [
    ['capacity', '/tools/capacity-planner', { x: 40, y: 150, width: 1120, height: 560 }],
    ['tco', '/tools/tco-calculator', { x: 40, y: 130, width: 1120, height: 560 }],
  ]
  for (const theme of ['light', 'dark']) {
    await save(Buffer.from(moreSvg(COLOURS[theme])), `tool-more-${theme}.webp`, 640, 320)
    for (const [name, path, clip] of tools) {
      await page.goto(`${base}${path}`, { waitUntil: 'networkidle' })
      await page.evaluate((t) => { document.documentElement.setAttribute('data-theme', t); document.querySelectorAll('nextjs-portal').forEach((e) => e.remove()) }, theme)
      await page.waitForTimeout(600)
      await save(await page.screenshot({ clip }), `tool-${name}-${theme}.webp`, 640, 320)
    }
  }
} finally { await browser.close() }
