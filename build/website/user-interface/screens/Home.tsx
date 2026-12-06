'use client';

import Link from '@/user-interface/frame/PageLink';
import { useEffect, useState } from 'react';
import { useShortcutLabel } from '@/site-logic/common/useShortcutLabel';
import { newestSince, type Entry, type Recent } from '@/site-logic/weekly-changes/whatsNew';
import { useSig } from '../frame/store';
import { useAgent } from '@/user-interface/ask/AgentProvider';
import { HomePhone } from './HomePhone';
import { HomeConceptPicture } from './HomeConceptPicture';
import { MONO } from '../frame/ui';
import { ContinueReading } from '../reader/ContinueReading';
import { ApplicationCards, type CardsProps } from './ApplicationCards';
import { useWording } from '@/site-logic/wording/WordingProvider';

// The home page (R-SITE-002): one page for everyone. The server sends the same page to a first visit and a return; the browser
// then adds the welcome strip or "Since your last visit" from its own storage (R-SITE-009). With storage blocked or cleared the
// page shows the first visit and nothing fails.
export type HomeProps = {
  /** The three starts of the Book, each topic a link only where its course exists. */
  starts: { id: string; name: string; topics: { id: string; name: string; href: string | null }[] }[];
  /** The Executive Summary and the four Parts, in order. */
  parts: { id: string; name: string; altitude: string }[];
  /** What's New's entries, for "Since your last visit". */
  entries: Entry[];
  applications: CardsProps;
  /** The quote of the week, drawn inside the answer's box. */
  quote: React.ReactNode;
  /** The pages that other pieces of work build: a link shows only once its page is in the build. */
  built: { practiceWeek: boolean; leaders: boolean; tco: boolean };
};

const KEY = 'iops:lastVisit';
const plainDate = (d: string) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const today = () => new Date().toISOString().slice(0, 10);

const label: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' };
const h2: React.CSSProperties = { margin: '10px 0 0', fontSize: 'clamp(24px,2.6vw,34px)', fontWeight: '500', letterSpacing: '-.03em', lineHeight: '1.12' };
const box: React.CSSProperties = { padding: '22px 24px 24px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)', minWidth: '0' };
const body: React.CSSProperties = { margin: '10px 0 0', fontSize: '15px', lineHeight: '1.6', color: 'var(--mute)' };
const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '6px 8px', alignItems: 'baseline', padding: '12px 0', borderTop: '1px solid rgba(var(--line-rgb),.1)', fontSize: '15px', lineHeight: '1.5' };
const rowLabel: React.CSSProperties = { flex: 'none', minWidth: '132px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' };
const section: React.CSSProperties = { maxWidth: '1360px', margin: '0 auto', padding: 'clamp(32px,4vw,56px) clamp(16px,4vw,56px) 0' };

type Visit = { kind: 'first' } | { kind: 'return'; since: string; recent: Recent[] };

