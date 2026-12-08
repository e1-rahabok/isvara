import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { alt, bookSections, latencies, layers, stops, terms, termLine } from '@/site-logic/infographics/ioPath.mjs';
import { readWording as wording } from '@/site-logic/wording/server';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';

// The first infographic, the I/O path (R-CONTENT-014): the drawing, then the text of every box, each with its sections of the Book or of a note as links.
// The author reviews it before it is published: until then the page says so.
const REVIEWED_BY_AUTHOR = false;

const title = wording('infographic-io-path', 'browser-title');
const description = wording('infographic-io-path', 'page-description');
const ALT = alt(wording);
const STOPS = stops(wording);
export const metadata: Metadata = {
  title: wording('infographic-io-path', 'title-suffix', { title }),
  description,
  alternates: { canonical: '/infographics/io-path' },
  // Not indexed until the author has reviewed it (R-CONTENT-014).
  ...(REVIEWED_BY_AUTHOR ? {} : { robots: { index: false, follow: true } }),
  openGraph: { images: OG_IMAGE, type: 'article', title, description, url: '/infographics/io-path' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function Page() {
  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  return (
    <main style={{ maxWidth: '980px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={kicker}>{wording('infographic-io-path', 'kicker')}</div>
      <h1 style={{ margin: '8px 0 12px' }}>{wording('infographic-io-path', 'page-title')}</h1>
      <p style={{ margin: '0 0 20px', color: 'var(--mute)', lineHeight: 1.6 }}>{description}</p>
      {/* On a phone the drawing keeps a readable size and scrolls inside its own box; the text of every box is below it. */}
      <div data-io-scroll style={{ overflowX: 'auto', borderRadius: '12px' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/infographics/io-path.svg" alt={ALT} width={860} style={{ display: 'block', width: '100%', minWidth: '760px', height: 'auto' }} />
      </div>
      <p data-io-stops style={{ margin: '12px 0 0', fontSize: '14px', color: 'var(--mute)' }}>{STOPS}</p>
      <div className="sig-site prose sig-prose" data-io-text>
        <h2>{wording('infographic-io-path', 'heading-boxes')}</h2>
        <ol>
          {layers(wording).map((l: { id: string; zone: string; title: string; detail: string; cites: { label: string; href: string }[] }) => (
            <li key={l.id} id={l.id}>
              <strong data-source="book">{l.title}</strong> ({l.zone}): <span data-source="book">{l.detail}</span>.{' '}
              {l.cites.map((c, i) => (
                <span key={c.href}>{i > 0 && ', '}<Link href={c.href}>{c.label}</Link></span>
              ))}
            </li>
          ))}
        </ol>
        <h2>{wording('infographic-io-path', 'heading-latencies')}</h2>
        <ul>
          {latencies(wording).map((m: { id: string; text: string; cite: { label: string; href: string } }) => (
            <li key={m.id}>{m.text}. <Link href={m.cite.href}>{m.cite.label}</Link></li>
          ))}
        </ul>
        <h2>{wording('infographic-io-path', 'heading-words')}</h2>
        <ul>
          {terms(wording).map(([t, d]: string[]) => (
            <li key={t}><strong>{t}</strong>{termLine(wording, t, d).slice(t.length)}.</li>
          ))}
        </ul>
        <h2>{wording('infographic-io-path', 'heading-book')}</h2>
        <ul>
          {bookSections(wording).map((s: { label: string; href: string }) => (
            <li key={s.href}><Link href={s.href}>{s.label}</Link></li>
          ))}
        </ul>
      </div>
    </main>
  );
}
