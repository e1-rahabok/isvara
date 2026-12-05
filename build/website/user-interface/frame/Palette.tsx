'use client';

// The search palette (⌘K), loaded when it is first opened, so the reading pages ship none of its code (R-PERF-001).
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { jumpIndex } from '@/site-logic/book-reading/jumpIndex';
import { numberOfHref } from '@/site-logic/book-reading/bookOutline';
import type { SearchResult } from '@/site-logic/book-reading/search';
import { REGEX_EXAMPLES } from '@/site-logic/book-reading/searchIndex.mjs';
import { PARTS, PATH, QUESTIONS, TOOL_GROUPS, toolTarget } from './model';
import { useSig } from './store';
import { useModalFocus } from './useModalFocus';
import { MONO } from './ui';

const KIND: Record<string, string> = { section: 'Text', glossary: 'Term', figure: 'Figure', misreading: 'Myth', metric: 'Metric', note: 'Note' };
type Item = { kind: string; label: string; run: () => void };
/** One palette row: a quick match (`Item`), a full-text passage from /api/search, or "ask". */
type Row = Item & { key: string; hit?: SearchResult };
const numOf = (href: string) => numberOfHref(href);

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Mark each occurrence of a query term (terms are lowercased; split keeps the matched pieces).
function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const marked = new Set(terms);
  return (
    <>
      {text.split(new RegExp(`(${terms.map(escapeRe).join('|')})`, 'gi')).map((p, i) =>
        marked.has(p.toLowerCase())
          ? <mark key={i} style={{ padding: '0 1px', borderRadius: '3px', background: 'color-mix(in oklch, var(--accent-fill) 28%, transparent)', color: 'var(--ink)' }}>{p}</mark>
          : <Fragment key={i}>{p}</Fragment>,
      )}
    </>
  );
}

/** Full-text passages for the palette: GET /api/search?q=, debounced 170 ms and aborted on each
 *  keystroke exactly like the old ⌘K modal (components/SearchModal), against the same site-logic/book-reading/search
 *  scan. The hits remember the query they answer, so "searching" is derived, never stale, and the
 *  previous query's passages stay listed until the new ones land (as in the old modal). */
