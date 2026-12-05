'use client';

import Link from '@/user-interface/frame/PageLink';
import { useEffect, useState } from 'react';
import { addressOfEntry, outlineForBook } from '@/site-logic/book-reading/bookOutline';
import { PARTS, readTime, type Part } from '../frame/model';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';
import { GuideMapPanel, bookOfNode } from './GuideMap';

// The Guide page (/guide): the map of how the ideas connect on top, the Book's Executive Summary and four Parts below it, each
// folded to one row until opened. The two halves answer each other: picking a Part on the map opens
// its book and can scroll to it; each chapter opens in the reader. (The map used to be its own page,
// /map, which now redirects here; a Part's own overview stays at /guide/<book>.)
const kicker: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' };
const read = (book: string, page: string) => `/read/${book}/${page}`;
const HASH = '#chapters-';

/** One book as a row: its number, name and size, folded; opened, its chapters and the ways in. The
 *  chapter links are in the page either way (crawlable), only hidden while folded. */
function BookRow({ p, open, lit, toggle }: { p: Part; open: boolean; lit: boolean; toggle: () => void }) {
  const panel = `book-${p.id}`;
  return (
    <div id={`chapters-${p.id}`} style={{ borderBottom: '1px solid rgba(var(--line-rgb),.1)', scrollMarginTop: '96px' }}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-controls={panel}
        className="sig-book-row"
        style={{ display: 'grid', alignItems: 'baseline', gap: '4px 16px', width: '100%', padding: '22px 4px', border: '0', background: 'none', textAlign: 'left', color: 'inherit' }}
      >
        <span style={{ fontFamily: MONO, fontSize: '12px', color: lit || open ? 'var(--accent)' : 'var(--dim)' }}>{p.n}</span>
        <span style={{ minWidth: '0' }}>
          <span style={{ fontSize: 'clamp(19px,1.8vw,23px)', fontWeight: '500', letterSpacing: '-.02em', color: lit ? 'var(--accent)' : 'var(--ink)' }}>{p.name}</span>
          {p.id !== 'exec-summary' && <span style={{ marginLeft: '10px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>{p.title}</span>}
        </span>
        <span className="sig-book-meta" style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>
          {p.chapters} {p.chapters === 1 ? 'chapter' : 'chapters'} · {readTime(p.words)}
        </span>
        <span aria-hidden="true" style={{ justifySelf: 'end', fontSize: '18px', lineHeight: '1', color: open ? 'var(--accent)' : 'var(--mute)', transform: open ? 'rotate(45deg)' : 'none', transition: 'transform .2s,color .2s' }}>+</span>
      </button>
      <div id={panel} hidden={!open} style={{ padding: '0 4px 26px', paddingLeft: 'var(--book-indent)' }}>
        {/* Columns, so the numbered chapters read down, as a contents page does. */}
        <ol style={{ listStyle: 'none', margin: '0', padding: '0', columns: '3 260px', columnGap: '32px' }}>
          {p.pages.filter((pg) => !pg.num).map((pg) => (
            <li key={pg.slug} style={{ breakInside: 'avoid' }}>
              <Link href={read(p.id, pg.slug)} className="h-text-accent" style={{ display: 'flex', gap: '12px', padding: '7px 0', fontSize: '15px', lineHeight: '1.4', color: 'var(--ink3)' }}>
                <span style={{ flex: 'none', minWidth: '36px' }} />
                <span>{pg.title}</span>
              </Link>
            </li>
          ))}
          {outlineForBook(p.id).map((c) => (
            <li key={c.num} data-chapter={c.num} style={{ breakInside: 'avoid' }}>
              <Link href={addressOfEntry(p.id, c)} className="h-text-accent" style={{ display: 'flex', gap: '12px', padding: '7px 0', fontSize: '15px', lineHeight: '1.4', color: 'var(--ink3)' }}>
                <span style={{ flex: 'none', minWidth: '36px', fontFamily: MONO, fontSize: '12px', color: 'var(--dim)' }}>{c.num}</span>
                <span>{c.title}</span>
              </Link>
            </li>
          ))}
        </ol>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 22px', marginTop: '18px', fontSize: '14px' }}>
          <Link href={p.first} className="sig-btn" style={{ padding: '0', border: '0', background: 'none', fontWeight: '600', color: 'var(--accent)' }}>Start reading →</Link>
          <Link href={`/guide/${p.id}`} className="sig-btn h-text-accent" style={{ padding: '0', border: '0', background: 'none', fontWeight: '500', color: 'var(--ink3)' }}>{p.id === 'exec-summary' ? 'Overview' : `${p.title} overview`}</Link>
        </div>
      </div>
    </div>
  );
}

export function GuideHome() {
  const { S } = useSig();
  const picked = bookOfNode(S.node);
  const chapters = PARTS.reduce((a, p) => a + p.chapters, 0);
  const words = PARTS.reduce((a, p) => a + p.words, 0);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  // A Part picked on the map opens its book (so "Its chapters" scrolls to it opened), and a link to
  // /guide#chapters-<book> opens that one.
  useEffect(() => { if (picked) setOpen((o) => (o.has(picked) ? o : new Set(o).add(picked))); }, [picked]);
  useEffect(() => {
    const fromHash = () => {
      const h = window.location.hash;
      if (!h.startsWith(HASH)) return;
      const id = h.slice(HASH.length);
      setOpen((o) => new Set(o).add(id));
      requestAnimationFrame(() => document.getElementById(`chapters-${id}`)?.scrollIntoView({ block: 'start' }));
    };
    fromHash();
    window.addEventListener('hashchange', fromHash);
    return () => window.removeEventListener('hashchange', fromHash);
  }, []);

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={kicker}>The guide</div>
      <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(38px,5vw,64px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1' }}>See how the ideas connect.</h1>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 18px', marginTop: '16px', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)' }}>
        <span>{chapters} chapters · {readTime(words)} of reading</span>
        <a href="#chapters" className="h-text-accent" style={{ color: 'var(--accent)' }}>The chapters ↓</a>
      </div>

      <section id="map" aria-label="The guide, mapped" style={{ marginTop: '28px', scrollMarginTop: '96px' }}>
        <GuideMapPanel />
      </section>

      <section id="chapters" className="sig-books" style={{ marginTop: 'clamp(56px,7vw,88px)', scrollMarginTop: '80px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px 16px' }}>
          <h2 style={{ margin: '0', fontSize: 'clamp(28px,3vw,40px)', fontWeight: '500', letterSpacing: '-.035em' }}>The chapters</h2>
          <button
            type="button"
            onClick={() => setOpen((o) => (o.size === PARTS.length ? new Set() : new Set(PARTS.map((p) => p.id))))}
            className="h-text-accent"
            style={{ padding: '0', border: '0', background: 'none', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}
          >
            {open.size === PARTS.length ? 'Close all' : 'Open all'}
          </button>
        </div>
        <div style={{ marginTop: '20px', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
          {PARTS.map((p) => <BookRow key={p.id} p={p} open={open.has(p.id)} lit={picked === p.id} toggle={() => toggle(p.id)} />)}
        </div>
      </section>
    </main>
  );
}
