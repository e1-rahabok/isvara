'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useShortcutLabel } from '@/site-logic/common/useShortcutLabel';
import { newestSince, type Entry, type Recent } from '@/site-logic/weekly-changes/whatsNew';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';
import { ContinueReading } from '../reader/ContinueReading';
import { ApplicationCards, type CardsProps } from './ApplicationCards';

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
};

const HINT = 'Ask about VCF, vSphere, vSAN or capacity';
const KEY = 'iops:lastVisit';
const today = () => new Date().toISOString().slice(0, 10);

const label: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' };
const h2: React.CSSProperties = { margin: '10px 0 0', fontSize: 'clamp(24px,2.6vw,34px)', fontWeight: '500', letterSpacing: '-.03em', lineHeight: '1.12' };
const box: React.CSSProperties = { padding: '22px 24px 24px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '16px', background: 'var(--panel)', minWidth: '0' };
const body: React.CSSProperties = { margin: '10px 0 0', fontSize: '15px', lineHeight: '1.6', color: 'var(--mute)' };
const row: React.CSSProperties = { display: 'flex', flexWrap: 'wrap', gap: '6px 8px', alignItems: 'baseline', padding: '12px 0', borderTop: '1px solid rgba(var(--line-rgb),.1)', fontSize: '15px', lineHeight: '1.5' };
const rowLabel: React.CSSProperties = { flex: 'none', minWidth: '132px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' };
const section: React.CSSProperties = { maxWidth: '1360px', margin: '0 auto', padding: 'clamp(32px,4vw,56px) clamp(16px,4vw,56px) 0' };

type Visit = { kind: 'first' } | { kind: 'return'; since: string; recent: Recent[] };

export function Home({ starts, parts, entries, applications }: HomeProps) {
  const { S, set, ask, go, busy, heroAskRef, openPalette } = useSig();
  const sc = useShortcutLabel();
  const [visit, setVisit] = useState<Visit | null>(null);

  // The floating Ask button appears once the Ask box has scrolled out of view.
  useEffect(() => {
    const check = () => {
      const el = heroAskRef.current;
      let off = true;
      if (el) { const r = el.getBoundingClientRect(); off = r.bottom < 0 || r.top > window.innerHeight; }
      set({ heroOff: off });
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => { window.removeEventListener('scroll', check); window.removeEventListener('resize', check); };
  }, [heroAskRef, set]);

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
        <h1 style={{ margin: '0', fontSize: 'clamp(34px,4.6vw,60px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1.04', textWrap: 'balance', maxWidth: '18ch' }}>Isvara, a field guide to running a private cloud</h1>
        <p style={{ margin: '16px 0 0', maxWidth: '62ch', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)' }}>
          A Book on VMware Cloud Foundation and vSphere operations, written for administrators, with Agent E2 to answer questions from it.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,360px),1fr))', gap: '14px', marginTop: '28px' }}>
          <button type="button" onClick={openPalette} data-home-search className="h-line28" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', padding: '16px 18px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '12px', background: 'var(--panel)', fontSize: '16px', color: 'var(--mute)', textAlign: 'left' }}>
            <span>Search the Book, figures, metrics and misreadings</span>
            <span className="sig-hide-phone" style={{ fontFamily: MONO, fontSize: '11.5px', padding: '3px 7px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '4px', whiteSpace: 'nowrap' }}>{sc('K')}</span>
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 6px 6px 16px', border: '1px solid color-mix(in oklch, var(--accent-fill) 60%, transparent)', borderRadius: '12px', background: 'var(--panel)' }}>
            <input
              ref={heroAskRef}
              value={S.draft}
              onChange={(e) => set({ draft: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit(); }}
              placeholder="Ask Agent E2 about your environment"
              aria-label={`Ask Agent E2 a question. ${HINT}`}
              style={{ flex: '1', minWidth: '0', padding: '10px 0', border: '0', outline: '0', background: 'none', font: 'inherit', fontSize: '16px' }}
            />
            <button type="button" onClick={submit} disabled={busy} className="h-fill" style={{ padding: '11px 20px', border: '0', borderRadius: '8px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600' }}>Ask</button>
          </div>
        </div>
      </section>

      {visit?.kind === 'first' && (
        <section data-home-first style={section} aria-label="Welcome">
          <div style={{ ...box, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 28px' }}>
            <span style={{ fontSize: '16px', lineHeight: '1.5' }}>Isvara is a Book and an expert agent for private cloud operations. Three ways in:</span>
            <span style={{ display: 'flex', gap: '18px', fontWeight: '500' }}>
              <button type="button" onClick={openPalette} className="h-text-accent" style={{ padding: '0', border: '0', background: 'none', font: 'inherit', color: 'var(--accent)' }}>Search</button>
              <Link href="/ask" className="h-text-accent" style={{ color: 'var(--accent)' }}>Ask</Link>
              <Link href="/learn" className="h-text-accent" style={{ color: 'var(--accent)' }}>Read</Link>
            </span>
          </div>
        </section>
      )}
      {visit?.kind === 'return' && (
        <section data-home-return style={section} aria-label="Since your last visit">
          <ContinueReading />
          {visit.recent.length > 0 && (
            <div style={{ ...box, marginTop: '14px' }}>
              <div style={label}>Since your last visit</div>
              <ul style={{ margin: '10px 0 0', padding: '0', listStyle: 'none' }}>
                {visit.recent.map((r) => (
                  <li key={r.week + r.title} style={{ padding: '6px 0', fontSize: '15.5px' }}>
                    <Link href={r.href} className="h-text-accent" style={{ color: 'var(--ink)' }}>{r.title}</Link>
                    {r.correction && <span style={{ marginLeft: '8px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>Correction</span>}
                  </li>
                ))}
              </ul>
              <Link href={`/whats-new#${visit.recent[visit.recent.length - 1].week}`} className="h-text-accent" style={{ display: 'inline-block', marginTop: '8px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>What&apos;s New since {visit.since}</Link>
            </div>
          )}
        </section>
      )}

      <section style={section} aria-label="The Book and the answer">
        <div className="home-main">
          <div data-home-paths style={box}>
            <div style={label}>Read</div>
            <h2 style={h2}>The Book, one guide, three ways in</h2>
            <p style={body}>The Executive Summary and four Parts, in order or from the object, the technology or the operation you work on.</p>
            <div style={{ marginTop: '18px' }}>
              <div style={row}>
                <span style={rowLabel}>In order</span>
                <span>
                  {parts.map((p, i) => (
                    <span key={p.id}>{i > 0 && ' · '}<Link href={`/read/${p.id}`} className="h-text-accent" style={{ color: 'var(--ink3)' }}>{p.name}</Link></span>
                  ))}
                </span>
              </div>
              <div style={row}>
                <span style={rowLabel}>The SP5 framework</span>
                <Link href="/learn#framework" className="h-text-accent" style={{ color: 'var(--ink3)' }}>Its steps, in order</Link>
              </div>
              {starts.map((s) => (
                <div key={s.id} style={row}>
                  <span style={rowLabel}>From {s.id === 'operation' ? 'an operation' : s.id === 'object' ? 'an object' : 'a technology'}</span>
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
            <Link href="/learn" className="h-fill" style={{ display: 'inline-block', marginTop: '20px', padding: '12px 20px', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600' }}>Open the Book</Link>
          </div>
          <div data-home-answer style={box}>
            <div style={label}>The answer</div>
            <p style={{ margin: '12px 0 0', fontSize: 'clamp(18px,1.8vw,22px)', lineHeight: '1.45', letterSpacing: '-.01em' }}>
              Operations still run on complaints, alerts and firefighting. There is an answer: from reactive to proactive, from alert-driven to insight-driven.
            </p>
          </div>
        </div>
      </section>

      <section style={section} aria-label="Applications and the big picture">
        <div className="home-pair">
          <div data-home-applications>
            <div style={label}>Applications</div>
            <h2 style={h2}>{applications.vcenter ? 'Two applications for your private cloud' : 'An application for your private cloud'}</h2>
            <div style={{ marginTop: '16px' }}><ApplicationCards {...applications} /></div>
          </div>
          <div data-home-picture style={box}>
            <div style={label}>The big picture</div>
            <h2 style={h2}>Six parts that share one body of knowledge</h2>
            <p style={body}>Agent E2 holds the knowledge. isvara.io, the VCF vCommunity Adapter and PCM each use it.</p>
            <Link href="/concept" className="h-text-accent" style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>How the parts fit</Link>
          </div>
        </div>
      </section>

      <section style={{ ...section, paddingBottom: 'clamp(64px,8vw,104px)' }} aria-label="Download and how it is built">
        <div className="home-pair">
          <div data-home-download style={box}>
            <div style={label}>Download</div>
            <h2 style={h2}>The Book and its files</h2>
            <p style={body}>The five Word books as PDF files, the calculator workbooks, editable diagrams and sample VCF Operations reports.</p>
            <Link href="/download" className="h-text-accent" style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>Go to downloads</Link>
          </div>
          <div data-home-built style={box}>
            <div style={label}>How it is built</div>
            <h2 style={h2}>The whole product, built with specifications</h2>
            <p style={body}>A tutorial on spec-driven development with an AI agent, one chapter to a page, with the templates it uses.</p>
            <Link href="/how-its-built" className="h-text-accent" style={{ display: 'inline-block', marginTop: '14px', fontSize: '15px', fontWeight: '500', color: 'var(--accent)' }}>Read the tutorial</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
