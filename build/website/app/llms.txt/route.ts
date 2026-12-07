import fs from 'node:fs';
import path from 'node:path';
import books from '@/book/books.json';
import { noteEntries } from '@/site-logic/book-reading/notesData';
import { pagesForBook } from '@/site-logic/book-reading/chapterIndex';

// A section's title repeats across chapters (Overview), so the line carries the number the Word book gives it.
const numberedTitle = (p: { num: string; title: string }) => (p.num ? `${p.num} ${p.title}` : p.title);

// llms.txt for answer engines (R-CONTENT-020): the hand-written head, then one line for every page of the Book,
// so a page of the Book is in it as soon as it is built.
export const dynamic = 'force-static';

const SITE_URL = 'https://isvara.io';

export function GET() {
  const head = fs.readFileSync(path.join(process.cwd(), 'site-logic/common/llms-head.txt'), 'utf-8').trimEnd();
  const lines = (books as { id: string; title: string; altitude: string }[]).flatMap((b) =>
    pagesForBook(b.id).map((p) => `- [${numberedTitle(p)}](${SITE_URL}/read/${b.id}/${p.slug}): ${b.id === 'exec-summary' ? b.title : `${b.title}, ${b.altitude}`}.`),
  );
  const notes = noteEntries().map((n) => `- [${n.title}](${SITE_URL}/read/notes/${n.id}): technical note of the Book.`);
  const body = `${head}\n\n## The Book, page by page\n${lines.join('\n')}\n\n## Technical notes\n${notes.join('\n')}\n`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
}