function useFullText(query: string, regex: boolean) {
  const [res, setRes] = useState<{ q: string; hits: SearchResult[] }>({ q: '', hits: [] });
  useEffect(() => {
    if (query.length < 2) return;
    const ctrl = new AbortController();
    const t = window.setTimeout(async () => {
      let hits: SearchResult[] = [];
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(query)}${regex ? '&re=1' : ''}`, { signal: ctrl.signal });
        if (!r.ok) throw new Error(`search failed: ${r.status}`);
        const data = await r.json();
        hits = Array.isArray(data.results) ? data.results : [];
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return; // superseded
        // Any other failure shows "no passages match" rather than a spinner that never ends.
      }
      if (!ctrl.signal.aborted) setRes({ q: `${regex ? 're:' : ''}${query}`, hits });
    }, 170);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query, regex]);
  const live = query.length >= 2;
  const key = `${regex ? 're:' : ''}${query}`;
  return { hits: live ? res.hits : [], searching: live && res.q !== key };
}

export function Palette() {
  const { set, go, follow, ask, paletteRef } = useSig();
  // The query is the palette's own state: kept in the shared store, every key pressed drew the header, the footer and the rest of the shell again.
  const [q, setQ] = useState('');
  const query = q.trim();
  const [regex, setRegex] = useState(false);
  const { hits, searching } = useFullText(query, regex);
  const listRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  useModalFocus(boxRef);
  // The palette's code may arrive after the open: the box takes focus when it is drawn, not 30 ms after the request.
  useEffect(() => { paletteRef.current?.focus(); }, [paletteRef]);
  const terms = useMemo(() => (regex ? [] : [...new Set(query.toLowerCase().split(/\s+/).filter((t) => t.length >= 2))]), [query, regex]);

  // Pages, Parts, tools and the four questions, as in the design; a query also searches every
  // chapter in the real index (the same slim h1-h3 projection the site's Jump-to search uses), and
  // the full text of the guide (useFullText, below these quick matches).
  const items = useMemo<Item[]>(() => {
    const close = (fn: () => void) => () => { set({ palette: false }); fn(); };
    const pages: [keyof typeof PATH, string][] = [['home', 'Home'], ['healthCheck', 'Health check'], ['map', 'Guide map'], ['ask', 'Ask'], ['guide', 'The Guide'], ['tools', 'Tools'], ['2am', '2am Game'], ['mcp', 'MCP server'], ['team', 'Team'], ['download', 'Download']];
    const all: Item[] = [
      ...pages.map(([p, label]) => ({ kind: 'Page', label, run: close(() => go(p, p === 'ask')) })),
      ...PARTS.map((p) => ({ kind: 'Guide', label: p.id === 'exec-summary' ? p.title : `${p.title} · ${p.altitude}`, run: close(() => follow(`book:${p.id}`)) })),
      ...TOOL_GROUPS.flatMap((g) => g.tools).map((t) => ({ kind: 'Tool ' + t[0], label: t[2], run: close(() => follow(toolTarget(t[5]))) })),
      ...QUESTIONS.map((q) => ({ kind: 'Ask', label: q, run: close(() => ask(q)) })),
    ];
    const needle = q.trim().toLowerCase();
    if (!needle) return all.slice(0, 12);
    // Prefix the number of the chapter or section: Part 3 has a "Memory" chapter (3) and a "Memory" section in other chapters.
    const chapters = jumpIndex.map((e) => {
      const num = numberOfHref(e.href);
      return { kind: 'Read', label: `${num ? num + ' ' : ''}${e.title} · ${e.bookTitle}`, run: close(() => follow(e.href)) };
    });
    return [...all, ...chapters].filter((i) => i.label.toLowerCase().includes(needle)).slice(0, 40);
  }, [q, set, go, follow, ask]);

  // The rows, in three runs: the quick matches above (pages, Parts, tools, questions, chapter
  // titles), then the full-text passages, then "ask" with the query. With no quick match the ask
  // row leads instead, so Enter on a fresh query does what it always did (the first quick match, or
  // ask) whether or not the passages have arrived yet: they only ever land below.
  const { quick, text, tail } = useMemo(() => {
    const quick: Row[] = items.map((it, i) => ({ ...it, key: `q${i}` }));
    const text: Row[] = query.length < 2 ? [] : hits.map((h, i) => ({
      kind: KIND[h.kind] ?? 'Text', label: h.title, hit: h, key: `t${i}:${h.href}`,
      run: () => { set({ palette: false }); follow(h.href); },
    }));
    const askRow: Row[] = query ? [{ kind: 'Ask', label: `Ask “${query}”`, key: 'ask', run: () => { set({ palette: false }); ask(query); } }] : [];
    return quick.length ? { quick, text, tail: askRow } : { quick: askRow, text, tail: [] as Row[] };
  }, [items, hits, query, set, follow, ask]);
  const rows = useMemo(() => [...quick, ...text, ...tail], [quick, text, tail]);

  // The highlighted row, by key so passages arriving below it cannot move it. A new query starts
  // again at the top.
  const [sel, setSel] = useState({ q: '', key: '' });
  const found = sel.q === q ? rows.findIndex((r) => r.key === sel.key) : -1;
  const active = rows.length ? Math.max(found, 0) : -1;
  const pick = (i: number) => setSel({ q, key: rows[i]?.key ?? '' });

  // Keep the highlighted row in view as the arrows move it (and back at the top on a new query).
  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, query]);

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return; // IME: Enter commits the composition
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (rows.length) pick((active + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (rows[active]) rows[active].run();
      else { set({ palette: false }); ask(q); }
    }
  };

  const row = (r: Row, i: number) => {
    const on = i === active;
    const num = r.hit && numOf(r.hit.href);
    return (
      <button key={r.key} type="button" data-idx={i} onClick={r.run} onMouseMove={() => { if (!on) pick(i); }} className="h-soft06" style={{ display: 'flex', width: '100%', gap: '14px', alignItems: 'baseline', padding: '11px 12px', border: '0', borderRadius: '8px', background: on ? 'rgba(var(--line-rgb),.06)' : 'transparent', textAlign: 'left', fontSize: '15px' }}>
        <span style={{ width: '56px', flex: 'none', fontFamily: MONO, fontSize: '11px', color: 'var(--mute2)' }}>{r.kind}</span>
        {r.hit ? (
          <span style={{ flex: '1', minWidth: '0' }}>
            {r.hit.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.hit.image} alt="" loading="lazy" width={120} height={64} style={{ float: 'right', marginLeft: '12px', width: '120px', height: '64px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(var(--line-rgb),.14)' }} />
            )}
            <span style={{ display: 'block' }}>
              <Highlight text={r.hit.title} terms={terms} />
              <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' }}>{' · '}{num ? num + ' · ' : ''}{r.hit.bookTitle}</span>
            </span>
            <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginTop: '4px', fontSize: '13px', lineHeight: '1.5', color: 'var(--mute)', overflowWrap: 'anywhere' }}>
              <Highlight text={r.hit.snippet} terms={terms} />
            </span>
          </span>
        ) : (
          <span style={{ flex: '1', minWidth: '0', overflowWrap: 'anywhere' }}>{r.label}</span>
        )}
        <span style={{ flex: 'none', fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>{on ? '↵' : ''}</span>
      </button>
    );
  };

  const textNote = searching ? 'searching…' : text.length ? `${text.length} ${text.length === 1 ? 'passage' : 'passages'}` : 'no passages match';
  return (
    <div onClick={() => set({ palette: false })} style={{ position: 'fixed', inset: '0', zIndex: '60', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 'min(14vh,120px) 16px 16px', background: 'rgba(6,7,9,.66)' }}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()} style={{ width: 'min(640px,100%)', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '14px', background: 'var(--panel2)', boxShadow: '0 40px 100px rgba(var(--shadow-rgb),calc(.6 * var(--shadow-k)))', overflow: 'hidden', animation: 'isv-rise .2s ease both' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 18px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
          <span style={{ fontFamily: MONO, color: 'var(--accent)' }}>›</span>
          <input ref={paletteRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey} placeholder="Search pages, tools and the full text of the guide" aria-label="Search pages, tools and the full text of the guide" spellCheck={false} autoComplete="off" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'none', fontSize: '17px' }} />
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: MONO, fontSize: '11px', color: 'var(--mute)', cursor: 'pointer' }}>
            <input type="checkbox" checked={regex} onChange={(e) => setRegex(e.target.checked)} aria-label="Regular expression" />
            <span>.*</span>
          </label>
          <span style={{ fontFamily: MONO, fontSize: '11px', padding: '2px 6px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '4px', color: 'var(--mute)' }}>Esc</span>
        </div>
        {regex && (
          <div style={{ padding: '8px 18px', borderBottom: '1px solid rgba(var(--line-rgb),.08)', fontFamily: MONO, fontSize: '11.5px', lineHeight: 1.6, color: 'var(--mute)' }}>
            Regular expression, not case sensitive. Try {REGEX_EXAMPLES.map((e, i) => <Fragment key={e}>{i ? ', ' : ''}<code>{e}</code></Fragment>)}
          </div>
        )}
        <div ref={listRef} style={{ maxHeight: 'min(420px,60vh)', overflow: 'auto', padding: '6px' }}>
          {quick.map((r, i) => row(r, i))}
          {query.length >= 2 && (
            <div aria-live="polite" style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '12px 12px 6px', fontFamily: MONO, fontSize: '11px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute2)' }}>
              <span>In the text</span>
              <span style={{ letterSpacing: '0', textTransform: 'none' }}>{textNote}</span>
            </div>
          )}
          {text.map((r, i) => row(r, quick.length + i))}
          {tail.map((r, i) => row(r, quick.length + text.length + i))}
        </div>
      </div>
    </div>
  );
}

// "Powered by", in this design: the site's own stack list (STACK, from the live StackModal) drawn
// as the palette's sibling overlay. Escape, a backdrop click or any navigation closes it.
