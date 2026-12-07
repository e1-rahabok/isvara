// T-TOOL-001a (R-TOOL-001): each dropped tool address leads to /tools with a permanent redirect (308),
// no page of it is left on disk, and the tools index, sitemap and llms.txt list none of them.
//   node ../../qa/test-dropped-tools.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const problems = [];
const expect = (ok, what) => { if (!ok) problems.push(what); };
const DROPPED = ['/tools/ops-score', '/tools/sla-builder', '/tools/cluster-kpi', '/tools/maturity', '/assess', '/result'];

const { default: config } = await import('../build/website/next.config.mjs');
const rules = await config.redirects();
for (const a of DROPPED) {
  const r = rules.find((x) => x.source === a);
  expect(r?.destination === '/tools' && r?.permanent === true, `${a} does not redirect permanently to /tools`);
}

const pageOnDisk = (a) => existsSync(`app/(tools)${a}/page.tsx`) || existsSync(`app/(practice)${a}/page.tsx`);
for (const a of DROPPED) expect(!pageOnDisk(a), `${a} still has a page on disk`);

const sitemap = readFileSync('app/sitemap.ts', 'utf8');
const llms = readFileSync('site-logic/common/llms-head.txt', 'utf8');
const full = readFileSync('user-interface/frame/model.ts', 'utf8');
const model = full.slice(full.indexOf('export const TOOL_GROUPS'), full.indexOf('export const TOOL_SLUGS'));
for (const a of DROPPED) {
  expect(!sitemap.includes('`${SITE_URL}' + a + '`'), `the sitemap lists ${a}`);
  expect(!llms.includes('isvara.io' + a + ')'), `llms.txt lists ${a}`);
}
for (const slug of ['ops-score', 'sla-builder', 'cluster-kpi', 'maturity']) {
  expect(!model.includes(`'${slug}'`), `the tools index still lists ${slug}`);
}
// The cost calculator came back as the TCO calculator (R-TOOL-011): a permanent redirect, and a page.
const back = rules.find((x) => x.source === '/tools/cost-calculator')
expect(back?.destination === '/tools/tco-calculator' && back?.permanent === true, '/tools/cost-calculator does not redirect permanently to /tools/tco-calculator')
// The tools that stay each still have a page.
for (const slug of ['capacity-planner', 'super-metric', 'dashboard-blueprint', 'failover-capacity', 'advanced-troubleshooting', 'tco-calculator']) {
  expect(readdirSync('app/(tools)/tools').includes(slug), `the tool ${slug} has no page`);
  expect(model.includes(`'${slug}'`), `the tools index does not list ${slug}`);
}

if (problems.length) { console.error('dropped tools: FAILED\n  ' + problems.join('\n  ')); process.exit(1); }
console.log('dropped tools: all checks passed');
