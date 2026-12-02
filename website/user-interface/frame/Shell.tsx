'use client';

import Link from 'next/link';
import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { useTheme } from '@/user-interface/frame/ThemeProvider';
import { recordVisit } from '@/site-logic/telemetry/visits';
import { track, usageTool } from '@/site-logic/telemetry/usage';
import { jumpIndex } from '@/site-logic/book-reading/jumpIndex';
import { useShortcutLabel } from '@/site-logic/common/useShortcutLabel';
import type { SearchResult } from '@/site-logic/book-reading/search';
import { REGEX_EXAMPLES } from '@/site-logic/book-reading/searchIndex.mjs';
import { PARTS, PATH, QUESTIONS, TOOL_GROUPS, hrefFor, toolTarget, type Page } from './model';
import { PCM_DEMO_HREF, PCM_DEMO_LABEL } from '@/site-logic/common/pcmDemo';
import { STACK } from './stack';
import { SigProvider, useSig } from './store';
import { MONO, SANS } from './ui';

/** The site chrome around every route: header, footer, palette and the Ask iO button. Rendered
 *  once by app/layout.tsx, so its state persists across screens. Everything that navigates is a
 *  real link (next/link), so crawlers can follow the header and footer. */
export function SignalShell({ children }: { children: React.ReactNode }) {
  return (
    <SigProvider>
      <Shell>{children}</Shell>
    </SigProvider>
  );
}

/** A page you move to opens at its top. The router usually does this itself, but it skips the
 *  scroll when it judges the new page's first element already in view, and readers saw Next and
 *  Previous open a chapter at its bottom. So every forward move to a new path ends at the top, unless
 *  the URL names a #section (the router and HashResolver take it there). Back and forward keep the
 *  position the router restores, and "Continue reading" still resumes: it scrolls frames later. */
