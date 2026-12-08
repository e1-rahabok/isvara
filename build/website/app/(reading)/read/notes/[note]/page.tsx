import type { Metadata } from 'next';
import Link from '@/user-interface/frame/PageLink';
import { notFound } from 'next/navigation';
import { noteEntries, noteView } from '@/site-logic/book-reading/notesData';
import { noteHref } from '@/site-logic/book-reading/notes.mjs';
import { ReaderLightbox } from '@/user-interface/reader/Lightbox';
import { MONO } from '@/user-interface/frame/ui';
import { readWording as wording } from '@/site-logic/wording/server';
import { OG_IMAGE } from '@/site-logic/common/seo';

// A technical note of the author, a page of the Book (R-CONTENT-025). Its text is the file's, drawn with the diagrams and formulas
// it holds; the sections of the Book it deepens link to it and it links back to them.
export const dynamicParams = false;
export const generateStaticParams = () => noteEntries().map((n) => ({ note: n.id }));

const clip = (s: string, n = 155) => (s.length <= n ? s : `${s.slice(0, n).replace(/\s+\S*$/, '').replace(/[\s,;:.]+$/, '')}…`);

export async function generateMetadata({ params }: { params: Promise<{ note: string }> }): Promise<Metadata> {
  const { note } = await params;
  const v = noteView(note);
  if (!v) return {};
  const noteTitle = v.title;
  const title = wording('read-notes', 'browser-title', { title: noteTitle });
  const description = clip(wording('read-notes', 'browser-description', { title: noteTitle }));
  const url = noteHref(note);
  return { title: { absolute: title }, description, alternates: { canonical: url }, openGraph: { images: OG_IMAGE, type: 'article', title, description, url }, twitter: { card: 'summary_large_image', title, description } };
}

export default async function Page({ params }: { params: Promise<{ note: string }> }) {
  const { note } = await params;
  const v = noteView(note);
  if (!v) notFound();
  const all = noteEntries();
  const i = all.findIndex((n) => n.id === note);
  const prev = i > 0 ? all[i - 1] : null;
  const next = i < all.length - 1 ? all[i + 1] : null;
  const url = `https://isvara.io${noteHref(note)}`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'TechArticle', '@id': `${url}#article`, headline: v.title, name: v.title, inLanguage: 'en-GB', url, author: { '@type': 'Person', name: 'Iwan Rahabok' }, isAccessibleForFree: true, about: ['VMware Cloud Foundation', 'vSphere'] },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: wording('read-notes', 'trail-book'), item: 'https://isvara.io/learn' }, { '@type': 'ListItem', position: 2, name: wording('read-notes', 'trail-notes'), item: `https://isvara.io${noteHref(all[0].id)}` }, { '@type': 'ListItem', position: 3, name: v.title, item: url }] },
    ],
  };
  const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  return (
    <>
      <script type="application/ld+json">{JSON.stringify(ld)}</script>
      <ReaderLightbox />
      <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1360px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
        <article style={{ flex: '1 1 560px', minWidth: '0', maxWidth: '820px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
            <Link href="/learn" className="h-text-accent" style={{ color: 'var(--mute)' }}>{wording('read-notes', 'trail-book')}</Link>
            <span>/</span>
            <span>{wording('read-notes', 'trail-notes')}</span>
            <span>/</span>
            <span style={{ color: 'var(--ink)' }}>{v.title}</span>
          </div>
          <div className="sig-site prose sig-prose note-text" dangerouslySetInnerHTML={{ __html: v.html }} />
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: '12px', marginTop: '56px' }}>
            {prev ? <Link href={noteHref(prev.id)} className="h-line30" style={{ display: 'block', padding: '18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px' }}><span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{wording('read-notes', 'previous-note')}</span><span style={{ display: 'block', marginTop: '6px' }}>{prev.title}</span></Link> : <span />}
            {next && <Link href={noteHref(next.id)} className="h-line30" style={{ display: 'block', padding: '18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px', textAlign: 'right' }}><span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{wording('read-notes', 'next-note')}</span><span style={{ display: 'block', marginTop: '6px' }}>{next.title}</span></Link>}
          </div>
        </article>
        <aside style={{ flex: '0 1 280px', minWidth: 'min(100%,220px)', position: 'sticky', top: '96px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={kicker}>{wording('read-notes', 'deepens-heading')}</div>
          {v.sections.length ? (
            <ul data-deepens style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px' }}>
              {v.sections.map((s) => <li key={s.href}><Link href={s.href} className="h-text-accent">{s.title}</Link> <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' }}>{s.caption}</span></li>)}
            </ul>
          ) : <p style={{ margin: 0, fontSize: '14px', color: 'var(--mute)' }}>{wording('read-notes', 'no-section')}</p>}
        </aside>
      </main>
    </>
  );
}
