'use client';

// The search box (⌘K, Ctrl+K, or / on a page): R-SEARCH-005 to R-SEARCH-012. Loaded when it is first opened, so the reading pages ship none of its code (R-PERF-001).
// The query is answered by /api/search alone: the box sends nothing to the answer service while the reader types (R-SEARCH-009).
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { numberOfHref } from '@/site-logic/book-reading/bookOutline';
import type { SearchAnswer, SearchResult } from '@/site-logic/book-reading/search';
import { REGEX_EXAMPLES } from '@/site-logic/book-reading/searchIndex.mjs';
import { useWording, type Wording } from '@/site-logic/wording/WordingProvider';
import { PARTS, PATH, QUESTIONS, hrefFor } from './model';
import { useSig } from './store';
import { useModalFocus } from './useModalFocus';
import { MONO } from './ui';

const SHOWN = 5;
const GROUP_MAX = 20;
const RECENT_KEY = 'isvara:recent-searches';
const RECENT_MAX = 8;
const GROUPS = ['book', 'tools', 'tutorial', 'apps'] as const;
type GroupId = (typeof GROUPS)[number] | 'recent' | 'goto' | 'none';
const GROUP_OF: Record<SearchResult['kind'], GroupId> = { section: 'book', note: 'book', glossary: 'book', figure: 'book', misreading: 'book', metric: 'book', tool: 'tools', tutorial: 'tutorial', app: 'apps' };

type Row = {
  key: string;
  group: GroupId;
  kind: string;
  label: string;
  hit?: SearchResult;
  href?: string;
  /** What Enter does; `tab` is true for Ctrl+Enter and ⌘+Enter. */
  run: (tab: boolean) => void;
  remove?: () => void;
};

const list = (words: string[]) => words.join(', ');
const examples = list(REGEX_EXAMPLES);
const numOf = (href: string) => numberOfHref(href);
const QUESTION_START = /^(how|why|what|when|which|should|can|does)\b/i;
const asQuestion = (q: string) => QUESTION_START.test(q) || q.endsWith('?');

function readRecent(): string[] {
  try {
    const list = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? '[]');
    return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string').slice(0, RECENT_MAX) : [];
  } catch { return []; }
}
function writeRecent(list: string[]) {
  try { window.localStorage.setItem(RECENT_KEY, JSON.stringify(list)); } catch { /* storage refused: the box keeps working without the list */ }
}

/** The text with each range marked (R-SEARCH-006). */
function Marked({ text, ranges }: { text: string; ranges?: [number, number][] }) {
  if (!ranges?.length) return <>{text}</>;
  const out: React.ReactNode[] = [];
  let at = 0;
  for (const [s, e] of [...ranges].sort((a, b) => a[0] - b[0])) {
    if (s < at || e > text.length || e <= s) continue;
    if (s > at) out.push(<Fragment key={`t${at}`}>{text.slice(at, s)}</Fragment>);
    out.push(<mark key={`m${s}`} className="sb-mark">{text.slice(s, e)}</mark>);
    at = e;
  }
  if (at < text.length) out.push(<Fragment key={`t${at}`}>{text.slice(at)}</Fragment>);
  return <>{out}</>;
}

type Reply = { key: string; answer: SearchAnswer | null };

