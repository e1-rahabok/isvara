import fs from 'node:fs';
import path from 'node:path';
import type { Components } from 'react-markdown';
import { figureUrl } from '@/site-logic/common/store-address.mjs';
import { figureAnchor } from '@/site-logic/book-reading/searchIndex.mjs';

// One chapter page's Markdown, and the components that render it, shared by the reader
// (app/(reading)/read/[slug]/[page]) and anything else that renders a chapter slice, so all show
// exactly the same text, tables and figures. Server-only: it reads the book Markdown from disk.

const MEDIA_BASE = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '';

// Cache each book's split lines across the many page renders of one build/instance (a book splits
// into up to 19 pages, each of which would otherwise re-read and re-split the whole ~950KB file).
const fileLinesCache = new Map<string, string[]>();
export function linesFor(file: string): string[] {
  let lines = fileLinesCache.get(file);
  if (!lines) {
    // Strip carriage returns BEFORE splitting. Some .md lines end with CR CR LF (a double-CR
    // conversion artefact); remark-gfm then reads the extra CR as a blank line, which drops a blank
    // between a pipe table's header row and its |----| delimiter and makes the whole table fall
    // through to literal text (and inline pipes). Removing every \r and splitting on \n yields clean
    // lines AND the same line count as the reindex script's split('\n'), so book-pages.json slice
    // boundaries still line up. (Do NOT split on /\r\n|\r|\n/: it turns each CR CR LF into two splits,
    // doubling the line count and shifting every slice.)
    lines = fs.readFileSync(path.join(process.cwd(), file), 'utf-8').replace(/\r/g, '').split('\n');
    fileLinesCache.set(file, lines);
  }
  return lines;
}

/** This page's Markdown slice — plus the Part's GFM footnote definitions. Pandoc puts all `[^n]:`
 *  definitions at the very end of the file, i.e. outside most/every page slice, so without
 *  re-appending them the references render as literal "[^n]" text and the note bodies appear
 *  nowhere. remark-gfm renders only the definitions this page actually references, drops the rest,
 *  and ignores duplicates of any definitions already inside the slice (first definition wins). */
export function pageMarkdown(file: string, pg: { startLine: number; endLine: number }): string {
  const lines = linesFor(file);
  const footnoteDefs = lines.filter((l) => /^\[\^[^\]]+\]:/.test(l));
  return (
    lines
      .slice(pg.startLine, pg.endLine + 1)
      .join('\n')
      .replace(/^\[.*\]\(#.*\)$/gm, '') + // strip Word TOC links
    (footnoteDefs.length ? '\n\n' + footnoteDefs.join('\n') : '')
  );
}

/** Components for one page's render. Book figures live in public/book-media/<book>/ (or the Blob
 *  base in production). Each figure's box is reserved from its source inch dimensions (×96 -> px)
 *  so images streaming in do not shift layout (CLS); the first figure loads eagerly, at the browser's own priority
 *  (a text block is the page's largest paint, and a figure of 200 kB at high priority delays it, R-PERF-001), the rest stay lazy (`lazyAll`: a page of many sections, such as a course, loads every figure lazily). `mapHref` lets a host re-point internal links. */
export type SectionNotes = Record<string, { id: string; title: string; kind: string; href: string }[]>;

export function chapterComponents(opts: { mapHref?: (href: string) => string; lazyAll?: boolean; notes?: SectionNotes } = {}): Components {
  let imgSeen = 0;
  // R-CONTENT-025: under the heading of a section a note deepens, the note's title as a link ("Technical note", or "Download" for the spreadsheet).
  const withNotes = (Tag: 'h2' | 'h3' | 'h4' | 'h5' | 'h6') => {
    const Heading = ({ node, id, children, ...props }: { node?: unknown; id?: string; children?: React.ReactNode }) => {
      void node;
      const list = id && opts.notes ? opts.notes[id] : undefined;
      return (
        <>
          <Tag id={id} {...props}>{children}</Tag>
          {list?.map((n) => (
            <p key={n.id} data-note-link style={{ margin: '4px 0 12px', fontSize: '14px' }}>
              <strong>{n.kind === 'download' ? 'Download' : 'Technical note'}:</strong> <a href={n.href}>{n.title}</a>
            </p>
          ))}
        </>
      );
    };
    return Heading;
  };
  const components: Components = {
    ...(opts.notes && Object.keys(opts.notes).length ? { h2: withNotes('h2'), h3: withNotes('h3'), h4: withNotes('h4'), h5: withNotes('h5'), h6: withNotes('h6') } : {}),
    // Tables scroll inside a wrapper instead of being their own scroll box, so the table itself can
    // shrink-to-fit and let each column take the width its content wants (see .prose-tablewrap).
    table: ({ node, ...props }) => (
      <div className="prose-tablewrap">
        <table {...props} />
      </div>
    ),
    img: ({ node, src, alt }) => {
      if (typeof src !== 'string') return null;
      const url = src.startsWith('/book-media/') ? figureUrl(MEDIA_BASE, src) : src;
      const style = typeof node?.properties?.style === 'string' ? node.properties.style : '';
      const dim = style.match(/width:([\d.]+)in;height:([\d.]+)in/);
      const width = dim ? Math.round(parseFloat(dim[1]) * 96) : undefined;
      const height = dim ? Math.round(parseFloat(dim[2]) * 96) : undefined;
      const eager = imgSeen++ === 0 && !opts.lazyAll;
      return (
        // Figures come from Blob at their authored size, lazy-loaded here: next/image would add an
        // optimiser round-trip per figure for no gain.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          id={src.startsWith('/book-media/') ? figureAnchor(src) : undefined}
          src={url}
          alt={alt ?? ''}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
      );
    },
  };
  const { mapHref } = opts;
  if (mapHref) {
    components.a = ({ node, href, ...props }) => {
      void node; // react-markdown metadata, not a DOM attribute
      return <a href={href ? mapHref(href) : href} {...props} />;
    };
  }
  return components;
}