function useTopOnNewPage() {
  const pathname = usePathname();
  const last = useRef(pathname);
  // When the last Back/Forward happened: only one that just changed the path counts.
  const popped = useRef(0);
  useEffect(() => {
    // A click on an in-page #anchor fires popstate too; only a move to another path counts.
    const onPop = () => { if (window.location.pathname !== last.current) popped.current = Date.now(); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  useLayoutEffect(() => {
    if (last.current === pathname) return;
    last.current = pathname;
    if (Date.now() - popped.current < 1500) return;
    if (window.location.hash) return;
    window.scrollTo(0, 0);
  }, [pathname]);
}

/** Tool usage (site-logic/telemetry/usage.ts): a tracked page counts an open, and the first time a control in its
 *  <main> is used (a button, input, slider, the canvas), one use for that visit. Counts only. */
function useToolUsage() {
  const pathname = usePathname();
  useEffect(() => {
    const tool = usageTool(pathname);
    if (!tool) return;
    track(tool, 'open');
    let used = false;
    const onUse = (e: Event) => {
      const el = e.target instanceof Element ? e.target : null;
      if (used || !el?.closest('main') || !el.closest('button,input,select,textarea,[role=slider],[role=switch],[role=tab],[tabindex]')) return;
      used = true;
      track(tool, 'use');
    };
    document.addEventListener('click', onUse, true);
    document.addEventListener('input', onUse, true);
    return () => {
      document.removeEventListener('click', onUse, true);
      document.removeEventListener('input', onUse, true);
    };
  }, [pathname]);
}

/** A modal overlay's focus: Tab stays inside it, and closing hands focus back to whatever opened it. */
function useModalFocus(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const opener = document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null;
    const onKey = (e: KeyboardEvent) => {
      const box = ref.current;
      if (e.key !== 'Tab' || !box) return;
      const items = [...box.querySelectorAll<HTMLElement>('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')];
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      const inside = box.contains(document.activeElement);
      if (e.shiftKey && (!inside || document.activeElement === first)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (!inside || document.activeElement === last)) { e.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, [ref]);
}

function Shell({ children }: { children: React.ReactNode }) {
  const { S, page } = useSig();
  useTopOnNewPage();
  useToolUsage();
  // Not on the Ask screen (it is the composer), nor over the home hero (it has its own ask box).
  // Not on Ask itself, nor over the assessment's and the result's own buttons or the 2am game's board.
  const showFab = page !== 'ask' && page !== 'assess' && page !== 'result' && page !== '2am' && page !== 'fleet' && !S.palette && (page !== 'home' || S.heroOff);
  return (
    <>
      <Header />
      {children}
      {showFab && <Fab />}
      {/* Fleet Console fills the screen under the header; a footer below it would let the page scroll. */}
      {page !== 'fleet' && <Footer />}
      {S.palette && <Palette />}
      {S.stack && <Stack />}
    </>
  );
}

const Mark = ({ size }: { size: number }) => (
  <svg viewBox="0 0 100 100" width={size} height={size} style={{ display: 'block', flex: 'none', fill: 'none' }} aria-hidden="true">
    <path d="M26.67,73.33 A33,33 0 1 1 73.33,73.33" strokeWidth="7.5" strokeLinecap="round" style={{ stroke: 'var(--accent)' }} />
    <circle cx="73.33" cy="73.33" r="4.4" style={{ fill: 'var(--accent)' }} />
    <circle cx="50" cy="50" r="8.5" style={{ fill: 'var(--accent)' }} />
  </svg>
);

// The nav. Sub-screens light their parent tab: a tool or the dial lights Tools, a chapter or the
// guide map lights Guide, and so on. (The design called the first tab "Guide map" and pointed it at
// the map; it is the way into the book itself, so it opens the guide, and the map is one click on.)
const NAV: [keyof typeof PATH, string][] = [['guide', 'Guide'], ['applications', 'Applications'], ['tools', 'Tools'], ['healthCheck', 'Health check'], ['assess', 'Score'], ['2am', '2am'], ['mcp', 'MCP'], ['team', 'Team']];
const ALIAS: Partial<Record<Page, Page>> = { score: 'tools', tool: 'tools', result: 'assess', read: 'guide', map: 'guide', fleet: 'healthCheck' };

function Header() {
  const { S, page, set, openPalette } = useSig();
  const { theme, setTheme } = useTheme();
  const sc = useShortcutLabel();
  const [visits, setVisits] = useState<number | null>(null);
  useEffect(() => {
    let live = true;
    recordVisit().then((c) => { if (live && Number.isFinite(c)) setVisits(c); });
    return () => { live = false; };
  }, []);

  const dark = theme !== 'light';
  const themeIcon = dark ? '☀' : '☾';
  const themeLabel = dark ? 'Switch to light theme' : 'Switch to dark theme';
  const toggleTheme = () => setTheme(dark ? 'light' : 'dark');
  const toggleMenu = () => set((s) => ({ menu: !s.menu }));
  const item = ([p, label]: [keyof typeof PATH, string]) => {
    const on = page === p || ALIAS[page] === p;
    return { label, href: PATH[p], active: on, inactive: !on };
  };
  const nav = NAV.map(item);
  const visitsPill = (pad: string) => (
    <span title="Total visits to Isvara" className="sig-hide-phone" style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', height: '40px', padding: pad, boxSizing: 'border-box', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '7px', fontFamily: MONO, fontSize: '12px', whiteSpace: 'nowrap', flex: 'none' }}>
      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--accent)', animation: 'isv-pulse 2.4s infinite' }} />
      <b style={{ fontWeight: '600', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>{visits == null ? '·' : visits.toLocaleString('en-GB')}</b>
      <span style={{ color: 'var(--mute)' }}>visits</span>
    </span>
  );
  const themeBtn = (
    <button type="button" onClick={toggleTheme} title={themeLabel} aria-label={themeLabel} className="h-line32" style={{ width: '40px', height: '40px', flex: 'none', display: 'grid', placeItems: 'center', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '7px', background: 'none', fontSize: '16px', lineHeight: '1' }}>
      {themeIcon}
    </button>
  );

  return (
    <header style={{ position: 'sticky', top: '0', zIndex: '30', background: 'rgba(var(--bg-rgb),.84)', backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'clamp(16px,3vw,40px)', maxWidth: '1360px', margin: '0 auto', padding: '14px clamp(18px,4vw,56px)' }}>
        <Link href={PATH.home} className="sig-btn" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0', border: '0', background: 'none' }}>
          <Mark size={28} />
          <span style={{ fontSize: '21px', fontWeight: '600', letterSpacing: '-.02em' }}>Isvara</span>
        </Link>
        <div className="sig-hdr-wide" style={{ display: 'contents' }}>
          <nav style={{ display: 'flex', gap: '4px', flex: '1' }}>
            {nav.map((n) => (
              <Fragment key={n.label}>
                {n.active && (
                  <Link href={n.href} aria-current="page" className="sig-btn" style={{ padding: '8px 12px', border: '0', borderRadius: '6px', background: 'rgba(var(--line-rgb),.08)', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink)', whiteSpace: 'nowrap' }}>
                    {n.label}
                  </Link>
                )}
                {n.inactive && (
                  <Link href={n.href} className="sig-btn h-nav" style={{ padding: '8px 12px', border: '0', borderRadius: '6px', background: 'none', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)', whiteSpace: 'nowrap' }}>
                    {n.label}
                  </Link>
                )}
              </Fragment>
            ))}
          </nav>
          <button type="button" onClick={openPalette} className="h-line28" style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 10px 8px 14px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '7px', background: 'var(--panel)', fontFamily: MONO, fontSize: '12.5px', color: 'var(--mute)', textAlign: 'left' }}>
            <span style={{ flex: '1' }}>Search</span>
            <span style={{ padding: '2px 6px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '4px', fontSize: '11px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{sc('K')}</span>
          </button>
          {themeBtn}
          <Link href={PATH.download} className="sig-btn h-fill" style={{ padding: '9px 16px', border: '0', borderRadius: '7px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap' }}>
            Download
          </Link>
          {visitsPill('0 12px')}
        </div>
        <div className="sig-hdr-narrow" style={{ display: 'contents' }}>
          <span style={{ flex: '1' }} />
          <button type="button" onClick={openPalette} style={{ padding: '10px 14px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '7px', background: 'none', fontFamily: MONO, fontSize: '12px' }}>
            SEARCH
          </button>
          {themeBtn}
          <button type="button" onClick={toggleMenu} aria-expanded={S.menu} style={{ padding: '10px 14px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '7px', background: 'none', fontFamily: MONO, fontSize: '12px' }}>
            {S.menu ? 'CLOSE' : 'MENU'}
          </button>
          {visitsPill('0 10px')}
        </div>
      </div>
      {S.menu && (
        <nav className="sig-hdr-narrow" style={{ display: 'flex', flexDirection: 'column', padding: '8px clamp(18px,4vw,56px) 20px', borderTop: '1px solid rgba(var(--line-rgb),.08)' }}>
          {nav.map((n) => (
            <Link key={n.label} href={n.href} aria-current={n.active ? 'page' : undefined} className="sig-btn" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'none', fontSize: '20px', fontWeight: '500', textAlign: 'left' }}>
              {n.label}
              <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>→</span>
            </Link>
          ))}
          {PCM_DEMO_HREF && (
            <a href={PCM_DEMO_HREF} target="_blank" rel="noopener" className="sig-btn" data-pcm-demo style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'none', fontSize: '20px', fontWeight: '500', textAlign: 'left' }}>
              {PCM_DEMO_LABEL}
              <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>↗</span>
            </a>
          )}
          <Link href={CONCEPT_HREF} className="sig-btn" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'none', fontSize: '20px', fontWeight: '500', textAlign: 'left' }}>
            The whole concept
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>→</span>
          </Link>
          <Link href={TUTORIAL_HREF} className="sig-btn" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'none', fontSize: '20px', fontWeight: '500', textAlign: 'left' }}>
            How it is built
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>→</span>
          </Link>
          <Link href={WHATS_NEW_HREF} className="sig-btn" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'none', fontSize: '20px', fontWeight: '500', textAlign: 'left' }}>
            What&apos;s New
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>→</span>
          </Link>
          <Link href={MANUAL_HREF} className="sig-btn" style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'none', fontSize: '20px', fontWeight: '500', textAlign: 'left' }}>
            Manual
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>→</span>
          </Link>
          <Link href={WRITE_HREF} className="sig-btn" data-write-link style={{ display: 'flex', justifyContent: 'space-between', padding: '16px 0', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'none', fontSize: '20px', fontWeight: '500', textAlign: 'left' }}>
            Write to us
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>→</span>
          </Link>
          <Link href={PATH.download} className="sig-btn" style={{ marginTop: '18px', padding: '14px', border: '0', borderRadius: '8px', background: 'var(--accent-fill)', color: '#0e1014', textAlign: 'center', fontWeight: '600' }}>
            Download
          </Link>
        </nav>
      )}
    </header>
  );
}

