// The browser's script policy (R-PROTECT-009). Pure functions with no Node module, so the middleware of the
// pages drawn per request can run them at the edge; the build step that writes the policy of each built page
// (scripts/csp-hashes.mjs) and the checks use them too; the hashing is in cspHashes.mjs. A page that is built once carries the hash of each of its inline scripts and
// styles; a page drawn per request carries a nonce instead.
export const REPORT_PATH = '/api/csp-report';

/** The origin of the media host, or '' when it is unset or is isvara.io's own origin. */
export function mediaOrigin(base = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '') {
  try {
    return base ? new URL(base).origin : '';
  } catch {
    return '';
  }
}

/**
 * The policy as one header value. `scripts` and `styles` are the hashes of a built page; `nonce` is
 * the nonce of a page drawn per request. Each origin beyond 'self' is named here with its need.
 * @param {{ scripts?: string[], styles?: string[], nonce?: string, media?: string }} [options]
 */
export function policy({ scripts = [], styles = [], nonce = '', media = mediaOrigin() } = {}) {
  const scriptSrc = ["'self'", ...(nonce ? [`'nonce-${nonce}'`] : []), ...scripts];
  const styleSrc = ["'self'", ...(nonce ? [`'nonce-${nonce}'`] : []), ...styles];
  // The media host: the Book's figures come from isvara.io's Vercel Blob store in production.
  const img = ["'self'", 'data:', 'blob:', ...(media ? [media] : [])];
  return [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    `style-src ${styleSrc.join(' ')}`,
    // The design sets inline style attributes throughout; no inline style element is allowed beyond the hashes above.
    "style-src-attr 'unsafe-inline'",
    `img-src ${img.join(' ')}`,
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    `report-uri ${REPORT_PATH}`,
  ].join('; ');
}

export const REPORT_ONLY = 'Content-Security-Policy-Report-Only';

/** The headers the policy goes out with. */
export function policyHeaders(args) {
  return [{ key: REPORT_ONLY, value: policy(args) }];
}

/** The route of a built page file under .next/server/app, or null for a file that is no page. */
export function routeOfHtml(rel) {
  if (!rel.endsWith('.html')) return null;
  let r = '/' + rel.slice(0, -5).replaceAll('\\', '/');
  if (r === '/index') return '/';
  if (r.endsWith('/index')) r = r.slice(0, -6);
  return r;
}
