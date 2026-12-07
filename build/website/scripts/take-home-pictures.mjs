// Takes the pictures of the home page's cards into public/home/ (R-SITE-002, T-SITE-002i):
//   - Private Cloud Manager: a crop of a screen of the application's own synthetic demo (its repository's test screenshot), given as PCM_SHOT;
//   - Your own vCenter: its Fleet screen, from the built copy in public/applications/your-own-vcenter/;
//   - the three tools: the tools' own pages, in the light and the dark theme.
// Run against a running site:  BASE_URL=http://localhost:3000 PCM_SHOT=/path/l2-agent-e2-panel.png node scripts/take-home-pictures.mjs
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
    ['more', '/tools', { x: 40, y: 380, width: 1120, height: 560 }],
  ]
  for (const theme of ['light', 'dark']) {
    for (const [name, path, clip] of tools) {
      await page.goto(`${base}${path}`, { waitUntil: 'networkidle' })
      await page.evaluate((t) => { document.documentElement.setAttribute('data-theme', t); document.querySelectorAll('nextjs-portal').forEach((e) => e.remove()) }, theme)
      await page.waitForTimeout(600)
      await save(await page.screenshot({ clip }), `tool-${name}-${theme}.webp`, 640, 320)
    }
  }
} finally { await browser.close() }
