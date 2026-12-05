// Only isvara.io itself is indexed (R-DEPLOY-002, T-DEPLOY-002a in requirements/deployment.md).
// 1. The rule: isIndexed() is true for the live project's production deployment only.
// 2. The headers: next.config.mjs adds X-Robots-Tag on every other deployment, and not on the live one.
// 3. With BASE_URL, the built site as CI serves it (no Vercel variables): robots.txt turns every
//    crawler away and pages carry the noindex header.
//
//   node ../../qa/check-indexing.mjs                 # 1 and 2
//   BASE_URL=http://localhost:3000 node ../../qa/check-indexing.mjs   # also 3
import { isIndexed, ownOrigin } from '../build/website/site-logic/common/deployment.mjs';

const problems = [];
const expect = (ok, what) => { if (!ok) problems.push(what); };

const LIVE = { VERCEL_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'isvara.io' };
const cases = [
  [LIVE, true, 'the live production deployment'],
  [{ VERCEL_ENV: 'preview', VERCEL_PROJECT_PRODUCTION_URL: 'isvara.io', VERCEL_URL: 'isvara-git-x.vercel.app' }, false, 'a preview of the live project'],
  [{ VERCEL_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'isvara-next.vercel.app' }, false, 'the parallel site'],
  [{}, false, 'a local server'],
];
for (const [env, want, name] of cases) expect(isIndexed(env) === want, `isIndexed is ${!want} for ${name}`);
expect(ownOrigin({ VERCEL_ENV: 'production', VERCEL_PROJECT_PRODUCTION_URL: 'isvara-next.vercel.app' }) === 'https://isvara-next.vercel.app', 'ownOrigin of the parallel site is not its own address');
expect(ownOrigin({}) === 'https://isvara.io', 'ownOrigin with no Vercel variables is not isvara.io');

async function robotsHeaders(env) {
  const keep = { ...process.env };
  for (const k of ['VERCEL_ENV', 'VERCEL_PROJECT_PRODUCTION_URL', 'VERCEL_URL']) delete process.env[k];
  Object.assign(process.env, env);
  try {
    const { default: config } = await import('../build/website/next.config.mjs');
    const rules = await config.headers();
    return rules.some((r) => r.headers.some((h) => h.key === 'X-Robots-Tag'));
  } finally {
    process.env = keep;
  }
}
expect(await robotsHeaders({}) === true, 'next.config.mjs sends no X-Robots-Tag without Vercel variables');
expect(await robotsHeaders(LIVE) === false, 'next.config.mjs sends X-Robots-Tag on the live site');

const base = process.env.BASE_URL;
if (base) {
  const robots = await (await fetch(`${base}/robots.txt`)).text();
  expect(/Disallow:\s*\/\s*$/m.test(robots), `robots.txt does not disallow / (got: ${robots.trim().replace(/\n/g, ' | ')})`);
  for (const path of ['/', '/tools', '/health-check']) {
    const tag = (await fetch(`${base}${path}`, { redirect: 'manual' })).headers.get('x-robots-tag') ?? '';
    expect(tag.includes('noindex'), `${path} carries no noindex header`);
  }
}

if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`indexing: only isvara.io is indexed${base ? `; ${base} turns crawlers away` : ''}`);
