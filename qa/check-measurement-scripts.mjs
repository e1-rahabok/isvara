// T-PROTECT-010d (R-PROTECT-010): the layout renders Vercel's two measurement scripts for the live site only. Vercel serves their files
// to a project that switched them on; on any other deployment the file answers 404 and every page logs one console error.
import { readFileSync } from 'node:fs';
import { isLiveSite } from '../build/website/site-logic/common/deployment.mjs';

const problems = [];
const expect = (ok, what) => { if (!ok) problems.push(what); };
const layout = readFileSync(new URL('../build/website/app/layout.tsx', import.meta.url), 'utf8');

for (const tag of ['Analytics', 'SpeedInsights']) {
  const at = layout.indexOf(`<${tag} />`);
  expect(at >= 0, `layout.tsx does not render <${tag} />`);
  const before = layout.slice(Math.max(0, layout.lastIndexOf('{', at) - 200), at);
  expect(/isLiveSite\(\)\s*&&/.test(before), `layout.tsx renders <${tag} /> without the isLiveSite() condition`);
}
expect(isLiveSite({ VERCEL_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'isvara.io' }) === true, 'isvara.io is not the live site');
expect(isLiveSite({ VERCEL_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'isvara-next.vercel.app' }) === false, 'the parallel site counts as live');
expect(isLiveSite({}) === false, 'a local server counts as live');

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('measurement scripts: rendered for isvara.io only');
