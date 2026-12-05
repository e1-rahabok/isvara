import bookPages from '@/book/book-pages.json';

// Slim, client-safe accessor over book-pages.json (the ~46-page manifest). Kept separate from
// site-logic/book-reading/chapterIndex.ts so the home Library can list a Part's chapter pages without pulling the full
// 468-entry chapter index into the client bundle.
// `num` is the number of the page's own heading (R-CONTENT-028): a chapter 2, a section 2.3, or '' for a Part's introduction. `chapter` is
// the chapter the page sits in.
export type BookPage = { slug: string; title: string; level: number; num: string; chapter: string };

const pages = bookPages as Record<string, BookPage[]>;

/** A Part's opening page is headed just "PART 1" in the book (its title page); in a chapter list
 *  that reads as a duplicate of the Part, so it is listed as the introduction it is. Numbered, since
 *  Part 3 also has a chapter called "Introduction" and the two pages' titles must differ. */
export const pageTitle = (title: string) => title.trim().replace(/^part\s+(\d+)$/i, 'Part $1 introduction');

export function pagesForBook(book: string): BookPage[] {
  return (pages[book] ?? []).map((p) => ({ ...p, title: pageTitle(p.title) }));
}