function Fab() {
  const { go } = useSig();
  const sc = useShortcutLabel();
  return (
    <button type="button" onClick={() => go('ask', true)} className="h-fab" style={{ position: 'fixed', right: 'clamp(16px,3vw,32px)', bottom: 'clamp(16px,3vw,32px)', zIndex: '40', display: 'flex', alignItems: 'center', gap: '12px', padding: '9px 16px 9px 9px', border: '1px solid color-mix(in oklch, var(--accent-fill) 55%, transparent)', borderRadius: '999px', background: 'var(--panel2)', boxShadow: '0 20px 50px -16px rgba(var(--shadow-rgb),calc(.8 * var(--shadow-k)))', fontSize: '15px', fontWeight: '500', animation: 'isv-rise .4s ease both' }}>
      <span style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'var(--accent-fill)', color: '#0e1014', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: '12px', fontWeight: '600' }}>iO</span>
      Ask iO
      <span className="sig-hide-phone" style={{ fontFamily: MONO, fontSize: '11px', padding: '2px 6px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '4px', color: 'var(--mute)', whiteSpace: 'nowrap' }}>{sc('I')}</span>
    </button>
  );
}

// The tutorial is linked from the menu and the footer, never from the header (R-CONTENT-022, R-SITE-001).
const TUTORIAL_HREF = '/how-its-built';
const CONCEPT_HREF = '/concept';
const WRITE_HREF = '/team#write-to-us';
const WHATS_NEW_HREF = '/whats-new';
const MANUAL_HREF = '/manual';

