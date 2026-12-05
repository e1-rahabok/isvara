// T-CONTENT-015b (R-CONTENT-015): every page address of the index before a refresh is in the new index
// or in book/book-moves.json, and each move leads to a page the new index holds. A page that is
// dropped with no entry fails, and the check names it.
//
//   node ../../qa/check-book-moves.mjs              the fixtures, then the real index against the index of origin/main
//   node ../../qa/check-book-moves.mjs --old A.json --new B.json --moves M.json   one comparison
//
// The index before a refresh is the one on origin/main: a pull request that refreshes the Book
// changes book/book-pages.json, and the check compares it with the branch it merges into. Without
// origin/main (a clone that never fetched it) the real comparison is not run and says so.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const addresses = (index) => new Set(Object.entries(index).flatMap(([book, pages]) => pages.map((p) => `${book}/${p.slug}`)));

export function problemsOf(oldIndex, newIndex, moves) {
  const before = addresses(oldIndex);
  const now = addresses(newIndex);
  const problems = [];
  for (const a of [...before].sort()) {
    if (!now.has(a) && !(a in moves)) problems.push(`/read/${a} is in the old index, not in the new index and not in book-moves.json`);
  }
  for (const [from, to] of Object.entries(moves)) {
    if (now.has(from)) problems.push(`book-moves.json moves /read/${from}, which the new index still holds`);
    if (!now.has(to)) problems.push(`book-moves.json sends /read/${from} to /read/${to}, which the new index does not hold`);
  }
  return problems;
}

const read = (p) => JSON.parse(readFileSync(p, 'utf8'));
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : undefined; };

let failed = false;
const report = (what, problems) => {
  if (problems.length) { failed = true; console.error(`FAIL ${what}`); problems.forEach((p) => console.error(`  ${p}`)); }
  else console.log(`ok   ${what}`);
};

if (arg('--old')) {
  report('given indexes', problemsOf(read(arg('--old')), read(arg('--new')), read(arg('--moves'))));
} else {
  const F = '../../qa/fixtures/book-moves';
  const earlierF = read(`${F}/earlier-pages.json`), laterF = read(`${F}/later-pages.json`);
  report('fixture: complete moves pass', problemsOf(earlierF, laterF, read(`${F}/moves-complete.json`)));
  const missing = problemsOf(earlierF, laterF, read(`${F}/moves-missing.json`));
  const named = missing.length === 1 && missing[0].includes('part-4/automation');
  if (!named) { failed = true; console.error(`FAIL fixture: a dropped page with no entry must fail and name part-4/automation, got ${JSON.stringify(missing)}`); }
  else console.log('ok   fixture: a dropped page with no entry fails and is named');
  const bad = problemsOf(earlierF, laterF, read(`${F}/moves-bad-target.json`));
  if (!bad.some((p) => p.includes('part-1/nowhere'))) { failed = true; console.error('FAIL fixture: a move to a missing page must fail'); }
  else console.log('ok   fixture: a move to a missing page fails');

  let previous;
  try { previous = JSON.parse(execFileSync('git', ['show', 'origin/main:build/website/book/book-pages.json'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })); } catch { previous = null; }
  if (!previous) console.log('skip real index: origin/main is not fetched here, so no old index to compare');
  else report('real index against origin/main', problemsOf(previous, read('book/book-pages.json'), read('book/book-moves.json')));
}
process.exit(failed ? 1 : 0);
