import books from '@/book/books.json';
import bookPages from '@/book/book-pages.json';
import { markdownHtml } from '@/site-logic/book-reading/markdownHtml';
import { sectionMarkdown } from '@/site-logic/book-reading/sectionMarkdown';

// The Book's own text of one section, as the reader shows it (R-CONTENT-003): same tables, same figures, text unchanged. A link inside
// the text that points to a heading of its own chapter opens that chapter page at the heading.
type Pg = { slug: string; startLine: number; endLine: number };
const pages = bookPages as unknown as Record<string, Pg[]>;

export function SectionText({ book, page, anchor }: { book: string; page: string; anchor: string }) {
  const file = (books as { id: string; file: string }[]).find((b) => b.id === book)?.file;
  const pg = pages[book]?.find((p) => p.slug === page);
  const md = file && pg ? sectionMarkdown(file, pg, anchor) : null;
  if (!md) return null;
  const html = markdownHtml(md, { mapHref: (h) => (h.startsWith('#') ? `/read/${book}/${page}${h}` : h) });
  return <div className="sig-site prose sig-prose" data-book-text="" data-source="book" style={{ overflowWrap: 'anywhere' }} dangerouslySetInnerHTML={{ __html: html }} />;
}
