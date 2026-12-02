// The rule of this repository's upload script (R-DEPLOY-005, T-DEPLOY-005g), apart from the store so a test
// can run it on a fake one.
//   - A figure key lies under `next/book-media/`; it must not exist yet.
//   - A named file (the Word, PDF and archive files and the Office zip) lies at its own name under
//     `downloads/`; it is replaced only with `--yes` and `--replace`, and written new when absent.
//   - A Word file is never replaced by an older one (T-DEPLOY-005j): when the file's saved date (its
//     docProps/core.xml) is before that of the file in the store, the run stops, dry run included, with
//     both dates named, unless `--allow-older` is given. An equal or later date passes.
//   - `figuresOnly` accepts figure keys alone; with `skipExisting` a figure key that exists is skipped, never written over.
//   - Any other key is refused. All keys are checked before the first write, so a refused run
//     writes nothing, and the dry run (no `--yes`) writes nothing and lists every key with its size.
import { FIGURES, namedKeys } from './edition-files.mjs';

/** 'figure' or 'named'; throws on any other key. */
export function kindOf(key, named = namedKeys()) {
  if (typeof key === 'string' && !key.split('/').includes('..')) {
    if (key.startsWith(FIGURES) && key.length > FIGURES.length) return 'figure';
    if (named.includes(key)) return 'named';
  }
  throw new Error(`refused: ${JSON.stringify(key)} is neither a figure under ${FIGURES} nor a named file under downloads/`);
}

async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) { const i = next++; out[i] = await fn(items[i]); }
  }));
  return out;
}

const when = (s) => (s ? `${s.modified.toISOString().replace('.000Z', 'Z')}${s.revision != null ? `, revision ${s.revision}` : ''}` : 'no saved date');

/**
 * `store` has `exists(key)`, `put(key, body, contentType, { overwrite })` and, for the older-file guard,
 * `saved(key)` (`{ modified, revision }` or null); a file has `key`, `contentType`, `size`, `read()` and,
 * for a Word file, `saved()` of the same shape. Returns the plan: one { key, size, action, local, remote }
 * per file, action `replace` (a named file that exists), `write` (a new key). Writes only when `yes` is set.
 */
export async function uploadEdition(store, files, { yes = false, replace = false, allowOlder = false, figuresOnly = false, skipExisting = false, log = () => {}, named } = {}) {
  if (skipExisting && !figuresOnly) throw new Error('refused: --skip-existing goes with --figures-only');
  const kinds = files.map((f) => kindOf(f.key, named));
  // Figures-only: a named file under downloads/ is refused outright, so this mode can never touch it.
  if (figuresOnly) {
    const stray = files.filter((f, i) => kinds[i] !== 'figure');
    if (stray.length) throw new Error(`refused: --figures-only writes figures under ${FIGURES} alone, not ${stray.slice(0, 3).map((f) => f.key).join(', ')}`);
  }
  const present = await mapLimit(files, 10, (f) => store.exists(f.key));
  const plan = files.map((f, i) => ({ key: f.key, size: f.size, action: present[i] ? 'replace' : 'write', kind: kinds[i] }));
  const dated = plan.filter((p, i) => p.action === 'replace' && files[i].saved && store.saved);
  await mapLimit(dated, 3, async (p) => {
    p.local = await files[plan.indexOf(p)].saved();
    p.remote = await store.saved(p.key);
  });
  const older = dated.filter((p) => p.remote && (!p.local || p.local.modified < p.remote.modified));
  if (older.length && !allowOlder) {
    throw new Error(`refused: ${older.length} Word file(s) saved before the file in the store, nothing written; add --allow-older to replace them anyway:\n${older
      .map((p) => `  ${p.key}: yours ${when(p.local)}; the store's ${when(p.remote)}`).join('\n')}`);
  }
  const figuresThere = plan.filter((p) => p.kind === 'figure' && p.action === 'replace');
  // --figures-only --skip-existing: a figure key that exists is left as it is and the rest are written (a run can be resumed).
  if (skipExisting) {
    for (const p of figuresThere) { p.action = 'skip'; log(`skipped ${p.key}: exists`); }
  } else if (figuresThere.length) throw new Error(`refused: ${figuresThere.length} figure key(s) already exist, nothing written: ${figuresThere.slice(0, 5).map((p) => p.key).join(', ')}`);
  if (!yes) return plan;
  const replaced = plan.filter((p) => p.action === 'replace');
  if (replaced.length && !replace) throw new Error(`refused: ${replaced.length} named file(s) exist and would be replaced; add --replace to replace them`);
  for (const [i, f] of files.entries()) {
    if (plan[i].action === 'skip') continue;
    await store.put(f.key, await f.read(), f.contentType, { overwrite: plan[i].action === 'replace' });
    log(`${plan[i].action === 'replace' ? 'replaced' : 'written'} ${f.key}`);
  }
  return plan;
}

/**
 * True when `head` found no blob. The SDK's BlobNotFoundError does not set `name` (it reads "Error"),
 * so the class is the test, with the SDK's own message as the fallback.
 */
export function isNotFound(e, NotFound) {
  return (typeof NotFound === 'function' && e instanceof NotFound) || e?.message === 'Vercel Blob: The requested blob does not exist' || e?.message === 'The requested blob does not exist';
}
