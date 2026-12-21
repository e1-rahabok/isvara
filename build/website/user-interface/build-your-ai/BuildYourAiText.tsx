import Link from '@/user-interface/frame/PageLink';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import { BASE } from '@/site-logic/build-your-ai/rules.mjs';

/** A picture of Build Your AI in its wide and its narrow drawing (the narrow file is the same name with -narrow before .svg). */
export function Picture({ src, alt, maxWidth }: { src: string; alt: string; maxWidth?: string }) {
  const wide = src.startsWith('/') ? src : `${BASE}/${src}`;
  const narrow = wide.replace(/\.svg$/, '-narrow.svg');
  return (
    <picture>
      <source media="(max-width: 640px)" srcSet={narrow} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={wide} alt={alt} style={{ display: 'block', width: '100%', maxWidth: maxWidth ?? '100%', height: 'auto', margin: '8px 0 24px' }} />
    </picture>
  );
}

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
          // The picture leads the chapter and fills the width. A phone gets the narrow drawing, whose labels stay readable.
          img: ({ node, src, alt }) => { void node; return <Picture src={String(src ?? '')} alt={alt ?? ''} />; },
        }}
      >
        {text.replace(/<details>[\s\S]*?<\/details>\s*/g, '')}
      </ReactMarkdown>
    </div>
  );
}
