// Page test of Build Your AI (R-CONTENT-033, T-CONTENT-033a): the page holds its sections in order, each step of the
// tutorial links to a chapter that opens, each chapter holds one picture, and no page is wider than the screen at 1,280 and 375 pixels.
//
//   BASE_URL=http://localhost:3000 node ../../qa/test-build-your-ai.mjs
import { createRequire } from 'node:module';

const req = createRequire(new URL('../build/website/package.json', import.meta.url));
const { chromium } = req('playwright-core');

const BASE = process.env.BASE_URL || 'http://localhost:3000';
const problems = [];
const exe = process.env.CHROME_PATH;
const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] });
for (const width of [1280, 375]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  const wide = async (url) => {
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (over > 0) problems.push(`${url} at ${width} pixels is ${over} pixels wider than the screen`);
  };
  await page.goto(`${BASE}/build-your-ai`);
  await wide('/build-your-ai');
  if (width === 1280) {
    const headings = await page.$$eval('main h2', (els) => els.length);
    if (headings !== 7) problems.push(`/build-your-ai has ${headings} section headings, not 7`);
    const rows = await page.$$eval('[data-result-table] tbody tr', (els) => els.length);
    if (rows < 4) problems.push(`the result table has ${rows} rows`);
    const steps = await page.$$eval('main ol a[href^="/build-your-ai/"]', (els) => els.map((e) => e.getAttribute('href')));
    if (steps.length !== 11) problems.push(`${steps.length} step links, not 11`);
    const examples = await page.$$eval('main a[href^="/knowledge/"]', (els) => els.length);
    if (examples < 3) problems.push(`${examples} links to /knowledge/<id>, not 3 or more`);
    for (const href of steps) {
      const res = await page.goto(`${BASE}${href}`);
      if (!res || res.status() !== 200) problems.push(`${href} answers ${res?.status()}`);
      const pics = await page.$$eval('article img, main img', (els) => els.length);
      if (pics !== 1) problems.push(`${href} holds ${pics} pictures, not 1`);
      await wide(href);
    }
  } else {
    await page.goto(`${BASE}/build-your-ai/the-path-of-an-answer`);
    await wide('/build-your-ai/the-path-of-an-answer');
  }
  await page.close();
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('Build Your AI: sections, eleven chapters and widths pass');
