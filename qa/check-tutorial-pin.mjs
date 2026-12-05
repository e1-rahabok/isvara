// Fails when the pin of the site's copy of the tutorial is not the workspace's newest tutorial change, or one of its
// file hashes differs from the file at the pinned commit (R-WS-034, T-WS-034d).
//
//   node ../../qa/check-tutorial-pin.mjs <clone of private-cloud-workspace> [ref]    ref defaults to origin/main
//
// The clone needs the full history of the ref. Exit 1 on any problem, 2 when the clone cannot be read.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { checkPin } from '../build/website/site-logic/tutorial/tutorial.mjs';

const [clone, ref = 'origin/main'] = process.argv.slice(2);
if (!clone) { console.error('usage: node ../../qa/check-tutorial-pin.mjs <workspace clone> [ref]'); process.exit(2); }
const git = (...args) => execFileSync('git', ['-C', clone, ...args], { maxBuffer: 1 << 26 });

const pin = JSON.parse(readFileSync('book/tutorial/pin.json', 'utf8'));
const actual = {};
for (const f of Object.keys(pin.files)) {
  try { actual[f] = createHash('sha256').update(git('show', `${pin.commit}:${f}`)).digest('hex'); }
  catch { actual[f] = null; }
}
let newest;
try {
  const paths = ['tutorial', ...Object.keys(pin.files).filter((f) => f.startsWith('images/'))];
  newest = git('log', '-1', '--format=%H', ref, '--', ...paths).toString().trim();
} catch (e) { console.error(`cannot read ${ref} of ${clone}: ${e.message}`); process.exit(2); }

const problems = checkPin({ pin: pin.files, actual, commit: pin.commit, newest });
for (const p of problems) console.error(`FAIL ${p}`);
console.log(problems.length ? `${problems.length} problem(s)` : `the pin names ${pin.commit.slice(0, 7)}, the newest tutorial change of ${ref}: ${Object.keys(pin.files).length} file hashes match`);
process.exit(problems.length ? 1 : 0);
