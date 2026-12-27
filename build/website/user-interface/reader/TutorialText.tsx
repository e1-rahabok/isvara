import Link from '@/user-interface/frame/PageLink';
import { columnWidths } from '@/site-logic/book-reading/tableColumns.mjs';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import rehypeSlug from 'rehype-slug';
import { resolveHref, resolveImage } from '@/site-logic/tutorial/tutorial.mjs';

/** One tutorial file, shown as it was written (R-CONTENT-022). Its links are resolved from the file's own
 *  place in the workspace: another chapter or template stays on the site, a file the site does not carry
 *  leads to the workspace at the pinned commit. `sha` is the SHA-256 of the text, declared on the page so
 *  qa/check-tutorial.mjs can compare the built page with the pin. */
export function TutorialText({ file, text, sha, chapters, templates, commit }: { file: string; text: string; sha: string; chapters: string[]; templates: string[]; commit: string }) {
  const ctx = { chapters, templates, commit };
  return (
    <div className="sig-site prose sig-prose tutorial-text" data-source-file={file} data-source-sha256={sha}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw, rehypeSlug]}
        components={{
          a: ({ node, href, children, ...rest }) => {
            void node;
            const to = resolveHref(href ?? '', file, ctx);
            if (to.startsWith('/')) return <Link href={to} {...rest}>{children}</Link>;
            return <a href={to} {...rest}>{children}</a>;
          },
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ node, src, alt }) => { void node; return <img src={resolveImage(typeof src === 'string' ? src : '', file)} alt={alt ?? ''} loading="lazy" style={{ maxWidth: '100%', height: 'auto' }} />; },
          table: ({ node, ...props }) => {
            const sized = node ? columnWidths(node) : null;
            if (!sized) return <div className="prose-tablewrap"><table {...props} /></div>;
            return (
              <div className="prose-tablewrap">
                <table {...props} className="prose-sized" style={{ minWidth: `${sized.minRem}rem` }}>
                  <colgroup>{sized.widths.map((w, i) => <col key={i} style={{ width: `${w}%` }} />)}</colgroup>
                  {props.children}
                </table>
              </div>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
