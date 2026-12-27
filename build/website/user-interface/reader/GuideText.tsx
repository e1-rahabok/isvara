import Link from '@/user-interface/frame/PageLink';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeRaw from 'rehype-raw';
import { columnWidths } from '@/site-logic/book-reading/tableColumns.mjs';
import rehypeSlug from 'rehype-slug';
import { ROLES, partsOf } from '@/site-logic/build-your-ai/rules.mjs';

/** A picture of a guide in its wide and its narrow drawing (the narrow file is the same name with -narrow before .svg). */
export function Picture({ src, alt, maxWidth }: { src: string; alt: string; maxWidth?: string }) {
  const narrow = src.replace(/\.svg$/, '-narrow.svg');
  return (
    <picture>
      <source media="(max-width: 640px)" srcSet={narrow} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} style={{ display: 'block', width: '100%', maxWidth: maxWidth ?? '100%', height: 'auto', margin: '8px 0 24px' }} />
    </picture>
  );
}

/** The parts of a page that have their own look: the steps are cards, the lesson and the tips stand side by side, the result is a panel in the
 *  colour of what the reader writes down. A section without an entry is plain text. */
const PART: Record<string, string> = { 'The steps': 'steps', 'A lesson from Agent E2': 'lesson', Tips: 'tips', 'Your result': 'result' };

/** The bold opening of a step, `You: mark each answer.`, as the name of who does it in the colour of its role, and what to do. */
function StepLead({ children }: { children?: React.ReactNode }) {
  const lead = /^(You|With AI): ([\s\S]+)$/.exec(String(children ?? ''));
  if (!lead) return <strong>{children}</strong>;
  const role = lead[1] === 'You' ? 'you' : 'ai';
  return (
    <>
      <span className="byai-who" data-role={role} style={{ background: ROLES[role].fill, borderColor: ROLES[role].line }}>{lead[1]}</span>
      <strong className="byai-do">{lead[2].charAt(0).toUpperCase() + lead[2].slice(1)}</strong>
    </>
  );
}

/** One page of a guide with steps, Build Your AI (R-CONTENT-034) or Spec-driven Development (R-CONTENT-035), shown as the workspace wrote it,
 *  without the text twins of its pictures (a picture's description is its alt text). `hrefOf` and `imageOf` turn a link and a picture of the text
 *  into addresses of the site; `sha` is the SHA-256 of the text, declared so that a check can compare the page with the pin. */
export function GuideText({ file, text, sha, hrefOf, imageOf }: { file: string; text: string; sha: string; hrefOf: (href: string) => string; imageOf: (src: string) => string }) {
  const parts: { name: string; text: string }[] = partsOf(text);
  // Without a lesson the result stands beside the tips.
  const pair = !parts.some((p) => PART[p.name] === 'lesson') || undefined;
  return (
    <div className="sig-site prose sig-prose byai" data-pair={pair} data-source-file={file} data-source-sha256={sha}>
      {parts.map(({ name, text: part }) => {
        const look = PART[name];
        return (
          <section key={name} data-part={look ?? 'text'} style={look === 'result' ? { borderColor: ROLES.written.line } : undefined}>
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              rehypePlugins={[rehypeRaw, rehypeSlug]}
              components={{
                a: ({ node, href, children, ...rest }) => {
                  void node;
                  const to = hrefOf(href ?? '');
                  return to.startsWith('/') ? <Link href={to} {...rest}>{children}</Link> : <a href={to} {...rest}>{children}</a>;
                },
                // A picture fills the width. A phone gets the narrow drawing, whose labels stay readable.
                img: ({ node, src, alt }) => { void node; return <Picture src={imageOf(String(src ?? ''))} alt={alt ?? ''} />; },
                ...(look === 'steps' ? { strong: ({ children }: { children?: React.ReactNode }) => <StepLead>{children}</StepLead> } : {}),
                table: ({ node, ...props }) => {
                  const sized = node ? columnWidths(node) : null;
                  return (
                    <div className="prose-tablewrap">
                      {sized ? (
                        <table {...props} className="prose-sized" style={{ minWidth: `${sized.minRem}rem` }}>
                          <colgroup>{sized.widths.map((w, i) => <col key={i} style={{ width: `${w}%` }} />)}</colgroup>
                          {props.children}
                        </table>
                      ) : <table {...props} />}
                    </div>
                  );
                },
              }}
            >
              {part}
            </ReactMarkdown>
          </section>
        );
      })}
    </div>
  );
}
