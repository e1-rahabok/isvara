// T-PROTECT-009a, T-PROTECT-010a (R-PROTECT-009, R-PROTECT-010): every page of the site map answers with the script policy's
// directives, the hash of each of its inline scripts and styles, no unsafe-inline or unsafe-eval in script-src, and the headers
// that go out with it.
//   node ../../qa/check-csp.mjs                 the fixtures, then the running site at BASE_URL (default http://localhost:3000)
//   node ../../qa/check-csp.mjs --enforcing     expects Content-Security-Policy and X-Frame-Options: DENY (after the switch to enforcing)
//   node ../../qa/check-csp.mjs --selftest      the fixtures only
import { mergeFlightScripts, scriptHashes, styleHashes } from '../build/website/site-logic/common/cspHashes.mjs';

const PERMISSIONS = 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()';

/** Problems of one answer: { path, html, headers (a Headers) }. */
export function checkAnswer({ path, html, headers }, { enforcing = false } = {}) {
  const problems = [];
  const bad = (m) => problems.push(`${path}: ${m}`);
  const name = enforcing ? 'content-security-policy' : 'content-security-policy-report-only';
  const other = headers.get(enforcing ? 'content-security-policy-report-only' : 'content-security-policy');
  if (other) bad(`holds both policy headers (also ${enforcing ? 'report-only' : 'enforcing'})`);
  const value = headers.get(name);
  if (value && value.length >= 8192) bad(`the policy header is ${value.length} bytes, not under 8 KB`);
  if (!value) { bad(`no ${name} header`); return problems; }
  const dirs = new Map(value.split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const [k, ...v] = d.split(/\s+/); return [k, v]; }));
  const has = (k, token) => (dirs.get(k) ?? []).includes(token);
  for (const [k, token] of [['default-src', "'self'"], ['script-src', "'self'"], ['style-src', "'self'"], ['style-src-attr', "'unsafe-inline'"], ['img-src', "'self'"], ['img-src', 'data:'], ['img-src', 'blob:'], ['connect-src', "'self'"], ['object-src', "'none'"], ['base-uri', "'self'"], ['form-action', "'self'"], ['frame-ancestors', "'none'"]]) {
    if (!has(k, token)) bad(`${k} lacks ${token}`);
  }
  if (!dirs.has('report-uri')) bad('no report-uri');
  for (const t of ['unsafe-inline', 'unsafe-eval']) if (has('script-src', `'${t}'`)) bad(`script-src holds '${t}'`);
  if (has('style-src', "'unsafe-inline'")) bad("style-src holds 'unsafe-inline'");
  const nonce = (dirs.get('script-src') ?? []).some((t) => t.startsWith("'nonce-"));
  if (!nonce) {
    for (const h of scriptHashes(html)) if (!has('script-src', h)) bad(`an inline script is not in script-src (${h})`);
    for (const h of styleHashes(html)) if (!has('style-src', h)) bad(`an inline style is not in style-src (${h})`);
  }
  const expect = (k, v) => { if (headers.get(k) !== v) bad(`${k} is "${headers.get(k)}", not "${v}"`); };
  expect('x-content-type-options', 'nosniff');
  expect('referrer-policy', 'strict-origin-when-cross-origin');
  expect('permissions-policy', PERMISSIONS);
  if (!/^max-age=(\d+)/.test(headers.get('strict-transport-security') ?? '') || Number(/^max-age=(\d+)/.exec(headers.get('strict-transport-security'))[1]) < 31536000) bad('strict-transport-security is under a year');
  if (enforcing) expect('x-frame-options', 'DENY');
  else {
    // Until the policy is enforced, today's frame rule stays (R-PROTECT-010): the Fleet Console frames a page of the site.
    expect('x-frame-options', 'SAMEORIGIN');
  }
  return problems;
}