/** The answer of /api/search for the query, 170 ms after the last key; the previous answer stays until the new one lands (R-SEARCH-011). */
function useAnswer(query: string, regex: boolean) {
  const [reply, setReply] = useState<Reply>({ key: '', answer: null });
  const key = `${regex ? 're:' : ''}${query}`;
  useEffect(() => {
    if (query.length < 2) return;
    const ctrl = new AbortController();
    const t = window.setTimeout(async () => {
      let answer: SearchAnswer | null = null;
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(query)}${regex ? '&re=1' : ''}`, { signal: ctrl.signal });
        if (!r.ok) throw new Error(`search failed: ${r.status}`);
        const data = await r.json();
        if (!Array.isArray(data.results)) throw new Error('search gave no results list');
        answer = data as SearchAnswer;
      } catch (e) {
        if (e instanceof DOMException && e.name === 'AbortError') return;
      }
      if (!ctrl.signal.aborted) setReply({ key, answer });
    }, 170);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [query, regex, key]);
  const live = query.length >= 2;
  return { answer: live ? reply.answer : null, failed: live && reply.key === key && reply.answer === null, searching: live && reply.key !== key };
}

function kindWord(wording: Wording, kind: string): string {
  switch (kind) {
    case 'section': return wording('frame', 'kind-section');
    case 'note': return wording('frame', 'kind-note');
    case 'glossary': return wording('frame', 'kind-glossary');
    case 'figure': return wording('frame', 'kind-figure');
    case 'misreading': return wording('frame', 'kind-misreading');
    case 'metric': return wording('frame', 'kind-metric');
    case 'tool': return wording('frame', 'kind-tool');
    case 'tutorial': return wording('frame', 'kind-tutorial');
    default: return wording('frame', 'kind-app');
  }
}

const headStyle = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', padding: '12px 12px 6px', fontFamily: MONO, fontSize: '11px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute2)' } as const;
const smallButton = { border: '0', background: 'none', padding: '2px 6px', fontFamily: MONO, fontSize: '11px', color: 'var(--mute)', cursor: 'pointer', borderRadius: '4px' } as const;

export function Palette() {
  const { set, go, follow, ask, paletteRef } = useSig();
  const wording = useWording();
  // The query is the box's own state: kept in the shared store, every key pressed drew the header, the footer and the rest of the shell again.
  const [q, setQ] = useState('');
  const query = q.trim();
  const [regex, setRegex] = useState(false);
  const [recent, setRecent] = useState<string[]>(readRecent);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [helpOpen, setHelpOpen] = useState(false);
  const { answer, failed, searching } = useAnswer(query, regex);
  const listRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  useModalFocus(boxRef);
  // The box's code may arrive after the open: the field takes focus when it is drawn, not 30 ms after the request.
  useEffect(() => { paletteRef.current?.focus(); }, [paletteRef]);

  const close = useCallback(() => set({ palette: false }), [set]);
  const remember = useCallback((text: string) => {
    const t = text.trim();
    if (t.length < 2) return;
    const next = [t, ...readRecent().filter((x) => x !== t)].slice(0, RECENT_MAX);
    writeRecent(next);
  }, []);
  const forget = useCallback((text: string | null) => {
    const next = text === null ? [] : readRecent().filter((x) => x !== text);
    writeRecent(next);
    setRecent(next);
  }, []);

  // The rows of the box, in the order they are drawn: Recent, Go to, the groups; Ask row last, or first below Go to for a question.
  const rows = useMemo<Row[]>(() => {
    const out: Row[] = [];
    const shut = (fn: () => void) => () => { close(); fn(); };
    const pages: [keyof typeof PATH, string][] = [
      ['home', wording('frame', 'page-home')], ['healthCheck', wording('frame', 'page-health')], ['map', wording('frame', 'page-map')], ['ask', wording('frame', 'page-ask')],
      ['guide', wording('frame', 'page-guide')], ['tools', wording('frame', 'page-tools')], ['2am', wording('frame', 'page-2am')], ['mcp', wording('frame', 'page-mcp')],
      ['team', wording('frame', 'page-team')], ['download', wording('frame', 'page-download')],
    ];
    const needle = query.toLowerCase();
    if (!needle) {
      recent.forEach((r) => out.push({ key: `recent:${r}`, group: 'recent', kind: wording('frame', 'kind-recent'), label: r, run: () => setQ(r), remove: () => forget(r) }));
    }
    if (!regex) {
      const goto: Row[] = [
        ...pages.map(([p, label]): Row => ({ key: `page:${p}`, group: 'goto', kind: wording('frame', 'kind-page'), label, href: hrefFor(p), run: shut(() => go(p, p === 'ask')) })),
        ...PARTS.map((p): Row => ({ key: `part:${p.id}`, group: 'goto', kind: wording('frame', 'kind-part'), label: p.id === 'exec-summary' ? p.title : `${p.title} · ${p.altitude}`, href: hrefFor(`book:${p.id}`), run: shut(() => follow(`book:${p.id}`)) })),
      ];
      out.push(...(needle ? goto.filter((r) => r.label.toLowerCase().includes(needle)) : goto.slice(0, 12)));
    }
    if (!query) return out;
    const askRow: Row = { key: 'ask', group: 'none', kind: wording('frame', 'kind-ask'), label: wording('frame', 'ask-row', { query }), run: shut(() => ask(query)) };
    if (asQuestion(query)) out.push(askRow);
    if (answer) {
      const by = new Map<GroupId, SearchResult[]>();
      for (const h of answer.results) by.set(GROUP_OF[h.kind], [...(by.get(GROUP_OF[h.kind]) ?? []), h]);
      for (const g of GROUPS) {
        const hits = (by.get(g) ?? []).slice(0, GROUP_MAX);
        if (!hits.length) continue;
        const all = !!open[g];
        hits.forEach((h, i) => {
          if (i >= SHOWN && !all) return;
          out.push({ key: `${g}:${i}:${h.href}`, group: g, kind: kindWord(wording, h.kind), label: h.title, hit: h, href: h.href, run: shut(() => follow(h.href)) });
        });
        if (hits.length > SHOWN && !all) out.push({ key: `${g}:more`, group: g, kind: '', label: wording('frame', 'show-all', { count: hits.length }), run: () => setOpen((o) => ({ ...o, [g]: true })) });
      }
      if (!answer.results.length) {
        const typed = query;
        (answer.suggestions ?? []).forEach((s, i) => {
          const base = { group: 'none' as GroupId, kind: wording('frame', 'kind-suggestion') };
          if (s.kind === 'glossary') {
            const term = String(s.term);
            const to = typeof s.href === 'string' ? s.href : '';
            out.push({ ...base, key: `s${i}`, label: wording('frame', 'suggest-term', { term }), href: to || undefined, run: to ? shut(() => follow(to)) : () => setQ(term) });
          } else if (s.kind === 'did-you-mean') {
            out.push({ ...base, key: `s${i}`, label: wording('frame', 'suggest-did-you-mean', { word: String(s.word) }), run: () => setQ(String(s.query)) });
          } else {
            const removed = s.kind === 'without-filter' ? String(s.filter) : (typed.match(/-"[^"]*"|-[^\s":]+(?=\s|$)/g) ?? []).join(' ');
            const count = Number(s.count);
            out.push({ ...base, key: `s${i}`, label: count === 1 ? wording('frame', 'suggest-without-one', { removed }) : wording('frame', 'suggest-without-many', { removed, count }), run: () => setQ(String(s.query)) });
          }
        });
        if (!answer.suggestions?.length && !answer.reason) {
          QUESTIONS.forEach((text, i) => out.push({ key: `question:${i}`, group: 'none', kind: wording('frame', 'kind-ask'), label: text, run: shut(() => ask(text)) }));
        }
      }
    } else if (failed) {
      /* the error line is drawn above; the Ask row stays below it */
    }
    if (!asQuestion(query)) out.push(askRow);
    return out;
  }, [query, regex, recent, answer, failed, open, wording, close, go, follow, ask, forget]);

  // The highlighted row, by key so results arriving cannot move it. A new query starts again at the top.
  const [sel, setSel] = useState({ q: '', key: '' });
  const found = sel.q === q ? rows.findIndex((r) => (sel.key.startsWith('@') ? r.key.startsWith(sel.key.slice(1)) : r.key === sel.key)) : -1;
  const active = rows.length ? Math.max(found, 0) : -1;
  const pick = (i: number) => setSel({ q, key: rows[i]?.key ?? '' });

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active, query]);

  const choose = (r: Row, tab: boolean) => {
    if (!r.remove && !r.key.endsWith(':more')) remember(query);
    if (tab && r.href) { window.open(r.href, '_blank', 'noopener'); return; }
    r.run(tab);
    if (r.key.endsWith(':more')) {
      const group = r.key.slice(0, -5);
      setSel({ q, key: `@${group}:${SHOWN}:` });
    }
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing || e.keyCode === 229) return; // IME: Enter commits the composition
    const last = rows.length - 1;
    const groupStart = (from: number, step: 1 | -1) => {
      let i = from;
      const g = rows[from]?.group;
      if (step === 1) { while (i <= last && rows[i].group === g) i++; return i > last ? last : i; }
      while (i > 0 && rows[i].group === g) i--;
      while (i > 0 && rows[i - 1].group === rows[i].group) i--;
      return i;
    };
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (rows.length) pick((active + (e.key === 'ArrowDown' ? 1 : -1) + rows.length) % rows.length);
    } else if (e.key === 'Home' && e.ctrlKey === false && e.shiftKey === false && rows.length) {
      e.preventDefault(); pick(0);
    } else if (e.key === 'End' && rows.length) {
      e.preventDefault(); pick(last);
    } else if (e.key === 'PageDown' && rows.length) {
      e.preventDefault(); pick(groupStart(active, 1));
    } else if (e.key === 'PageUp' && rows.length) {
      e.preventDefault();
      let first = active;
      while (first > 0 && rows[first - 1].group === rows[active].group) first--;
      pick(first < active ? first : groupStart(active, -1));
    } else if (e.key === 'Delete' && !q && rows[active]?.remove) {
      e.preventDefault();
      if (e.shiftKey) forget(null); else rows[active].remove?.();
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (rows[active]) choose(rows[active], e.ctrlKey || e.metaKey);
      else { remember(query); close(); ask(q); }
    }
  };

  // The lines above the list: what the box says about the query and about its own state.
  const notes: string[] = [];
  if (query.length >= 2 && answer) {
    if (answer.reason === 'add-a-word') notes.push(wording('frame', 'add-a-word'));
    else if (!answer.results.length) notes.push(wording('frame', 'no-result', { query }));
    if (answer.replaced?.length) {
      const words = list(answer.replaced.flatMap((r) => r.to));
      const typed = list(answer.replaced.map((r) => r.from));
      notes.push(wording('frame', 'showing-results', { words, typed }));
    }
    if (answer.cut) notes.push(wording('frame', 'note-cut'));
    if (answer.dropped > 0) notes.push(wording('frame', 'note-dropped'));
    if (answer.starsLeftOut?.length) {
      const words = list(answer.starsLeftOut);
      notes.push(wording('frame', 'note-stars', { words }));
    }
    for (const f of answer.filterNotes ?? []) {
      const names = list(f.names);
      const { name, value } = f;
      if (f.problem === 'name') notes.push(wording('frame', 'note-filter-name', { name, names }));
      else if (f.names.length) notes.push(wording('frame', 'note-filter-value', { filter: name, value, names }));
      else notes.push(wording('frame', 'note-filter-match', { value }));
    }
  }
  if (failed) notes.unshift(wording('frame', 'error'));
  if (searching) notes.unshift(wording('frame', 'searching'));

  // The sentence a screen reader hears after each search (R-SEARCH-007).
  const spoken = (() => {
    if (!answer || searching) return '';
    const hits = answer.results.length ? GROUPS.map((g) => Math.min(GROUP_MAX, answer.results.filter((h) => GROUP_OF[h.kind] === g).length)).filter((n) => n > 0) : [];
    const count = hits.reduce((a, b) => a + b, 0);
    if (!count) return wording('frame', 'live-none');
    if (count === 1) return wording('frame', 'live-one');
    return hits.length === 1 ? wording('frame', 'live-one-group', { count }) : wording('frame', 'live-many', { count, groups: hits.length });
  })();

  const showHelp = !query || (!!answer && !answer.results.length && !searching);
  const helpRows: [string, string][] = [
    ['cpu -memory', wording('frame', 'help-and')],
    ['"ready time"', wording('frame', 'help-phrase')],
    ['cpu OR ballooning', wording('frame', 'help-or')],
    ['cpu*', wording('frame', 'help-star')],
    ['part:3 memory', wording('frame', 'help-part')],
    ['type:tool', wording('frame', 'help-type')],
  ];

  const groupHeading = (g: GroupId): string => {
    switch (g) {
      case 'recent': return wording('frame', 'group-recent');
      case 'goto': return wording('frame', 'group-goto');
      case 'book': return wording('frame', 'group-book');
      case 'tools': return wording('frame', 'group-tools');
      case 'tutorial': return wording('frame', 'group-tutorial');
      case 'apps': return wording('frame', 'group-apps');
      default: return '';
    }
  };

  const optionRow = (r: Row, i: number) => {
    const on = i === active;
    const num = r.hit && numOf(r.hit.href);
    return (
      <div key={r.key} id={`sb-opt-${i}`} role="option" aria-selected={on} data-idx={i} data-kind={r.group} data-href={r.href} onClick={() => choose(r, false)} onMouseMove={() => { if (!on) pick(i); }} className="h-soft06" style={{ display: 'flex', flex: '1', minWidth: '0', gap: '14px', alignItems: 'baseline', padding: '11px 12px', borderRadius: '8px', background: on ? 'rgba(var(--line-rgb),.06)' : 'transparent', textAlign: 'left', fontSize: '15px', cursor: 'pointer' }}>
        <span style={{ width: '56px', flex: 'none', fontFamily: MONO, fontSize: '11px', color: 'var(--mute2)' }}>{r.kind}</span>
        {r.hit ? (
          <span style={{ flex: '1', minWidth: '0' }}>
            {r.hit.image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={r.hit.image} alt="" loading="lazy" width={120} height={64} style={{ float: 'right', marginLeft: '12px', width: '120px', height: '64px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(var(--line-rgb),.14)' }} />
            )}
            <span style={{ display: 'block', overflowWrap: 'anywhere' }}>
              <Marked text={r.hit.title} ranges={r.hit.marks?.title} />
              <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' }}>{' · '}{num ? num + ' · ' : ''}{r.hit.bookTitle}</span>
            </span>
            <span style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', marginTop: '4px', fontSize: '13px', lineHeight: '1.5', color: 'var(--mute)', overflowWrap: 'anywhere' }}>
              <Marked text={r.hit.snippet} ranges={r.hit.marks?.snippet} />
            </span>
          </span>
        ) : (
          <span style={{ flex: '1', minWidth: '0', overflowWrap: 'anywhere' }}>{r.label}</span>
        )}
        <span aria-hidden="true" style={{ flex: 'none', fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>{on ? '↵' : ''}</span>
      </div>
    );
  };

  // The rows in their groups, each group under its heading; the rows with no heading (suggestions, Ask) stand alone.
  const drawn: React.ReactNode[] = [];
  let i = 0;
  while (i < rows.length) {
    const g = rows[i].group;
    const start = i;
    while (i < rows.length && rows[i].group === g && (g !== 'none' || i === start)) i++;
    const slice = rows.slice(start, i);
    const heading = groupHeading(g);
    const body = slice.map((r, k) => (r.remove ? (
      <div key={r.key} role="presentation" style={{ display: 'flex', alignItems: 'center' }}>
        {optionRow(r, start + k)}
        <button type="button" tabIndex={-1} aria-label={wording('frame', 'recent-remove', { query: r.label })} onClick={() => forget(r.label)} style={{ ...smallButton, flex: 'none' }}>×</button>
      </div>
    ) : optionRow(r, start + k)));
    if (!heading) { drawn.push(<Fragment key={`g${start}`}>{body}</Fragment>); continue; }
    drawn.push(
      <div key={`g${start}`} role="group" aria-labelledby={`sb-head-${g}`}>
        <div role="presentation" style={headStyle}>
          <span id={`sb-head-${g}`}>{heading}</span>
          {g === 'recent' && <button type="button" tabIndex={-1} onClick={() => forget(null)} style={smallButton}>{wording('frame', 'recent-clear')}</button>}
        </div>
        {body}
      </div>,
    );
  }

  return (
    <div onClick={close} style={{ position: 'fixed', inset: '0', zIndex: '60', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 'min(14vh,120px) 16px 16px', background: 'rgba(6,7,9,.66)' }}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-label={wording('frame', 'box-title')} onClick={(e) => e.stopPropagation()} style={{ width: 'min(640px,100%)', maxWidth: '100%', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '14px', background: 'var(--panel2)', boxShadow: '0 40px 100px rgba(var(--shadow-rgb),calc(.6 * var(--shadow-k)))', overflow: 'hidden', animation: 'isv-rise .2s ease both' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 18px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
          <span aria-hidden="true" style={{ fontFamily: MONO, color: 'var(--accent)' }}>›</span>
          <input
            ref={paletteRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
            role="combobox" aria-expanded="true" aria-controls="sb-list" aria-autocomplete="list" aria-activedescendant={active >= 0 ? `sb-opt-${active}` : undefined}
            placeholder={wording('frame', 'box-placeholder')} aria-label={wording('frame', 'box-title')} spellCheck={false} autoComplete="off"
            style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'none', fontSize: '17px' }}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontFamily: MONO, fontSize: '11px', color: 'var(--mute)', cursor: 'pointer' }}>
            <input type="checkbox" checked={regex} onChange={(e) => setRegex(e.target.checked)} aria-label={wording('frame', 'regex-label')} />
            <span aria-hidden="true">.*</span>
          </label>
          <span style={{ fontFamily: MONO, fontSize: '11px', padding: '2px 6px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '4px', color: 'var(--mute)' }}>{wording('frame', 'close-key')}</span>
        </div>
        {regex && (
          <div style={{ padding: '8px 18px', borderBottom: '1px solid rgba(var(--line-rgb),.08)', fontFamily: MONO, fontSize: '11.5px', lineHeight: 1.6, color: 'var(--mute)' }}>
            {wording('frame', 'regex-help', { examples })}
          </div>
        )}
        <div role="status" aria-live="polite" style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap' }}>{spoken}</div>
        {notes.length > 0 && (
          <div data-notes="" style={{ padding: '10px 18px 2px', display: 'grid', gap: '4px', fontFamily: MONO, fontSize: '12px', lineHeight: 1.5, color: 'var(--mute)', overflowWrap: 'anywhere' }}>
            {notes.map((n) => <div key={n}>{n}</div>)}
          </div>
        )}
        <div ref={listRef} tabIndex={0} style={{ maxHeight: 'min(420px,60vh)', overflow: 'auto', padding: '6px' }}>
          <div id="sb-list" role="listbox" aria-label={wording('frame', 'box-title')}>{drawn}</div>
          {showHelp && (
            <div style={{ padding: '6px 6px 8px' }}>
              <button type="button" aria-expanded={helpOpen} aria-controls={helpOpen ? 'sb-help' : undefined} onClick={() => setHelpOpen((v) => !v)} style={{ ...headStyle, width: '100%', border: '0', background: 'none', cursor: 'pointer', textAlign: 'left', justifyContent: 'flex-start' }}>
                <span aria-hidden="true">{helpOpen ? '▾' : '▸'}</span>
                <span>{wording('frame', 'group-help')}</span>
              </button>
              {helpOpen && <div id="sb-help" style={{ display: 'grid', gap: '2px' }}>
                {helpRows.map(([code, what]) => (
                  <button key={code} type="button" data-example={code} onClick={() => { setQ(code); paletteRef.current?.focus(); }} className="h-soft06" style={{ display: 'flex', gap: '14px', alignItems: 'baseline', padding: '8px 12px', border: '0', borderRadius: '8px', background: 'transparent', textAlign: 'left', fontSize: '13px', color: 'var(--mute)', cursor: 'pointer' }}>
                    <code style={{ flex: 'none', width: '150px', fontFamily: MONO, fontSize: '12px', color: 'var(--ink)', overflowWrap: 'anywhere' }}>{code}</code>
                    <span style={{ flex: '1', minWidth: '0' }}>{what}</span>
                  </button>
                ))}
              </div>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
