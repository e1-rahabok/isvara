import Link from '@/user-interface/frame/PageLink';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { BASE } from '@/site-logic/build-your-ai/rules.mjs';

/** One chapter of Build Your AI, shown as the workspace wrote it, without the text twin of its picture (the picture's description is its alt text) (R-CONTENT-033). The picture lives in
 *  /build-your-ai/images; `sha` is the SHA-256 of the text, declared so qa/check-build-your-ai.mjs can compare the page with the pin. */
export function BuildYourAiText({ file, text, sha }: { file: string; text: string; sha: string }) {
  return (
    <div className="sig-site prose sig-prose" data-source-file={file} data-source-sha256={sha}>
      <ReactMarkdown
        rehypePlugins={[rehypeRaw]}
        components={{
          a: ({ node, href, children, ...rest }) => {
            void node;
            const to = href ?? '';
            return to.startsWith('/') ? <Link href={to} {...rest}>{children}</Link> : <a href={to} {...rest}>{children}</a>;
          },
          // The picture is the lead of the chapter: it fills the width of the page.
          // eslint-disable-next-line @next/next/no-img-element
          img: ({ node, src, alt }) => { void node; return <img src={`${BASE}/${String(src ?? '')}`} alt={alt ?? ''} style={{ display: 'block', width: '100%', height: 'auto', margin: '8px 0 24px' }} />; },
        }}
      >
        {text.replace(/<details>[\s\S]*?<\/details>\s*/g, '')}
      </ReactMarkdown>
    </div>
  );
}
