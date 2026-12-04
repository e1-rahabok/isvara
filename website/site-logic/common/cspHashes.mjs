// Hashes of the inline scripts and styles of a built page, for the script policy (R-PROTECT-009). Build and check use only.
import { createHash } from 'node:crypto';

/** 'sha256-<base64>' of a text, as the policy writes it. */
export function hashOf(text) {
  return `'sha256-${createHash('sha256').update(text, 'utf8').digest('base64')}'`;
}

// A script that the browser runs: one with no src, and not a data block (type application/ld+json, application/json).
const INLINE_SCRIPT = /<script((?:\s[^>]*)?)>([\s\S]*?)<\/script[^>]*>/gi;
const INLINE_STYLE = /<style((?:\s[^>]*)?)>([\s\S]*?)<\/style[^>]*>/gi;

/** The hashes of the inline scripts of a page, each once. */
export function scriptHashes(html) {
  const out = new Set();
  for (const m of html.matchAll(INLINE_SCRIPT)) {
    const attrs = m[1] ?? '';
    if (/\ssrc\s*=/.test(attrs)) continue;
    const type = /\stype\s*=\s*["']?([^"'\s>]+)/.exec(attrs)?.[1]?.toLowerCase();
    if (type && type !== 'module' && !/javascript|ecmascript/.test(type)) continue;
    if (m[2].length) out.add(hashOf(m[2]));
  }
  return [...out].sort();
}

/** The hashes of the inline style elements of a page, each once. */
export function styleHashes(html) {
  const out = new Set();
  for (const m of html.matchAll(INLINE_STYLE)) if (m[2].length) out.add(hashOf(m[2]));
  return [...out].sort();
}

// Next streams a page's data into the page as one inline script for each chunk: a long page holds hundreds of
// them in a row, and a policy that names the hash of each would not fit in a response header. Each run of
// adjacent scripts of that kind is joined into one script, which runs the same statements in the same order.
const FLIGHT_RUN = /(?:<script>\(?self\.__next_f(?:[^<]|<(?!\/script[\s/>]))*<\/script[^>]*>){2,}/gi;
const FLIGHT_ONE = /<script>((?:[^<]|<(?!\/script[\s/>]))*)<\/script[^>]*>/gi;

export function mergeFlightScripts(html) {
  return html.replace(FLIGHT_RUN, (run) => `<script>${[...run.matchAll(FLIGHT_ONE)].map((m) => m[1]).join(';')}</script>`);
}
