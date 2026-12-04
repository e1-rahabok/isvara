import fs from 'node:fs';
import path from 'node:path';

// Which pages of the site exist in this build (R-SITE-008, R-SITE-015). The header, the footer and the home page link to a page
// that another piece of work builds only once its folder is in `app/`, so no link leads to a page that is not there.
// Server code: it reads the disk at build time, as site-logic/common/applications.ts does.

const ROOT = path.join(process.cwd(), 'app');

/** The addresses of the pages in `app/`, a folder in brackets (a group) left out of the address, a dynamic folder kept as it is. */
function walk(dir: string, address: string, out: Set<string>) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) walk(path.join(dir, e.name), /^\(.*\)$/.test(e.name) ? address : `${address}/${e.name}`, out);
    else if (e.name === 'page.tsx') out.add(address || '/');
  }
}

let cache: Set<string> | null = null;
function addresses(): Set<string> {
  if (!cache) { cache = new Set(); try { walk(ROOT, '', cache); } catch { /* no app folder: nothing is built */ } }
  return cache;
}

/** True when a page with exactly this address is in the build, for example `/practice/week`. */
export function pageBuilt(address: string): boolean {
  return addresses().has(address);
}

/** What the shell needs to know about the pages that are built by other pieces of work. */
export type BuiltLinks = { practiceWeek: boolean; leaders: boolean; safety: boolean; whatsNew: boolean };

export function builtLinks(): BuiltLinks {
  return { practiceWeek: pageBuilt('/practice/week'), leaders: pageBuilt('/leaders'), safety: pageBuilt('/safety'), whatsNew: pageBuilt('/whats-new') };
}
