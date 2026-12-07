import Link from '@/user-interface/frame/PageLink';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

/** A long-prose entry of the wording folder (R-WORDING-002): Markdown, never HTML. A link to another site opens in a new tab,
 *  a link to a page of the site is a real link, a link to a place on the same page stays on it, and a wide table scrolls by itself. */
export function WordingMarkdown({ text, demoHref }: { text: string; demoHref?: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ node, href, children }) => {
          void node;
          const to = href ?? '';
          if (to.startsWith('/')) return <Link href={to}>{children}</Link>;
          if (to.startsWith('#')) return <a href={to}>{children}</a>;
          return <a href={to} target="_blank" rel="noopener" {...(demoHref && to === demoHref ? { 'data-pcm-demo': '' } : {})}>{children}</a>;
        },
        table: ({ node, children }) => { void node; return <div style={{ overflowX: 'auto' }}><table>{children}</table></div>; },
      }}
    >
      {text}
    </ReactMarkdown>
  );
}
