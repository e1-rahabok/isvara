import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import type { Element, ElementContent, Root } from 'hast';
import { figureUrl } from '@/site-logic/common/store-address.mjs';
import { sizeTable } from '@/site-logic/book-reading/tableColumns.mjs';
import { figureAnchor } from '@/site-logic/book-reading/searchIndex.mjs';
import type { SectionNotes } from '@/site-logic/book-reading/chapterMarkdown';

// The Book's Markdown as one string of HTML, drawn on the server (R-PERF-001). A page drawn as React elements is sent twice, once as HTML
// and once as the data the framework needs to rebuild the elements in the browser: 69 kB of 122 kB on a long Book page, and a long task
// to read it. The text of the Book has nothing to rebuild (no script touches it), so it is sent as HTML and only once as a string.
// Same rules as chapterComponents (chapterMarkdown.tsx): tables scroll inside a wrapper, figures keep their authored size and load
// lazily, a link inside a course page is pointed at its chapter page, the heading of a section a note deepens is followed by the note's link.

const MEDIA_BASE = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '';
type Options = { mapHref?: (href: string) => string; notes?: SectionNotes; slugs?: boolean };
const HEADINGS = new Set(['h2', 'h3', 'h4', 'h5', 'h6']);

function transform(tree: Root, opts: Options) {
  const walk = (parent: Root | Element) => {
    for (let i = 0; i < parent.children.length; i++) {
      const node = parent.children[i];
      if (node.type !== 'element') continue;
      if (node.tagName === 'table') {
        sizeTable(node);
        const wrap: Element = { type: 'element', tagName: 'div', properties: { className: ['prose-tablewrap'] }, children: [node] };
        parent.children[i] = wrap;
        walk(node);
        continue;
      }
      if (node.tagName === 'img') {
        const src = node.properties?.src;
        if (typeof src !== 'string') { parent.children.splice(i, 1); i--; continue; }
        const url = src.startsWith('/book-media/') ? figureUrl(MEDIA_BASE, src) : src;
        const style = typeof node.properties?.style === 'string' ? node.properties.style : '';
        const dim = style.match(/width:([\d.]+)in;height:([\d.]+)in/);
        node.properties = {
          ...(src.startsWith('/book-media/') ? { id: figureAnchor(src) } : {}),
          src: url,
          alt: typeof node.properties?.alt === 'string' ? node.properties.alt : '',
          ...(dim ? { width: Math.round(parseFloat(dim[1]) * 96), height: Math.round(parseFloat(dim[2]) * 96) } : {}),
          loading: 'lazy',
          decoding: 'async',
        };
        continue;
      }
      if (node.tagName === 'a' && opts.mapHref && typeof node.properties?.href === 'string') {
        node.properties.href = opts.mapHref(node.properties.href);
      }
      walk(node);
      if (HEADINGS.has(node.tagName) && opts.notes) {
        const id = node.properties?.id;
        const list = typeof id === 'string' ? opts.notes[id] : undefined;
        if (list?.length) {
          const links: ElementContent[] = list.map((n) => ({
            type: 'element', tagName: 'p',
            properties: { dataNoteLink: '', style: 'margin:4px 0 12px;font-size:14px' },
            children: [
              { type: 'element', tagName: 'strong', properties: {}, children: [{ type: 'text', value: `${n.kind === 'download' ? 'Download' : 'Technical note'}:` }] },
              { type: 'text', value: ' ' },
              { type: 'element', tagName: 'a', properties: { href: n.href }, children: [{ type: 'text', value: n.title }] },
            ],
          }));
          parent.children.splice(i + 1, 0, ...links);
          i += links.length;
        }
      }
    }
  };
  walk(tree);
}

/** The Markdown as HTML. `slugs` gives each heading its id, as the chapter page does. */
export function markdownHtml(markdown: string, opts: Options = {}): string {
  const processor = unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype, { allowDangerousHtml: true })
    .use(rehypeRaw);
  if (opts.slugs) processor.use(rehypeSlug);
  processor.use(() => (tree: Root) => transform(tree, opts)).use(rehypeStringify);
  return String(processor.processSync(markdown));
}
