// Copies the workspace's overview of the whole product, unchanged, at one commit (R-CONTENT-023).
//
//   node scripts/take-concept.mjs <path to a clone of private-cloud-workspace> [commit]
//
// Writes book/concept/concept.md (the overview), public/concept/parts.svg and public/concept/system.svg (its drawings)
// and book/concept/pin.json, which holds the commit and the SHA-256 of each file. Nothing is edited by hand and no
// drawing is redrawn: change the overview in the workspace, then run this with the new commit.
// tests/check-concept.mjs fails when a copied file, the built page or the overview itself differ from the pin.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { FILES } from '../site-logic/concept/concept.mjs';

const [source, ref = 'origin/main'] = process.argv.slice(2);
if (!source) { console.error('usage: node scripts/take-concept.mjs <workspace clone> [commit]'); process.exit(2); }
const git = (...args) => execFileSync('git', ['-C', source, ...args], { maxBuffer: 1 << 26 });
const commit = git('rev-parse', ref).toString().trim();
for (const d of ['book/concept', 'public/concept']) rmSync(d, { recursive: true, force: true });
mkdirSync('book/concept', { recursive: true });
mkdirSync('public/concept', { recursive: true });
const files = {};
for (const [workspacePath, site] of Object.entries(FILES)) {
  const body = git('show', `${commit}:${workspacePath}`);
  writeFileSync(site, body);
  files[workspacePath] = createHash('sha256').update(body).digest('hex');
}
writeFileSync('book/concept/pin.json', JSON.stringify({ repo: 'e1-rahabok/private-cloud-workspace', commit, files }, null, 2) + '\n');
console.log(`pinned ${commit}: ${Object.keys(files).length} files`);