const FOOT: [keyof typeof PATH | `book:${string}`, string][] = [
  ['guide', 'Guide'], ['applications', 'Applications'], ['tools', 'Tools'], ['healthCheck', 'Health check'], ['2am', '2am'], ['mcp', 'MCP'], ['download', 'Download'], ['team', 'Team'],
];

function Footer() {
  const { set } = useSig();
  const link: React.CSSProperties = { padding: '0', border: '0', background: 'none', font: 'inherit', color: 'var(--ink3)' };
  return (
    <footer style={{ borderTop: '1px solid rgba(var(--line-rgb),.08)' }}>
      <div className="sig-foot" style={{ maxWidth: '1360px', margin: '0 auto', padding: '28px clamp(18px,4vw,56px)', fontFamily: MONO, fontSize: '12px', color: 'var(--mute2)' }}>
        <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: SANS, fontSize: '17px', fontWeight: '600', color: 'var(--ink)' }}>
          <Mark size={20} />
          Isvara
        </span>
        <nav style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px 18px', whiteSpace: 'nowrap' }}>
          {FOOT.map(([to, label]) => (
            <Link key={to} href={hrefFor(to)} className="sig-btn h-text-accent" style={link}>{label}</Link>
          ))}
          {PCM_DEMO_HREF && (
            <a href={PCM_DEMO_HREF} target="_blank" rel="noopener" className="sig-btn h-text-accent" data-pcm-demo style={link}>{PCM_DEMO_LABEL}</a>
          )}
          <Link href={CONCEPT_HREF} className="sig-btn h-text-accent" style={link}>The whole concept</Link>
          <Link href={TUTORIAL_HREF} className="sig-btn h-text-accent" style={link}>How it is built</Link>
          <Link href={WHATS_NEW_HREF} className="sig-btn h-text-accent" style={link}>What&apos;s New</Link>
          <Link href={MANUAL_HREF} className="sig-btn h-text-accent" style={link}>Manual</Link>
          <Link href={WRITE_HREF} className="sig-btn h-text-accent" data-write-link style={link}>Write to us</Link>
          <button type="button" onClick={() => set({ stack: true })} className="h-text-accent" style={link}>Powered by</button>
        </nav>
        <span className="sig-foot-copy">© 2026 Isvara</span>
      </div>
    </footer>
  );
}

