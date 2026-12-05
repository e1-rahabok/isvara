import outlines from '@/book/book-outline.json';
import { pagesForBook, pageTitle } from './bookPages';

// The chapters of each book with their sections, numbered by the heading hierarchy of the Book (R-CONTENT-028, requirements/book-numbering.md).
// Slim and client-safe, like bookPages.ts. A chapter is numbered by its place in its Part, a section by its chapter and its place in it.
export type OutlineSection = { num: string; title: string; page: string; anchor: string };
export type OutlineChapter = OutlineSection & { sections: OutlineSection[] };

const all = outlines as Record<string, OutlineChapter[]>;

export function outlineForBook(book: string): OutlineChapter[] {
  return all[book] ?? [];
}

/** "2.3 · Key Performance Indicator", or the bare title of a page with no number (a Part's introduction). */
export const numbered = (num: string, title: string) => (num ? `${num} · ${title}` : title);

/** The address of a chapter or section: its own page when it starts one, else its anchor on the page it sits on. */
export function addressOfEntry(book: string, e: OutlineSection): string {
  const own = pagesForBook(book).find((p) => p.slug === e.page && p.num === e.num);
  return `/read/${book}/${e.page}${own ? '' : `#${e.anchor}`}`;
}

// href (with or without the anchor) -> number. A heading with an anchor gets its own number; a bare page address gets the number of
// the page's own heading.
const byHref = new Map<string, string>();
for (const [book, chapters] of Object.entries(all)) {
  for (const c of chapters) {
    for (const e of [c, ...c.sections]) byHref.set(`/read/${book}/${e.page}#${e.anchor}`, e.num);
  }
  for (const p of pagesForBook(book)) if (p.num) byHref.set(`/read/${book}/${p.slug}`, p.num);
}

/** The number of the chapter or section an address points at; the page's own number when the anchor is not a numbered heading. */
export function numberOfHref(href: string): string | undefined {
  return byHref.get(href) ?? byHref.get(href.split('#')[0]);
}

export { pageTitle };