export function Home({ starts, parts, entries, applications, quote, built }: HomeProps) {
  const { S, set, ask, go, busy, heroAskRef, openPalette } = useSig();
  const { turns } = useAgent();
  const sc = useShortcutLabel();
  const wording = useWording();
  const [visit, setVisit] = useState<Visit | null>(null);

  // First visit or return, read from the browser's own storage; today's date is written after the page has been read.
  useEffect(() => {
    let last: string | null = null;
    try { last = window.localStorage.getItem(KEY); } catch { last = null; }
    const valid = last && /^\d{4}-\d{2}-\d{2}$/.test(last) ? last : null;
    setVisit(valid ? { kind: 'return', since: valid, recent: newestSince(valid, 3, entries) } : { kind: 'first' });
    try { window.localStorage.setItem(KEY, today()); } catch { /* storage blocked: the page stays as a first visit */ }
  }, [entries]);

  const submit = () => (S.draft.trim() ? ask(S.draft) : go('ask', true));

  return (
    <main>
      <section style={{ ...section, paddingTop: 'clamp(32px,5vw,72px)' }}>
        <h1 className="home-intro" style={{ margin: '0', whiteSpace: 'nowrap', fontSize: 'clamp(34px,4.6vw,60px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1.04' }}>{wording('home', 'hero-title')}</h1>
        <div className="home-top">
        <div className="home-top-main">
        <p className="home-intro" style={{ margin: '16px 0 0', maxWidth: '62ch', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)' }}>
          {wording('home', 'hero-intro')}
        </p>
        <p data-home-answer-line className="home-intro" style={{ margin: '12px 0 0', maxWidth: '62ch', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--ink)' }}>
          {wording('home', 'hero-problem')}
        </p>
        </div>
        <HomeConceptPicture />
        </div>
        <div className="home-hero" style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: '14px', marginTop: '28px' }}>
          <button type="button" onClick={openPalette} data-home-search className="h-line28" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '16px 18px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '12px', background: 'var(--panel)', fontSize: '16px', color: 'var(--mute)', textAlign: 'left' }}>
            <span>{wording('home', 'search-button')}</span>
            <span className="sig-hide-phone" style={{ fontFamily: MONO, fontSize: '11.5px', padding: '3px 7px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '4px', whiteSpace: 'nowrap' }}>{sc('K')}</span>
          </button>
          <div className="home-ask" style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 6px 6px 16px', border: '1px solid color-mix(in oklch, var(--accent-fill) 60%, transparent)', borderRadius: '12px', background: 'var(--panel)' }}>
            <input
              ref={heroAskRef}
              value={S.draft}
              onChange={(e) => set({ draft: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit(); }}
              placeholder={wording('home', 'ask-placeholder')}
              aria-label={wording('home', 'ask-label')}
              style={{ flex: '1', minWidth: '0', padding: '10px 0', border: '0', outline: '0', background: 'none', font: 'inherit', fontSize: '16px' }}
            />
            <button type="button" onClick={submit} disabled={busy} className="h-fill" style={{ padding: '11px 20px', border: '0', borderRadius: '8px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600' }}>{wording('home', 'ask-button')}</button>
          </div>
        </div>
        {visit?.kind === 'return' && turns.length > 0 && (
          <Link href="/ask" data-home-thread className="h-text-accent" style={{ display: 'inline-block', marginTop: '12px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>{wording('home', 'continue-thread')}</Link>
        )}
      </section>

      {/* Below 768 pixels the home page is the phone set: the Ask box and search above, then this week, today's question and the invitation (R-SITE-008). */}
      <HomePhone entries={entries} />

      <section className="desktop-only" style={section} aria-label={wording('home', 'main-section-label')}>
        <div className="home-grid">
                    <div className="hg-7" data-home-applications>
            <div style={label}>{wording('home', 'applications-label')}</div>
            <h2 style={h2}>{applications.vcenter ? wording('home', 'applications-title-two') : wording('home', 'applications-title-one')}</h2>
            <div style={{ marginTop: '16px' }}><ApplicationCards {...applications} /></div>
          </div>
          <div className="hg-5 hg-stack">
            <div data-home-answer className="stretch-card" style={box}>
              <div data-home-quote>{quote}</div>
              {built.leaders && (
                <Link href="/leaders" data-home-leaders className="h-text-accent above" style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>{wording('home', 'cio-link')}</Link>
              )}
            </div>
          </div>
          <div className="hg-4 hg-stack">
            {built.practiceWeek && (
              <div data-home-quiz style={box}>
                <div style={label}>{wording('home', 'quiz-label')}</div>
                <h2 style={h2}>{wording('home', 'quiz-title')}</h2>
                <p style={body}>{wording('home', 'quiz-text')}</p>
                <Link href="/practice/week" className="h-fill" style={{ display: 'inline-block', marginTop: '16px', padding: '12px 20px', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600' }}>{wording('home', 'quiz-button')}</Link>
              </div>
            )}
          </div>
          <div className="hg-8 hg-stack">
          {visit?.kind === 'return' && (
            <div data-home-return className="hg-continue">
              <ContinueReading />
            </div>
          )}
                    <div className="hg-paths" data-home-paths style={box}>
            <div style={label}>{wording('home', 'book-label')}</div>
            <h2 style={h2}>{wording('home', 'book-title')}</h2>
            <p style={body}>{wording('home', 'book-text')}</p>
            <div style={{ marginTop: '18px' }}>
              <div style={row}>
                <span style={rowLabel}>{wording('home', 'book-in-order')}</span>
                <span>
                  {parts.map((p, i) => (
                    <span key={p.id}>{i > 0 && ' · '}<Link href={`/read/${p.id}`} className="h-text-accent" style={{ color: 'var(--ink3)' }}>{p.name}</Link></span>
                  ))}
                </span>
              </div>
              <div style={row}>
                <span style={rowLabel}>{wording('home', 'book-framework')}</span>
                <Link href="/learn#framework" className="h-text-accent" style={{ color: 'var(--ink3)' }}>{wording('home', 'book-framework-link')}</Link>
              </div>
              {starts.map((s) => (
                <div key={s.id} style={row}>
                  <span style={rowLabel}>{s.id === 'operation' ? wording('home', 'book-from-operation') : s.id === 'object' ? wording('home', 'book-from-object') : wording('home', 'book-from-technology')}</span>
                  <span>
                    {s.topics.map((t, i) => (
                      <span key={t.id}>
                        {i > 0 && ' · '}
                        {t.href ? <Link href={t.href} className="h-text-accent" style={{ color: 'var(--ink3)' }}>{t.name}</Link> : <span style={{ color: 'var(--mute)' }}>{t.name}</span>}
                      </span>
                    ))}
                  </span>
                </div>
              ))}
            </div>
            <Link href="/learn" className="h-fill" style={{ display: 'inline-block', marginTop: '20px', padding: '12px 20px', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600' }}>{wording('home', 'book-open')}</Link>
          </div>
          </div>
          {visit?.kind === 'first' && (
            <div data-home-first className="hg-4" style={{ ...box, alignSelf: 'start' }}>
              <span style={{ fontSize: '16px', lineHeight: '1.5' }}>{wording('home', 'first-visit-text')}</span>
              <span style={{ display: 'flex', gap: '18px', fontWeight: '500', marginTop: '10px' }}>
                <button type="button" onClick={openPalette} className="h-text-accent" style={{ padding: '0', border: '0', background: 'none', font: 'inherit', color: 'var(--accent)' }}>{wording('home', 'first-visit-search')}</button>
                <Link href="/ask" className="h-text-accent" style={{ color: 'var(--accent)' }}>{wording('home', 'first-visit-ask')}</Link>
                <Link href="/learn" className="h-text-accent" style={{ color: 'var(--accent)' }}>{wording('home', 'first-visit-read')}</Link>
              </span>
            </div>
          )}
          {visit?.kind === 'return' && visit.recent.length > 0 && (
            <div data-home-since className="hg-4" style={{ ...box, alignSelf: 'start' }}>
              <div style={label}>{wording('home', 'since-label')}</div>
              <ul style={{ margin: '10px 0 0', padding: '0', listStyle: 'none' }}>
                {visit.recent.map((r) => (
                  <li key={r.week + r.title} style={{ padding: '6px 0', fontSize: '15.5px' }}>
                    <Link href={r.href} className="h-text-accent" style={{ color: 'var(--ink)' }}>{r.title}</Link>
                    {r.correction && <span style={{ marginLeft: '8px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>{wording('home', 'correction-tag')}</span>}
                  </li>
                ))}
              </ul>
              <Link href={`/whats-new#${visit.recent[visit.recent.length - 1].week}`} className="h-text-accent" style={{ display: 'inline-block', marginTop: '8px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>{wording('home', 'whats-new-since', { date: plainDate(visit.since) })}</Link>
            </div>
          )}
                    <div className="hg-dl" data-home-download style={box}>
            <div style={label}>{wording('home', 'download-label')}</div>
            <h2 style={h2}>{wording('home', 'download-title')}</h2>
            <p style={body}>{wording('home', 'download-text')}</p>
            <Link href="/download" className="h-text-accent" style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>{wording('home', 'download-link')}</Link>
          </div>
                    <div className="hg-4" data-home-built style={box}>
            <div style={label}>{wording('home', 'built-label')}</div>
            <h2 style={h2}>{wording('home', 'built-title')}</h2>
            <p style={body}>{wording('home', 'built-text')}</p>
            <Link href="/how-its-built" className="h-text-accent" style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>{wording('home', 'built-link')}</Link>
          </div>
        </div>
      </section>
      {/* The Tools row (R-SITE-002): last, full width, two cards and a link to the tools page. Part of the desktop set; the phone shows none. */}
      <section className="desktop-only" style={{ ...section, paddingBottom: 'clamp(32px,4vw,56px)' }} aria-label={wording('home', 'tools-label')} data-home-tools>
        <div style={label}>{wording('home', 'tools-label')}</div>
        <h2 style={h2}>{wording('home', 'tools-title')}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 'clamp(18px,2.4vw,36px)', marginTop: '16px' }}>
          <div data-home-tool="capacity-planner" style={box}>
            <h3 style={{ margin: '0', fontSize: '20px', fontWeight: '500', letterSpacing: '-.02em' }}>{wording('home', 'tools-capacity-name')}</h3>
            <p style={body}>{wording('home', 'tools-capacity-text')}</p>
            <Link href="/tools/capacity-planner" className="h-text-accent" style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>{wording('home', 'tools-capacity-link')}</Link>
          </div>
          <div data-home-tool="cost-calculator" style={box}>
            <h3 style={{ margin: '0', fontSize: '20px', fontWeight: '500', letterSpacing: '-.02em' }}>{wording('home', 'tools-tco-name')}</h3>
            <p style={body}>{wording('home', 'tools-tco-text')}</p>
            {built.tco
              ? <Link href="/tools/cost-calculator" className="h-text-accent" style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>{wording('home', 'tools-tco-link')}</Link>
              : <span style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', color: 'var(--mute)' }}>{wording('home', 'tools-tco-soon')}</span>}
          </div>
        </div>
        <Link href="/tools" className="h-text-accent" style={{ display: 'inline-block', marginTop: '20px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>{wording('home', 'tools-more')}</Link>
      </section>
    </main>
  );
}
