// After `next build`: writes the script policy of each built page into .next/routes-manifest.json
// (R-PROTECT-009). A page built once has fixed inline scripts, so the policy names the hash of each
// instead of a nonce, and the page stays static (R-PERF-001). The manifest is what `next start` and
// Vercel read the headers of; the headers of next.config.mjs are read before the build, when the
// hashes do not exist yet.
//   node scripts/csp-hashes.mjs          patch .next/routes-manifest.json
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { policyHeaders, routeOfHtml } from '../site-logic/common/csp.mjs';
import { deferScripts } from '../site-logic/common/deferScripts.mjs';
import { mergeFlightScripts, scriptHashes, styleHashes } from '../site-logic/common/cspHashes.mjs';

const APP = '.next/server/app';
const MANIFEST = '.next/routes-manifest.json';

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) yield* walk(p);
    else yield p;
  }
}

const SAFE = /^[A-Za-z0-9_\-/.]+$/;
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The header rule of one built page. */
export function ruleOf(route, html) {
  if (!SAFE.test(route)) throw new Error(`the route ${route} holds a character a header source reads as a pattern`);
  const headers = policyHeaders({ scripts: scriptHashes(html), styles: styleHashes(html) });
  const regex = route === '/' ? '^/(?:/)?$' : `^${escapeRegex(route)}(?:/)?$`;
  return { source: route, headers, regex };
}

export function patch() {
  if (!existsSync(MANIFEST)) throw new Error(`${MANIFEST} is missing: run next build first`);
  const manifest = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const rules = [];
  let notFound = null;
  for (const file of walk(APP)) {
    const rel = relative(APP, file);
    const route = routeOfHtml(rel);
    if (!route) continue;
    const original = readFileSync(file, 'utf8');
    const html = route.startsWith('/read/') ? deferScripts(mergeFlightScripts(original)) : mergeFlightScripts(original);
    if (html !== original) writeFileSync(file, html);
    if (route === '/_not-found') { notFound = html; continue; }
    rules.push(ruleOf(route, html));
  }
  rules.sort((a, b) => (a.source < b.source ? -1 : 1));
  // First the rule of every other address (the page that answers an unknown address is the not-found page), then the
  // rule of each built page, which the later position lets replace it.
  const generic = notFound
    ? { source: '/:path*', headers: policyHeaders({ scripts: scriptHashes(notFound), styles: styleHashes(notFound) }), regex: manifest.headers[0]?.regex ?? '^(?:/((?:[^/]+?)(?:/(?:[^/]+?))*))?(?:/)?$' }
    : null;
  manifest.headers = [...(generic ? [generic] : []), ...manifest.headers.filter((h) => !h.headers.some((x) => /^content-security-policy-report-only$/i.test(x.key))), ...rules];
  writeFileSync(MANIFEST, JSON.stringify(manifest));
  return rules.length;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  console.log(`csp-hashes: wrote the script policy of ${patch()} built pages into ${MANIFEST}`);
}
