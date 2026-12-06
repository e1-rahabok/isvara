// T-WORDING-004b (R-WORDING-004): the page reads its wording file. A copy of the wording folder with a changed title is planted
// (WORDING_DIR), the site runs on it, and the home page shows the planted title at 1,280 and at 375 pixels, with no change of code.
//   node ../../qa/test-wording-page.mjs     (from build/website; needs npm ci; CHROME_PATH names a Chrome for Playwright)
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { req } from './lib/website-modules.mjs';

const PORT = process.env.PORT || '3917';
const FIXTURE_TITLE = 'Fixture title';
const dir = mkdtempSync(join(tmpdir(), 'wording-'));
cpSync(new URL('../build/website/wording/', import.meta.url).pathname, dir, { recursive: true });
const home = readFileSync(join(dir, 'home.md'), 'utf8').replace(/(## hero-title\n<!--.*?-->\n).*\n/, `$1${FIXTURE_TITLE}\n`);
writeFileSync(join(dir, 'home.md'), home);

const server = spawn('npx', ['next', 'dev', '-p', PORT], { cwd: new URL('../build/website/', import.meta.url).pathname, env: { ...process.env, WORDING_DIR: dir, NEXT_PUBLIC_BOTID_OFF: '1' }, stdio: 'ignore' });
const stop = () => { server.kill('SIGTERM'); rmSync(dir, { recursive: true, force: true }); };
const problems = [];
try {
  const base = `http://localhost:${PORT}`;
  for (let i = 0; i < 120; i++) { try { if ((await fetch(base + '/')).ok) break; } catch { /* not up yet */ } await new Promise((r) => setTimeout(r, 1000)); }
  const { chromium } = req('playwright-core');
  const exe = process.env.CHROME_PATH || process.env.CHROMIUM_PATH;
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : { channel: 'chrome' }), args: ['--no-sandbox'] });
  for (const w of [1280, 375]) {
    const page = await (await browser.newContext({ viewport: { width: w, height: 900 } })).newPage();
    await page.goto(base + '/', { waitUntil: 'networkidle' });
    const h1 = (await page.locator('h1').first().textContent() || '').trim();
    if (h1 !== FIXTURE_TITLE) problems.push(`at ${w} px the title reads "${h1}", not the planted "${FIXTURE_TITLE}"`);
  }
  await browser.close();
} finally { stop(); }
if (problems.length) { console.log(problems.map((p) => `FAIL ${p}`).join('\n')); process.exit(1); }
console.log(`test:wording-page: the home page shows the planted title at 1,280 and at 375 pixels`);
