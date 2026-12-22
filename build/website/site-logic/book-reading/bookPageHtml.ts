import books from '@/book/books.json';
import bookIndex from '@/book/chapter-index.json';
import { pagesForBook, sectionsForPage } from '@/site-logic/book-reading/chapterIndex';
import { pageMarkdown } from '@/site-logic/book-reading/chapterMarkdown';
import { markdownHtml } from '@/site-logic/book-reading/markdownHtml';
import { notesOfPage } from '@/site-logic/book-reading/notesData';
import { placedFigure } from '@/site-logic/infographics/diagramData';
import { figureHtml } from '@/site-logic/infographics/figureHtml.mjs';
import { linkTargets, linkTitles } from '@/site-logic/book-reading/pageFrame.mjs';

const TARGETS = linkTargets(bookIndex as { title: string; href: string; level: number }[]);

/** The HTML of one Book page's text: the Markdown of the page with its tables, figures, links to other pages and note links. Null for an address that is no page. */
export function bookPageHtml(slug: string, page: string): string | null {
  const book = (books as { id: string; file: string }[]).find((b) => b.id === slug);
  const pg = pagesForBook(slug).find((p) => p.slug === page);
  if (!book || !pg) return null;
  const outline = sectionsForPage(slug, page);
  const html = markdownHtml(linkTitles(pageMarkdown(book.file, pg), TARGETS, [pg.title, ...outline.map((o) => o.title)]), { notes: notesOfPage(slug, page), slugs: true });
  // The drawing the author placed at the start of this section (R-DIAGRAM-008): after its heading, before its first paragraph.
  const figure = placedFigure(slug, page);
  return figure ? figureHtml(html, figure) : html;
}

/** Every address of a page of the Book: { slug, page }. */
export function bookPageAddresses(): { slug: string; page: string }[] {
  return (books as { id: string }[]).flatMap((b) => pagesForBook(b.id).map((p) => ({ slug: b.id, page: p.slug })));
}
