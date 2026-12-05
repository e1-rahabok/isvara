import Link from '@/user-interface/frame/PageLink';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';

/** The overview of the whole product, shown as the workspace wrote it (R-CONTENT-023). The drawings are the workspace's
 *  own SVG files, copied at the pin; the text the workspace generates sits under each. `sha` is the SHA-256 of the text,
 *  declared on the page so qa/check-concept.mjs can compare the built page with the pin. */
export function ConceptText({ text, sha }: { text: string; sha: string }) {
  return (
    <div className="sig-site prose sig-prose" data-source-file="spec/concept.md" data-source-sha256={sha}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeRaw]}
        components={{
          // The overview names the tutorial's address in code; here it is the link to it.
          code: ({ node, children, ...rest }) => { void node; const t = String(children); return t === '/how-its-built' ? <Link href={t}><code {...rest}>{t}</code></Link> : <code {...rest}>{children}</code>; },
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ node, src, alt }) => { void node; return <img src={`/concept/${String(src ?? '').split('/').pop()}`} alt={alt ?? ''} style={{ maxWidth: '100%', height: 'auto' }} />; },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
