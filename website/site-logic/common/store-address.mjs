// Addresses of the books' figures and downloads in the one Blob store (R-DEPLOY-005, DESIGN-29).
// The variable BOOK_EDITION_PREFIX names the prefix of the new edition's figures (`next` on
// isvara-next); unset, every figure address is the one the live site has always used. Every download,
// the Word, PDF and archive files included, is at `downloads/<name>` on both sites, so no download
// address takes the prefix. Plain JavaScript so the tests and the scripts can import it as well as
// the TypeScript code.

/** The prefix of the new edition's figures, without slashes; '' when BOOK_EDITION_PREFIX is unset. */
export function editionPrefix(env = process.env) {
  return (env.BOOK_EDITION_PREFIX ?? '').trim().replace(/^\/+|\/+$/g, '');
}

const trimBase = (base) => base.replace(/\/$/, '');
const encodePath = (file) => file.split('/').map(encodeURIComponent).join('/');

/** A figure's address: `src` is the path the Markdown holds, `/book-media/<book>/<file>`. */
export function figureUrl(base, src, prefix = editionPrefix()) {
  if (!base) return src; // no store base (local development): the file in public/
  return `${trimBase(base)}${prefix ? `/${prefix}` : ''}${src}`;
}

/** A download's address, at `downloads/` on every deployment. */
export function downloadUrl(base, file) {
  return `${trimBase(base)}/downloads/${encodePath(file)}`;
}