function selftest() {
  const script = 'self.__next_f.push([1,"x"])';
  const html = `<script>${script}</script><script src="/a.js"></script><script type="application/ld+json">{}</script><style>.a{}</style>`
  const sh = scriptHashes(html), st = styleHashes(html)
  if (sh.length !== 1 || st.length !== 1) throw new Error(`fixture: expected one script hash and one style hash, got ${sh.length} and ${st.length}`)
  const good = () => new Headers({
    'content-security-policy-report-only': `default-src 'self'; script-src 'self' ${sh[0]}; style-src 'self' ${st[0]}; style-src-attr 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; report-uri /api/csp-report`,
    'x-frame-options': 'SAMEORIGIN', 'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': PERMISSIONS, 'strict-transport-security': 'max-age=31536000',
  })
  const fails = []
  const want = (n, got, text) => { if (text === null ? got.length : !got.some((p) => p.includes(text))) fails.push(`fixture "${n}": ${JSON.stringify(got)}`) }
  const run = (h, o) => checkAnswer({ path: '/fx', html, headers: h }, o)
  want('a good answer', run(good()), null)
  const swap = (f) => { const h = good(); f(h); return h }
  want('no policy', run(swap((h) => h.delete('content-security-policy-report-only'))), 'no content-security-policy-report-only')
  want('unsafe-inline in script-src', run(swap((h) => h.set('content-security-policy-report-only', h.get('content-security-policy-report-only').replace("script-src 'self'", "script-src 'self' 'unsafe-inline'")))), "script-src holds 'unsafe-inline'")
  want('an unhashed inline script', run(swap((h) => h.set('content-security-policy-report-only', h.get('content-security-policy-report-only').replace(sh[0], "'sha256-AAAA'")))), 'inline script is not in script-src')
  want('an unhashed inline style', run(swap((h) => h.set('content-security-policy-report-only', h.get('content-security-policy-report-only').replace(st[0], "'sha256-AAAA'")))), 'inline style is not in style-src')
  want('no report address', run(swap((h) => h.set('content-security-policy-report-only', h.get('content-security-policy-report-only').replace('; report-uri /api/csp-report', '')))), 'no report-uri')
  want('no HSTS', run(swap((h) => h.delete('strict-transport-security'))), 'strict-transport-security')
  want('a short HSTS', run(swap((h) => h.set('strict-transport-security', 'max-age=60'))), 'strict-transport-security')
  want('enforcing wants DENY', run(swap((h) => { h.set('content-security-policy', h.get('content-security-policy-report-only')); h.delete('content-security-policy-report-only') }), { enforcing: true }), 'x-frame-options')
  want('both policy headers', run(swap((h) => h.set('content-security-policy', "frame-ancestors 'self'"))), 'both policy headers')
  want('a header of 8 KB', run(swap((h) => h.set('content-security-policy-report-only', h.get('content-security-policy-report-only') + ' ' + "'sha256-A'".repeat(900)))), 'under 8 KB')
  // An end tag the browser accepts with a space or a slash before the closing bracket still ends the script (CodeQL: bad HTML filtering regexp).
  const odd = '<script>a()</script ><SCRIPT>b()</SCRIPT\n><style>.a{}</style ><script>c()</script foo>'
  if (scriptHashes(odd).length !== 3 || styleHashes(odd).length !== 1) fails.push(`fixture "end tags with a space": ${scriptHashes(odd).length} scripts, ${styleHashes(odd).length} styles`)
  // The data scripts of a long page are joined into one, with the same statements in the same order; other scripts are left alone.
  const flight = '<script src="/a.js" async=""></script><script>(self.__next_f=self.__next_f||[]).push([0])</script><script>self.__next_f.push([1,"a<b"])</script><script>self.__next_f.push([1,"c"])</script><script id="x">other()</script><script>self.__next_f.push([1,"d"])</script>'
  const joined = mergeFlightScripts(flight)
  if (joined !== '<script src="/a.js" async=""></script><script>(self.__next_f=self.__next_f||[]).push([0]);self.__next_f.push([1,"a<b"]);self.__next_f.push([1,"c"])</script><script id="x">other()</script><script>self.__next_f.push([1,"d"])</script>') fails.push(`fixture "joined data scripts": ${joined}`)
  if (fails.length) { console.error(fails.join('\n')); process.exit(1) }
  console.log('check:csp fixtures: a good answer passes; a missing policy, an unsafe-inline, an unhashed script or style, a missing report address and a missing or short HSTS each fail')
}

async function live(base, opts) {
  const sitemap = await (await fetch(`${base}/sitemap.xml`)).text()
  const paths = [...new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname))]
  // The page that answers an address the site does not know has the policy too.
  paths.push('/no-such-page-for-the-policy-check')
  const problems = []
  let next = 0
  await Promise.all(Array.from({ length: 8 }, async () => {
    while (next < paths.length) {
      const path = paths[next++]
      const r = await fetch(`${base}${path}`, { redirect: 'manual' })
      if (r.status >= 300 && r.status < 400) continue // an old address that leads to a page: the page is checked on its own
      const html = await r.text()
      problems.push(...checkAnswer({ path, html, headers: r.headers }, opts))
    }
  }))
  // A page built once stays built once (R-PERF-001): a Book page is served from the cache and not drawn on each request.
  const book = await fetch(`${base}/read/exec-summary/introduction`)
  // T-PROTECT-009f: the longest page's policy names a handful of script hashes, not one for each data script.
  const long = await fetch(`${base}/learn/cpu`)
  const scripts = (long.headers.get('content-security-policy-report-only') ?? long.headers.get('content-security-policy') ?? '').split(';').find((d) => d.trim().startsWith('script-src')) ?? ''
  if ((scripts.match(/'sha256-/g) ?? []).length > 15) problems.push(`/learn/cpu: script-src holds ${(scripts.match(/'sha256-/g) ?? []).length} hashes, not a handful`)
  if (!/s-maxage=\d+/.test(book.headers.get('cache-control') ?? '')) problems.push(`/read/exec-summary/introduction: cache-control is "${book.headers.get('cache-control')}", not a cached page`)
  if (problems.length) { console.error(problems.slice(0, Number(process.env.CSP_SHOW ?? 40)).join('\n') + (problems.length > 40 ? `\n... and ${problems.length - 40} more` : '')); process.exit(1) }
  console.log(`check:csp: ${paths.length} addresses answer with the policy, the hash of each inline script and style, and the headers that go with it${opts.enforcing ? ' (enforcing)' : ' (report-only)'}`)
}

if (import.meta.url === `file://${process.argv[1]}`) {
  selftest()
  if (!process.argv.includes('--selftest')) await live(process.env.BASE_URL || 'http://localhost:3000', { enforcing: process.argv.includes('--enforcing') })
}
