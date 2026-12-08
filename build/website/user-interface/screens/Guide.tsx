'use client';

import Link from '@/user-interface/frame/PageLink';
import { Fragment } from 'react';
import { addressOfEntry, outlineForBook } from '@/site-logic/book-reading/bookOutline';
import { useShortcutLabel } from '@/site-logic/common/useShortcutLabel';
import { DIAL_QUESTIONS, NUMBERED, PARTS, partById, readTime, hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';
import { ChapterNav } from '../reader/ChapterNav';

// The guide, in the design's three-column reading layout, filled from the real books: the Part list
// and chapter counts come from the page manifest, every chapter opens in the reader
// (/read/...), and the design's sample chapter becomes the selected Part's overview.
const scrollToId = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

const read = (book: string, page: string) => `/read/${book}/${page}`;

export function Guide({ book }: { book: string }) {
  const { ask, busy } = useSig();
  const sc = useShortcutLabel();
  const part = partById(book);
  const i = PARTS.indexOf(part);
  const prev = PARTS[i - 1], next = PARTS[i + 1];
  const crumb = part.id === 'exec-summary' ? part.title : `${part.title} · ${part.altitude}`;
  const pi = NUMBERED.indexOf(part);
  const questions = DIAL_QUESTIONS.filter(([, p]) => p === pi).map(([q]) => q);
  const guide = (id: string) => hrefFor(`book:${id}`);
  const h2: React.CSSProperties = { margin: '48px 0 0', fontSize: '26px', fontWeight: '500', letterSpacing: '-.02em', scrollMarginTop: '96px' };

  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(28px,4vw,64px)', maxWidth: '1720px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,3vw,48px) clamp(64px,8vw,104px)', alignItems: 'flex-start' }}>
      <nav aria-label="The guide" className="sig-reader-nav sig-reader-wide" style={{ flex: '0 1 260px', minWidth: 'min(100%,220px)', position: 'sticky', top: '96px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
        <ChapterNav here={`${part.name} · overview`} label="Chapters">
        <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' }}>The guide</div>
        <div style={{ display: 'flex', flexDirection: 'column', marginTop: '14px', borderTop: '1px solid rgba(var(--line-rgb),.1)' }}>
          {PARTS.map((p) => {
            const current = p.id === part.id;
            const numbered = p.id !== 'exec-summary';
            return (
              <div key={p.id} style={{ padding: '12px 0', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
                <Link href={guide(p.id)} aria-current={current ? 'page' : undefined} className="sig-btn h-text-accent" style={{ display: 'flex', width: '100%', gap: '12px', alignItems: 'baseline', padding: '0', border: '0', background: 'none', fontSize: '14.5px', textAlign: 'left' }}>
                  <span style={{ fontFamily: MONO, fontSize: '11.5px', color: numbered ? 'var(--dim)' : 'var(--accent)' }}>{p.n}</span>
                  <span style={{ flex: '1', color: current ? 'var(--ink)' : 'var(--ink3)' }}>{p.name}</span>
                  <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{numbered ? p.chapters : ''}</span>
                </Link>
                {current && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', margin: '10px 0 0 28px', fontSize: '13.5px' }}>
                    {p.pages.filter((pg) => !pg.num).map((pg) => (
                      <Link key={pg.slug} href={read(p.id, pg.slug)} className="h-text-accent" style={{ padding: '6px 10px', borderRadius: '6px', color: 'var(--ink3)' }}>
                        {pg.title}
                      </Link>
                    ))}
                    {outlineForBook(p.id).map((c) => (
                      <Link key={c.num} href={addressOfEntry(p.id, c)} className="h-text-accent" style={{ padding: '6px 10px', borderRadius: '6px', color: 'var(--ink3)' }}>
                        {c.num} · {c.title}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
        </ChapterNav>
      </nav>

      <article style={{ flex: '1 1 480px', minWidth: '0', maxWidth: '720px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
          <Link href={hrefFor('guide')} className="h-text-accent" style={{ color: 'var(--mute)' }}>Guide</Link><span>/</span><span>{crumb}</span><span>/</span><span style={{ color: 'var(--ink)' }}>Overview</span>
        </div>
        <h1 style={{ margin: '20px 0 0', fontSize: 'clamp(38px,5vw,60px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1.02' }}>{part.name}</h1>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '18px', marginTop: '18px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute2)' }}>
          <span>{part.words.toLocaleString('en-GB')} words · {readTime(part.words)}</span>
        </div>
        <div style={{ marginTop: '40px', fontSize: '18px', lineHeight: '1.75', color: 'var(--ink2)' }}>
          <p style={{ margin: '0', fontSize: '21px', lineHeight: '1.6', color: 'var(--ink)', textWrap: 'pretty' }}>{part.desc}</p>
          <div style={{ margin: '36px 0', padding: '24px 26px', borderRadius: '12px', background: 'var(--panel2)', border: '1px solid rgba(var(--line-rgb),.1)' }}>
            <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>Start here</div>
            <p style={{ margin: '10px 0 0', fontSize: '20px', lineHeight: '1.5', color: 'var(--ink)' }}>
              {part.chapters} {part.chapters === 1 ? 'chapter' : 'chapters'}, {readTime(part.words)}. Read them in order, or jump to any of them below.
            </p>
            <Link href={hrefFor(part.first)} className="sig-btn h-fill" style={{ marginTop: '16px', padding: '11px 18px', border: '0', borderRadius: '8px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '14.5px', fontWeight: '600' }}>Start reading →</Link>
          </div>
          <h2 id="sig-chapters" style={h2}>Chapters</h2>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: '16px', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
            {part.pages.filter((pg) => !pg.num).map((pg) => (
              <Link key={pg.slug} href={hrefFor(read(part.id, pg.slug))} className="sig-btn h-panel" style={{ display: 'grid', gridTemplateColumns: '48px minmax(0,1fr) auto', gap: '16px', alignItems: 'center', padding: '14px 6px', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.1)', background: 'none', textAlign: 'left' }}>
                <span style={{ fontFamily: MONO, fontSize: '12.5px', color: 'var(--accent)' }}></span>
                <span style={{ minWidth: '0', fontSize: '16.5px', fontWeight: '500', paddingLeft: '0' }}>{pg.title}</span>
                <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>Read →</span>
              </Link>
            ))}
            {outlineForBook(part.id).map((c) => (
              <Fragment key={c.num}>
              <Link key={c.num} href={hrefFor(addressOfEntry(part.id, c))} className="sig-btn h-panel" style={{ display: 'grid', gridTemplateColumns: '48px minmax(0,1fr) auto', gap: '16px', alignItems: 'center', padding: '14px 6px', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.1)', background: 'none', textAlign: 'left' }}>
                <span style={{ fontFamily: MONO, fontSize: '12.5px', color: 'var(--accent)' }}>{c.num}</span>
                <span style={{ minWidth: '0', fontSize: '16.5px', fontWeight: '500', paddingLeft: '0' }}>{c.title}</span>
                <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>Read →</span>
              </Link>
                {c.sections.map((sec) => (
              <Link key={sec.num} href={hrefFor(addressOfEntry(part.id, sec))} className="sig-btn h-panel" style={{ display: 'grid', gridTemplateColumns: '48px minmax(0,1fr) auto', gap: '16px', alignItems: 'center', padding: '9px 6px', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.1)', background: 'none', textAlign: 'left' }}>
                <span style={{ fontFamily: MONO, fontSize: '12.5px', color: 'var(--accent)' }}>{sec.num}</span>
                <span style={{ minWidth: '0', fontSize: '15px', fontWeight: '400', paddingLeft: '14px' }}>{sec.title}</span>
                <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>Read →</span>
              </Link>
                ))}
              </Fragment>
            ))}
          </div>
          {questions.length > 0 && (
            <>
              <h2 id="sig-questions" style={h2}>Questions it answers</h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
                {questions.map((q) => (
                  <button key={q} type="button" onClick={() => ask(q)} disabled={busy} className="h-accent-ink" style={{ padding: '9px 14px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', background: 'none', fontSize: '14px', lineHeight: '1.35', color: 'var(--ink3)', textAlign: 'left' }}>{q}</button>
                ))}
              </div>
            </>
          )}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,240px),1fr))', gap: '12px', marginTop: '56px' }}>
          {prev ? (
            <Link href={guide(prev.id)} className="sig-btn h-line30" style={{ display: 'block', padding: '18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px', background: 'none', textAlign: 'left' }}>
              <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>← Previous</span>
              <span style={{ display: 'block', marginTop: '6px', fontSize: '16px' }}>{prev.id === 'exec-summary' ? prev.title : `${prev.title} · ${prev.altitude}`}</span>
            </Link>
          ) : <span />}
          {next && (
            <Link href={guide(next.id)} className="sig-btn h-line30" style={{ display: 'block', padding: '18px 20px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px', background: 'none', textAlign: 'right' }}>
              <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>Next →</span>
              <span style={{ display: 'block', marginTop: '6px', fontSize: '16px' }}>{`${next.title} · ${next.altitude}`}</span>
            </Link>
          )}
        </div>
      </article>

      <aside className="sig-reader-rail" style={{ flex: '0 1 240px', minWidth: 'min(100%,220px)', marginLeft: 'auto', position: 'sticky', top: '96px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' }}>On this page</div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '10px', fontSize: '14px', color: 'var(--ink3)' }}>
          <button type="button" onClick={() => scrollToId('sig-chapters')} className="h-text-accent" style={{ padding: '0', border: '0', background: 'none', color: 'var(--ink3)' }}>Chapters</button>
          {questions.length > 0 && <button type="button" onClick={() => scrollToId('sig-questions')} className="h-text-accent" style={{ padding: '0', border: '0', background: 'none', color: 'var(--ink3)' }}>Questions it answers</button>}
        </div>
        <button type="button" onClick={() => ask(`What does ${crumb} cover, and where should I start?`, crumb)} disabled={busy} className="h-tint12" style={{ marginTop: '12px', padding: '16px', border: '1px solid color-mix(in oklch, var(--accent-fill) 40%, transparent)', borderRadius: '10px', background: 'color-mix(in oklch, var(--accent-fill) 6%, transparent)', textAlign: 'left' }}>
          <span style={{ display: 'block', fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>{sc('I')}</span>
          <span style={{ display: 'block', marginTop: '6px', fontSize: '15px', fontWeight: '500' }}>Ask about this {part.id === 'exec-summary' ? 'summary' : 'Part'}</span>
        </button>
        <Link href={hrefFor('map')} className="sig-btn h-line30" style={{ padding: '16px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px', background: 'var(--panel)', textAlign: 'left' }}>
          <span style={{ display: 'block', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>The guide</span>
          <span style={{ display: 'block', marginTop: '6px', fontSize: '15px', fontWeight: '500' }}>The map and every chapter</span>
        </Link>
      </aside>
    </main>
  );
}
