// Copies the pages of the Build Your AI guide from the workspace repository, unchanged, at one commit (R-CONTENT-034).
//
//   node scripts/sync-build-your-ai.mjs <path to a clone of private-cloud-workspace> [commit]
//
// Writes book/build-your-ai/*.md (the pages), public/build-your-ai/*.svg (their pictures) and
// book/build-your-ai/pin.json, which holds the commit and the SHA-256 of every file. Nothing is edited by hand:
// change a page in the workspace, then run this with the new commit. qa/check-build-your-ai.mjs fails when a
// copied file or the pin differ.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [source, ref = 'origin/main'] = process.argv.slice(2);
if (!source) { console.error('usage: node scripts/sync-build-your-ai.mjs <workspace clone> [commit]'); process.exit(2); }
const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
const commit = git('rev-parse', ref).trim();
const listed = git('ls-tree', '-r', '--name-only', commit, 'tutorial-build-your-ai').split('\n').filter(Boolean);
const chapters = listed.filter((f) => /^tutorial-build-your-ai\/\d\d-[a-z0-9-]+\.md$/.test(f));
const pictures = listed.filter((f) => /^tutorial-build-your-ai\/images\/[a-z0-9-]+\.svg$/.test(f));

// result.json is written by take-benchmark.mjs and stays.
rmSync('public/build-your-ai', { recursive: true, force: true });
mkdirSync('book/build-your-ai', { recursive: true });
for (const f of readdirSync('book/build-your-ai')) if (f.endsWith('.md') || f === 'pin.json') rmSync(join('book/build-your-ai', f));
mkdirSync('public/build-your-ai/images', { recursive: true });

const sha = (b) => createHash('sha256').update(b).digest('hex');
const files = {};
for (const f of chapters) {
  const body = git('show', `${commit}:${f}`);
  writeFileSync(join('book/build-your-ai', f.replace(/^.*\//, '')), body);
  files[f] = sha(body);
}
for (const f of pictures) {
  const body = execFileSync('git', ['-C', source, 'show', `${commit}:${f}`], { maxBuffer: 1 << 26 });
  writeFileSync(join('public/build-your-ai/images', f.replace(/^.*\//, '')), body);
  files[f] = sha(body);
}
writeFileSync('book/build-your-ai/pin.json', JSON.stringify({ repo: 'e1-rahabok/private-cloud-workspace', commit, files }, null, 2) + '\n');
console.log(`pinned ${commit}: ${chapters.length} pages, ${pictures.length} pictures`);
