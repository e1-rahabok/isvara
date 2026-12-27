// Copies the method tutorial from the workspace repository, unchanged, at one commit (R-CONTENT-022).
//
//   node scripts/sync-tutorial.mjs <path to a clone of private-cloud-workspace> [commit]
//
// Writes book/tutorial/*.md (the step pages and the chapters), book/tutorial/steps.json (their order, R-CONTENT-035), public/tutorial/templates/*.md, public/tutorial/images/*.svg
// and book/tutorial/pin.json, which holds the commit and the SHA-256 of every file. Nothing is edited by
// hand: change the tutorial in the workspace, then run this with the new commit. qa/check-tutorial.mjs
// fails when a copied file or the pin differ.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [source, ref = 'origin/main'] = process.argv.slice(2);
if (!source) { console.error('usage: node scripts/sync-tutorial.mjs <workspace clone> [commit]'); process.exit(2); }
const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
const commit = git('rev-parse', ref).trim();
const listed = git('ls-tree', '-r', '--name-only', commit, 'tutorial', 'images').split('\n').filter(Boolean);
const wanted = (f) => /^tutorial\/[^/]+\.md$/.test(f) || /^tutorial\/templates\/[^/]+\.md$/.test(f);
const chapters = listed.filter(wanted);
// Images the tutorial files name: only those are copied.
const text = Object.fromEntries(chapters.map((f) => [f, git('show', `${commit}:${f}`)]));
const images = new Set();
for (const t of Object.values(text)) for (const m of t.matchAll(/!\[[^\]]*\]\((?:\.\.\/)+(images\/[^)\s]+)\)/g)) {
  images.add(m[1]);
  // The narrow drawing for a phone, where a picture has one.
  const narrow = m[1].replace(/\.svg$/, '-narrow.svg');
  if (listed.includes(narrow)) images.add(narrow);
}

for (const d of ['book/tutorial', 'public/tutorial']) rmSync(d, { recursive: true, force: true });
mkdirSync('book/tutorial', { recursive: true });
mkdirSync('public/tutorial/templates', { recursive: true });
mkdirSync('public/tutorial/images', { recursive: true });

const sha = (s) => createHash('sha256').update(s).digest('hex');
const files = {};
const put = (dest, f, body) => { writeFileSync(dest, body); files[f] = sha(body); };
for (const f of chapters) {
  const name = f.replace(/^.*\//, '');
  put(f.startsWith('tutorial/templates/') ? join('public/tutorial/templates', name) : join('book/tutorial', name), f, text[f]);
}
put('book/tutorial/steps.json', 'tutorial/steps.json', git('show', `${commit}:tutorial/steps.json`));
for (const f of [...images].sort()) {
  const body = execFileSync('git', ['-C', source, 'show', `${commit}:${f}`], { maxBuffer: 1 << 26 });
  put(join('public/tutorial/images', f.replace(/^images\//, '')), f, body);
}
writeFileSync('book/tutorial/pin.json', JSON.stringify({ repo: 'e1-rahabok/private-cloud-workspace', commit, files }, null, 2) + '\n');
console.log(`pinned ${commit}: ${chapters.length} text files, ${images.size} images`);