const KIND: Record<string, string> = { section: 'Text', glossary: 'Term', figure: 'Figure', misreading: 'Myth', metric: 'Metric', note: 'Note' };
type Item = { kind: string; label: string; run: () => void };
/** One palette row: a quick match (`Item`), a full-text passage from /api/search, or "ask iO". */
type Row = Item & { key: string; hit?: SearchResult };
const PAGE_NUM = new Map<string, string>(PARTS.flatMap((p) => p.pages.map((pg) => [`/read/${p.id}/${pg.slug}`, pg.num])));
const numOf = (href: string) => PAGE_NUM.get(href.split('#')[0]);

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

function Palette() {
  const { S, set, go, follow, ask, paletteRef } = useSig();
  const query = S.q.trim();
  const [regex, setRegex] = useState(false);
  const { hits, searching } = useFullText(query, regex);
  const listRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  useModalFocus(boxRef);
  const terms = useMemo(() => (regex ? [] : [...new Set(query.toLowerCase().split(/\s+/).filter((t) => t.length >= 2))]), [query, regex]);

  // Pages, Parts, tools and the four questions, as in the design; a query also searches every
  // chapter in the real index (the same slim h1-h3 projection the site's Jump-to search uses), and
  // the full text of the guide (useFullText, below these quick matches).
  const items = useMemo<Item[]>(() => {
    const close = (fn: () => void) => () => { set({ palette: false }); fn(); };
    const pages: [keyof typeof PATH, string][] = [['home', 'Home'], ['assess', 'Operations Score assessment'], ['healthCheck', 'Health check'], ['map', 'Guide map'], ['ask', 'Ask iO'], ['guide', 'The Guide'], ['tools', 'Tools'], ['score', 'Operations Score'], ['2am', '2am Game'], ['mcp', 'MCP server'], ['team', 'Team'], ['download', 'Download']];
    const all: Item[] = [
      ...pages.map(([p, label]) => ({ kind: 'Page', label, run: close(() => go(p, p === 'ask')) })),
      ...PARTS.map((p) => ({ kind: 'Guide', label: p.id === 'exec-summary' ? p.title : `${p.title} · ${p.altitude}`, run: close(() => follow(`book:${p.id}`)) })),
      ...TOOL_GROUPS.flatMap((g) => g.tools).map((t) => ({ kind: 'Tool ' + t[0], label: t[2], run: close(() => follow(toolTarget(t[5]))) })),
      ...QUESTIONS.map((q) => ({ kind: 'Ask', label: q, run: close(() => ask(q)) })),
    ];
    const q = S.q.trim().toLowerCase();
    if (!q) return all.slice(0, 12);
    // Prefix the chapter number: Part 3 has two "Memory" chapters (3.3 and 3.17), among others.
    const chapters = jumpIndex.map((e) => {
      const num = PAGE_NUM.get(e.href.split('#')[0]);
      return { kind: 'Read', label: `${num ? num + ' ' : ''}${e.title} · ${e.bookTitle}`, run: close(() => follow(e.href)) };
    });
    return [...all, ...chapters].filter((i) => i.label.toLowerCase().includes(q)).slice(0, 40);
  }, [S.q, set, go, follow, ask]);

  // The rows, in three runs: the quick matches above (pages, Parts, tools, questions, chapter
  // titles), then the full-text passages, then "ask iO" with the query. With no quick match the ask
  // row leads instead, so Enter on a fresh query does what it always did (the first quick match, or
  // ask iO) whether or not the passages have arrived yet: they only ever land below.
  const { quick, text, tail } = useMemo(() => {
    const quick: Row[] = items.map((it, i) => ({ ...it, key: `q${i}` }));
    const text: Row[] = query.length < 2 ? [] : hits.map((h, i) => ({
      kind: KIND[h.kind] ?? 'Text', label: h.title, hit: h, key: `t${i}:${h.href}`,
      run: () => { set({ palette: false }); follow(h.href); },
    }));
    const askRow: Row[] = query ? [{ kind: 'Ask', label: `Ask iO “${query}”`, key: 'ask', run: () => { set({ palette: false }); ask(query); } }] : [];
    return quick.length ? { quick, text, tail: askRow } : { quick: askRow, text, tail: [] as Row[] };
  }, [items, hits, query, set, follow, ask]);
  const rows = useMemo(() => [...quick, ...text, ...tail], [quick, text, tail]);

  // The highlighted row, by key so passages arriving below it cannot move it. A new query starts
  // again at the top.
  const [sel, setSel] = useState({ q: '', key: '' });
  const found = sel.q === S.q ? rows.findIndex((r) => r.key === sel.key) : -1;
  const active = rows.length ? Math.max(found, 0) : -1;
  const pick = (i: number) => setSel({ q: S.q, key: rows[i]?.key ?? '' });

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
      else { set({ palette: false }); ask(S.q); }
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
    <div onClick={() => set({ palette: false })} style={{ position: 'fixed', inset: '0', zIndex: '60', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 'min(14vh,120px) 16px 16px', background: 'rgba(6,7,9,.66)', backdropFilter: 'blur(4px)' }}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-label="Search" onClick={(e) => e.stopPropagation()} style={{ width: 'min(640px,100%)', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '14px', background: 'var(--panel2)', boxShadow: '0 40px 100px rgba(var(--shadow-rgb),calc(.6 * var(--shadow-k)))', overflow: 'hidden', animation: 'isv-rise .2s ease both' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '16px 18px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
          <span style={{ fontFamily: MONO, color: 'var(--accent)' }}>›</span>
          <input ref={paletteRef} value={S.q} onChange={(e) => set({ q: e.target.value })} onKeyDown={onKey} placeholder="Search pages, tools and the full text of the guide" aria-label="Search pages, tools and the full text of the guide" spellCheck={false} autoComplete="off" style={{ flex: '1', minWidth: '0', border: '0', outline: '0', background: 'none', fontSize: '17px' }} />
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
function Stack() {
  const { set } = useSig();
  const closeRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  useModalFocus(boxRef);
  useEffect(() => { closeRef.current?.focus(); }, []);
  const close = () => set({ stack: false });
  return (
    <div onClick={close} style={{ position: 'fixed', inset: '0', zIndex: 60, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', padding: 'min(10vh,96px) 16px 16px', background: 'rgba(6,7,9,.66)', backdropFilter: 'blur(4px)', overflowY: 'auto' }}>
      <div ref={boxRef} role="dialog" aria-modal="true" aria-labelledby="sig-stack-title" onClick={(e) => e.stopPropagation()} style={{ width: 'min(760px,100%)', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '18px', background: 'var(--panel2)', boxShadow: '0 40px 100px rgba(var(--shadow-rgb),calc(.6 * var(--shadow-k)))', overflow: 'hidden', animation: 'isv-rise .2s ease both' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '16px', padding: '26px 26px 22px', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
          <div style={{ flex: '1', minWidth: '0' }}>
            <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>Powered by</div>
            <h2 id="sig-stack-title" style={{ margin: '12px 0 0', fontSize: 'clamp(26px,3vw,34px)', fontWeight: 500, letterSpacing: '-.03em', lineHeight: 1.05 }}>The stack behind Isvara.</h2>
            <p style={{ margin: '10px 0 0', maxWidth: '560px', fontSize: '15.5px', lineHeight: 1.6, color: 'var(--mute)' }}>A thin, modern stack: the platform, the model, live search, and the pipeline that keeps it current.</p>
          </div>
          <button ref={closeRef} type="button" onClick={close} aria-label="Close" className="h-line32" style={{ width: '36px', height: '36px', flex: 'none', display: 'grid', placeItems: 'center', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '8px', background: 'none', fontSize: '15px', lineHeight: 1 }}>✕</button>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '10px', padding: '20px 22px 22px' }}>
          {STACK.map((s) => (
            <a key={s.name} href={s.href} target="_blank" rel="noopener noreferrer" className="h-tint-border60" style={{ display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '12px', background: 'var(--panel)', color: 'var(--ink)' }}>
              <span style={{ width: '44px', height: '44px', flex: 'none', display: 'grid', placeItems: 'center', overflow: 'hidden', border: '1px solid rgba(var(--line-rgb),.1)', borderRadius: '10px', background: 'var(--bg)', color: 'var(--ink)' }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {s.img ? <img src={s.img} alt="" width={44} height={44} style={{ display: 'block', objectFit: 'cover' }} /> : s.mark}
              </span>
              <span style={{ minWidth: '0' }}>
                <span style={{ display: 'block', fontSize: '16px', fontWeight: 600, letterSpacing: '-.01em' }}>{s.name}</span>
                <span style={{ display: 'block', marginTop: '3px', fontSize: '13.5px', lineHeight: 1.45, color: 'var(--mute)' }}>{s.desc}</span>
              </span>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
