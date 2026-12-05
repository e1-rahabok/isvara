// Reports which files of the new edition are not in the store yet (R-DEPLOY-005: until the author has
// run the upload script, the parallel site's figures of the new edition do not open, and the Word,
// PDF and archive files are the old edition's or absent). Reads only, with HEAD requests to the
// store's public base; never fails the build.
import { bookKeys, archiveKeys, figureKeys } from './lib/edition-files.mjs';
import { editionPrefix } from '../site-logic/common/store-address.mjs';

const base = (process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '').replace(/\/$/, '');
const prefix = editionPrefix();
if (!base || !prefix) {
  console.log('Edition files: BOOK_EDITION_PREFIX or NEXT_PUBLIC_BOOK_MEDIA_BASE not set, nothing to report.');
  process.exit(0);
}
const keys = [...bookKeys(), ...archiveKeys(), ...figureKeys().map((k) => k.replace(/^next\//, `${prefix}/`))];
const missing = [];
let next = 0;
async function worker() {
  while (next < keys.length) {
    const key = keys[next++];
    try {
      const r = await fetch(`${base}/${key.split('/').map(encodeURIComponent).join('/')}`, { method: 'HEAD' });
      if (!r.ok) missing.push(key);
    } catch { missing.push(key); }
  }
}
await Promise.all(Array.from({ length: 16 }, worker));
console.log(`Edition files: ${keys.length - missing.length} of ${keys.length} in the store (figures under ${prefix}/book-media/, the rest under downloads/).`);
if (missing.length) {
  console.log(`MISSING ${missing.length}: for example ${missing.slice(0, 5).join(' | ')}`);
  console.log('They open once the author has run scripts/upload-edition.mjs.');
}
