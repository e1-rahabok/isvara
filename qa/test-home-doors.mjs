// Every link of the home page and the header that names a screen leads to a real page (T-TOOL-001a).
// hrefFor falls back to "/" for a name PATH does not hold, which sends a visitor back to the home page
// without an error, so this reads every hrefFor('<name>') of the screens and checks the name is in PATH.
//   node ../../qa/test-home-doors.mjs
import { readFileSync, readdirSync } from 'node:fs';

const problems = [];
const model = readFileSync('user-interface/frame/model.ts', 'utf8');
const pathBlock = model.slice(model.indexOf('export const PATH'), model.indexOf('export function pageOf'));
const names = new Set([...pathBlock.matchAll(/(?:^|[\s{,])'?([A-Za-z0-9]+)'?\s*:\s*'\//g)].map((m) => m[1]));
const files = ['screens', 'frame', 'tools'].flatMap((d) => readdirSync(`user-interface/${d}`).filter((f) => f.endsWith('.tsx')).map((f) => `user-interface/${d}/${f}`));
let seen = 0;
for (const f of files) {
  for (const m of readFileSync(f, 'utf8').matchAll(/hrefFor\(\s*'([^'/][^']*)'\s*\)/g)) {
    if (m[1].startsWith('book:')) continue;
    seen++;
    if (!names.has(m[1])) problems.push(`${f}: hrefFor('${m[1]}') names no screen, so the link leads to the home page`);
  }
}
if (!names.has('home') || !names.has('healthCheck') || seen === 0) problems.push(`the PATH table was not read (${[...names].join(', ')})`);
if (problems.length) { console.error('home doors: FAILED\n  ' + problems.join('\n  ')); process.exit(1); }
console.log(`home doors: ${seen} screen links, all lead to a page`);
