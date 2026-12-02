import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import books from '@/book/books.json';
import bookPages from '@/book/book-pages.json';
import { chapterComponents } from '@/site-logic/book-reading/chapterMarkdown';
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
  return (
    <div className="sig-site prose sig-prose" data-source="book" style={{ overflowWrap: 'anywhere' }}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={chapterComponents({ lazyAll: true, mapHref: (h) => (h.startsWith('#') ? `/read/${book}/${page}${h}` : h) })}
      >
        {md}
      </ReactMarkdown>
    </div>
  );
}
