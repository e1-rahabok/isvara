// The files of the new edition and the keys they take in the one Blob store (R-DEPLOY-005): the five
// Word files, five PDF files, the two archives and the Office zip at their names under `downloads/`,
// and every figure the Markdown names under `next/book-media/`. Shared by the upload script and the
// build's report of missing files.
import { readFileSync, readdirSync } from 'node:fs';
import { GUIDE_ZIP_NAME } from '../zip.mjs';

export const NEXT = 'next/';
export const FIGURES = 'next/book-media/';
export const PACK_NAME = 'Isvara Complete Pack.zip';
export const OFFICE_ZIP_NAME = 'Isvara Office Files.zip';
export const BOOK_NAMES = [
  'Executive Summary',
  'PART 1 - Concepts',
  'PART 2 - Consumption',
  'PART 3 - Counters',
  'PART 4 - Miscellaneous',
];

/** Keys of the Word and PDF files, which the upload script writes. */
export const bookKeys = () => [
  ...BOOK_NAMES.map((n) => `downloads/${n}.docx`),
  ...BOOK_NAMES.map((n) => `downloads/${n}.pdf`),
];
/** Keys of the two archives, which build-pack.mjs makes and writes from the files of the store. */
export const archiveKeys = () => [`downloads/${GUIDE_ZIP_NAME}`, `downloads/${PACK_NAME}`];
/** The Office zip (R-DEPLOY-007), a named file of the upload script. */
export const officeKey = () => `downloads/${OFFICE_ZIP_NAME}`;
/** Every named file under `downloads/`: the only keys outside `next/` the script may write. */
export const namedKeys = () => [...bookKeys(), ...archiveKeys(), officeKey()];

/** Keys of the figures the converted Markdown names, from `/book-media/<book>/<file>`. */
export function figureKeys(markdownDir = 'book/books') {
  const keys = new Set();
  for (const f of readdirSync(markdownDir).filter((n) => n.endsWith('.md'))) {
    for (const m of readFileSync(`${markdownDir}/${f}`, 'utf8').matchAll(/\/book-media\/([^"')\s]+)/g)) {
      keys.add(`${FIGURES}${m[1]}`);
    }
  }
  return [...keys].sort();
}
