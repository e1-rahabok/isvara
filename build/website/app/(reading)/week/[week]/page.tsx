import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import { OG_IMAGE } from '@/site-logic/common/seo';
import { readWording as wording } from '@/site-logic/wording/server';
import { quoteOfWeek } from '@/site-logic/practice/quotes';
import { MONO } from '@/user-interface/frame/ui';

const MEDIA_BASE = process.env.NEXT_PUBLIC_BOOK_MEDIA_BASE ?? '';
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const dayLabel = (iso: string) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);

// The source line names headings of the Book, which are the author's words: each heading is marked as the Book's text.
const SOURCE_MARK = '\u0001';
function splitSourceLine(line: string) {
  const at = line.indexOf(SOURCE_MARK);
  return at < 0 ? { before: line, after: '' } : { before: line.slice(0, at), after: line.slice(at + 1) };
}

type Props = { params: Promise<{ week: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { week } = await params;
  const w = quoteOfWeek(week);
  if (!w) return {};
  const title = wording('week', 'browser-title', { subject: w.quote.subject });
  const description = clip(w.quote.quote, 158);
  const url = `/week/${w.id}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { images: OG_IMAGE, type: 'article', title: `${title} · Isvara`, description, url },
    twitter: { card: 'summary_large_image', title: `${title} · Isvara`, description },
  };
}

// One week's quote and what it rests on (R-SITE-012): the sentence, the Book's paragraphs around it,
// a figure of the Book, and links to the sections it rests on. Every sentence is the author's, from the Book.
export default async function Week({ params }: Props) {
  const { week } = await params;
  const w = quoteOfWeek(week);
  if (!w) notFound();
  const q = w.quote;
  const sourceLine = splitSourceLine(wording('week', 'source-line', { source: SOURCE_MARK }));
  return (
    <main style={{ maxWidth: '820px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      <p style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)', margin: '0 0 18px' }}>
        {wording('week', 'kicker', { date: dayLabel(w.monday) })}
      </p>
      {q.strike && (
        <div data-wrong-line style={{ margin: '0 0 18px' }}>
          <p style={{ margin: '0 0 12px', color: 'var(--mute)', fontSize: '19px', lineHeight: 1.45 }}>
            <s>“{q.strike}”</s>
          </p>
          <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.5, color: 'var(--mute)' }}>
            <strong data-wrong-label style={{ fontFamily: MONO, fontSize: '13px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)', marginRight: '10px' }}>{wording('week', 'wrong-label')}</strong>
            {wording('week', 'wrong-note')}
          </p>
        </div>
      )}
      <h1 style={{ margin: '0 0 12px', fontSize: 'clamp(24px,3.4vw,36px)', lineHeight: 1.25, fontWeight: 600, color: 'var(--ink)' }}>
        <blockquote data-source="book" style={{ margin: 0 }}>“{q.quote}”</blockquote>
      </h1>
      <p style={{ margin: '0 0 32px', color: 'var(--mute)', fontSize: '14px', lineHeight: 1.5 }}>
        {sourceLine.before}
        {q.source.split(', ').map((part, i) => (
          <span key={i}>{i > 0 && ', '}<span data-source="book">{part}</span></span>
        ))}
        {sourceLine.after}
      </p>

      {q.paragraphs.length > 0 && (
        <section aria-labelledby="in-book" style={{ marginBottom: '32px' }}>
          <h2 id="in-book" style={{ fontSize: '19px', margin: '0 0 12px', color: 'var(--ink)' }}>{wording('week', 'in-book-heading')}</h2>
          {q.paragraphs.map((p, i) => (
            <p key={i} data-source="book" style={{ margin: '0 0 14px', fontSize: '16px', lineHeight: 1.65, color: 'var(--ink2)' }}>{p}</p>
          ))}
        </section>
      )}

      {q.figure && (
        <figure style={{ margin: '0 0 32px' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`${MEDIA_BASE}${q.figure.src}`}
            alt={q.figure.alt || wording('week', 'figure-alt', { title: q.section.title })}
            loading="lazy"
            style={{ maxWidth: '100%', height: 'auto', borderRadius: '8px', background: '#fff' }}
          />
          <figcaption style={{ marginTop: '8px', fontSize: '13px', color: 'var(--mute)' }}>{wording('week', 'figure-caption', { title: q.section.title })}</figcaption>
        </figure>
      )}

      <p style={{ margin: '0 0 28px', fontSize: '16px' }}><Link href="/leaders" style={{ color: 'var(--accent)', fontWeight: 600 }}>{wording('week', 'leaders-link')}</Link></p>

      <nav aria-labelledby="read-on">
        <h2 id="read-on" style={{ fontSize: '19px', margin: '0 0 12px', color: 'var(--ink)' }}>{wording('week', 'read-on-heading')}</h2>
        <ul style={{ margin: 0, paddingLeft: '20px', lineHeight: 1.9, fontSize: '16px' }}>
          <li><Link href={q.section.href} style={{ color: 'var(--accent)' }}><span data-source="book">{q.section.title}</span></Link>, {wording('week', 'section-of-quote')}</li>
          {q.links.filter((l) => l.href !== q.section.href).map((l) => (
            <li key={l.href}><Link href={l.href} style={{ color: 'var(--accent)' }}><span data-source="book">{l.title}</span></Link></li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
