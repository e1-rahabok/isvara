import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { ALT, BOOK_SECTIONS, LATENCIES, LAYERS, STOPS, TERMS } from '@/site-logic/infographics/ioPath.mjs';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { MONO } from '@/user-interface/frame/ui';

// The first infographic, the I/O path (R-CONTENT-014): the drawing, then the text of every box, each with its sections of the Book or of a note as links.
// The author reviews it before it is published: until then the page says so.
const REVIEWED_BY_AUTHOR = false;

const title = 'The I/O path of one write';
const description = 'One write from an application in a VM to the storage hardware: eleven layers, the virtualization boundary and the esxtop latencies, each with its section of the Book.';
export const metadata: Metadata = {
  title: `${title} · Infographic`,
  description,
  alternates: { canonical: '/infographics/io-path' },
  // A draft is not indexed: the author has not reviewed it (R-CONTENT-014).
  ...(REVIEWED_BY_AUTHOR ? {} : { robots: { index: false, follow: true } }),
  openGraph: { images: OG_IMAGE, type: 'article', title, description, url: '/infographics/io-path' },
  twitter: { card: 'summary_large_image', title, description },
};

export default function Page() {
  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  return (
    <main style={{ maxWidth: '980px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={kicker}>Infographic</div>
      <h1 style={{ margin: '8px 0 12px' }}>{title}</h1>
      <p style={{ margin: '0 0 20px', color: 'var(--mute)', lineHeight: 1.6 }}>{description}</p>
      {!REVIEWED_BY_AUTHOR && (
        <p data-draft style={{ margin: '0 0 20px', padding: '12px 14px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '10px', fontSize: '14px' }}>Draft: the author has not reviewed this infographic yet.</p>
      )}
      {/* On a phone the drawing keeps a readable size and scrolls inside its own box; the text of every box is below it. */}
      <div data-io-scroll style={{ overflowX: 'auto', borderRadius: '12px' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/infographics/io-path.svg" alt={ALT} width={860} style={{ display: 'block', width: '100%', minWidth: '760px', height: 'auto' }} />
      </div>
      <p data-io-stops style={{ margin: '12px 0 0', fontSize: '14px', color: 'var(--mute)' }}>{STOPS}</p>
      <div className="sig-site prose sig-prose" data-io-text>
        <h2>The text of every box</h2>
        <ol>
          {LAYERS.map((l: { id: string; zone: string; title: string; detail: string; cites: { label: string; href: string }[] }) => (
            <li key={l.id} id={l.id}>
              <strong data-source="book">{l.title}</strong> ({l.zone}): <span data-source="book">{l.detail}</span>.{' '}
              {l.cites.map((c, i) => (
                <span key={c.href}>{i > 0 && ', '}<Link href={c.href}>{c.label}</Link></span>
              ))}
            </li>
          ))}
        </ol>
        <h2>The latencies beside the boxes</h2>
        <ul>
          {LATENCIES.map((m: { id: string; text: string; cite: { label: string; href: string } }) => (
            <li key={m.id}>{m.text}. <Link href={m.cite.href}>{m.cite.label}</Link></li>
          ))}
        </ul>
        <h2>Words on this page</h2>
        <ul>
          {TERMS.map(([t, d]: string[]) => (
            <li key={t}><strong>{t}</strong>{d.includes('; ') ? ` stands for ${d.split('; ')[0]}: ${d.split('; ').slice(1).join('; ')}` : `: ${d}`}.</li>
          ))}
        </ul>
        <h2>In the Book</h2>
        <ul>
          {BOOK_SECTIONS.map((s: { label: string; href: string }) => (
            <li key={s.href}><Link href={s.href}>{s.label}</Link></li>
          ))}
        </ul>
      </div>
    </main>
  );
}
