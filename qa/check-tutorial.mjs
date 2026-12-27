// Fails when the site's copy of the method tutorial differs from the pinned one (R-CONTENT-022, T-CONTENT-022a).
//
//   node ../../qa/check-tutorial.mjs            the copied files against book/tutorial/pin.json
//   node ../../qa/check-tutorial.mjs --built    also the built pages in .next, run after `next build`
//
// The pin holds the workspace commit and the SHA-256 of every tutorial file. A chapter the pin has and the
// site lacks, a chapter the site has and the pin lacks, and a copy or a built page whose text differs from the pin all fail.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { chapterSlug, checkTutorial } from '../build/website/site-logic/tutorial/tutorial.mjs';

const sha = (b) => createHash('sha256').update(b).digest('hex');
const pinned = JSON.parse(readFileSync('book/tutorial/pin.json', 'utf8')).files;

const site = {};
const dirs = [['book/tutorial', 'tutorial/', /\.md$|^steps\.json$/], ['public/tutorial/templates', 'tutorial/templates/', /\.md$/], ['public/tutorial/images', 'images/', /\.svg$/]];
for (const [dir, prefix, re] of dirs) {
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir)) if (re.test(name)) site[prefix + name] = sha(readFileSync(join(dir, name)));
}

let pages;
if (process.argv.includes('--built')) {
  pages = {};
  const out = '.next/server/app/how-its-built';
  for (const f of Object.keys(pinned)) {
    if (!/^tutorial\/[^/]+\.md$/.test(f)) continue;
    const file = join(out, `${chapterSlug(f)}.html`);
    if (!existsSync(file)) continue;
    const m = /data-source-sha256="([0-9a-f]{64})"/.exec(readFileSync(file, 'utf8'));
    if (m) pages[f] = m[1];
  }
}

const problems = checkTutorial({ pin: pinned, site, pages });
for (const p of problems) console.error(`FAIL ${p}`);
console.log(problems.length ? `${problems.length} problem(s)` : `the site matches the pin: ${Object.keys(pinned).length} files${pages ? `, ${Object.keys(pages).length} built pages` : ''}`);
process.exit(problems.length ? 1 : 0);
