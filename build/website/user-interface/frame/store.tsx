'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAgent } from '@/user-interface/ask/AgentProvider';
import type { Metric } from '@/site-logic/calculators/opsScore';
import type { Report } from '@/site-logic/health-check/analyse';
import { CLUSTERS, DIAL_QUESTIONS, PATH, clustersFromReport, pageOf, hrefFor, routesFor, type Cluster, type Page, type Target } from './model';

// One state object for the whole design, mirroring its single DCLogic component. It lives in the
// root layout's shell, which persists across routes, so an assessment, a traced route or a loaded
// estate survives moving between screens. The chat thread is the shared AgentProvider thread.
export type State = {
  metric: Metric;
  values: Partial<Record<Metric, number>>;
  draft: string;
  focusAsk: boolean;
  palette: boolean;
  q: string;
  menu: boolean;
  copied: string | null;
  dq: number;
  dp: boolean;
  dpUntil: number;
  ar: Partial<Record<Metric, number>>;
  ap: Record<string, number>;
  step: 1 | 2;
  rv: number;
  /** The health check: 'reading' while a file is parsed, 'loading' while the count-up plays. */
  estate: 'none' | 'reading' | 'loading' | 'ready';
  prog: number;
  /** The selected cluster's key (ClusterReport.key). */
  selC: string | null;
  /** The health check's report: an RVTools export, the four counters (a VCF Operations per-VM
   *  export), or both. */
  report: Report | null;
  /** The worker's progress line while a file is read. */
  stage: string;
  /** The clusters the guide map can trace (worst contention signal each): the sample until a
   *  report with the four counters is loaded. */
  clusters: Cluster[];
  source: string | null;
  /** The RVTools workbooks the report on screen was read from, and the ones on their way to Fleet
   *  Console (/fleet takes them once). File handles in memory only: nothing is uploaded. */
  estateFiles: File[];
  fleetFiles: File[] | null;
  route: string | null;
  rs: number;
  node: string | null;
  dlTab: string;
  toolStage: number | null;
  /** Thumbs cast on Ask answers, by message id: one vote per answer. Kept here rather than in the
   *  Ask screen because the thread outlives that screen (it is the shared AgentProvider thread), so
   *  leaving /ask and coming back must not offer a second vote on the same answer. */
  votes: Record<string, 'up' | 'down'>;
};

const INITIAL: State = {
  metric: 'disk_latency', values: {}, draft: '', focusAsk: false, palette: false, q: '', menu: false, copied: null,
  dq: 0, dp: false, dpUntil: 0,
  ar: {}, ap: {}, step: 1, rv: 1,
  estate: 'none', prog: 0, selC: null, report: null, stage: '', clusters: CLUSTERS, source: null, estateFiles: [], fleetFiles: null,
  route: null, rs: 99, node: null,
  dlTab: 'books', toolStage: null, votes: {},
};

type Patch = Partial<State> | ((s: State) => Partial<State>);

type Sig = {
  S: State;
  page: Page;
  set: (p: Patch) => void;
  go: (p: keyof typeof PATH, focus?: boolean) => void;
  follow: (t: Target | string) => void;
  ask: (text: string, chapter?: string) => void;
  busy: boolean;
  openPalette: () => void;
  copy: (key: string, text: string) => void;
  setRoute: (k: string | null) => void;
  showRoute: (k: string) => void;
  loadReport: (report: Report, source: string) => void;
  reveal: () => void;
  askRef: React.RefObject<HTMLInputElement | null>;
  heroAskRef: React.RefObject<HTMLInputElement | null>;
  paletteRef: React.RefObject<HTMLInputElement | null>;
};

const Ctx = createContext<Sig | null>(null);
export function useSig() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSig must be used within <SigProvider>');
  return c;
}

export function SigProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const page = pageOf(pathname);
  const agent = useAgent();
  const [S, setS] = useState<State>(INITIAL);
  // A patch that changes nothing keeps the same state object, so it costs no re-render.
  const set = useCallback((p: Patch) => setS((s) => {
    const patch = typeof p === 'function' ? p(s) : p;
    const changed = (Object.keys(patch) as (keyof State)[]).some((k) => !Object.is(patch[k], s[k]));
    return changed ? { ...s, ...patch } : s;
  }), []);

  const askRef = useRef<HTMLInputElement>(null);
  const heroAskRef = useRef<HTMLInputElement>(null);
  const paletteRef = useRef<HTMLInputElement>(null);
  const timers = useRef<{ load?: number; route?: number; copy?: number; raf?: number }>({});

  useEffect(() => {
    const t = timers.current;
    // The first build kept the screen in the hash (/prototype#tools): forward old links.
    // The old site's /#library (its header Guide link and chapter breadcrumbs) is the guide.
    const raw = window.location.hash.slice(1);
    const h = (raw === 'library' ? 'guide' : raw) as keyof typeof PATH;
    if (window.location.pathname === PATH.home && Object.prototype.hasOwnProperty.call(PATH, h)) router.replace(PATH[h]);
    return () => { clearInterval(t.load); clearInterval(t.route); clearTimeout(t.copy); cancelAnimationFrame(t.raf ?? 0); };
  }, [router]);

  // Overlays close on every navigation.
  useEffect(() => { set({ menu: false, palette: false }); }, [pathname, set]);

  const go = useCallback((p: keyof typeof PATH, focus?: boolean) => {
    set({ menu: false, palette: false, ...(focus ? { focusAsk: true } : {}) });
    router.push(PATH[p]);
  }, [router, set]);

  const follow = useCallback((t: Target | string) => {
    set({ menu: false, palette: false });
    router.push(hrefFor(t));
  }, [router, set]);

  const { ask: agentAsk, busy, isOpen, seed, close, setChapter } = agent;

  // Chapter grounding: a chapter page registers itself with setChapter (reader/ReaderSession), and
  // it stays registered on the Ask screen, where ⌘I, the header's Ask and select-to-ask lead.
  // Anywhere else the question is no longer about that chapter, so drop it.
  useEffect(() => {
    if (page !== 'read' && page !== 'ask') setChapter(undefined);
  }, [page, setChapter]);
  const ask = useCallback((text: string, chapter?: string) => {
    const t = (text || '').trim();
    if (!t || busy) return;
    agentAsk(t, chapter);
    set({ draft: '' });
    if (pageOf(window.location.pathname) !== 'ask') router.push(PATH.ask);
  }, [agentAsk, busy, set, router]);

  // Site components hand off to Ask by opening the ⌘I modal with a seeded question. Inside the
  // prototype that modal stays hidden (see AskModal); its seed lands in the Ask screen instead.
  useEffect(() => {
    if (!isOpen) return;
    const s = seed;
    close();
    set({ draft: s, focusAsk: true });
    router.push(PATH.ask);
  }, [isOpen, seed, close, set, router]);

  const openPalette = useCallback(() => {
    set({ palette: true, q: '', menu: false });
    setTimeout(() => paletteRef.current?.focus(), 30);
  }, [set]);

  const copy = useCallback((key: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    clearTimeout(timers.current.copy);
    set({ copied: key });
    timers.current.copy = window.setTimeout(() => set({ copied: null }), 1600);
  }, [set]);

  // Trace a route on the map one node at a time.
  const setRoute = useCallback((k: string | null) => {
    clearInterval(timers.current.route);
    set({ route: k, rs: k ? 0 : 99, node: null });
    if (!k) return;
    let n = 0;
    timers.current.route = window.setInterval(() => {
      n++;
      set({ rs: n });
      if (n >= 10) clearInterval(timers.current.route);
    }, 280);
  }, [set]);
  const showRoute = useCallback((k: string) => {
    if (!routesFor(S.clusters)[k]) return;
    setRoute(k);
    router.push(PATH.map);
  }, [S.clusters, setRoute, router]);

  // The count-up between reading a file and showing the result (the design's loading screen).
  const countUp = useCallback(() => {
    clearInterval(timers.current.load);
    timers.current.load = window.setInterval(() => setS((s) => {
      const p = Math.min(100, s.prog + 3);
      if (p >= 100) { clearInterval(timers.current.load); return { ...s, prog: 100, estate: 'ready' }; }
      return { ...s, prog: p };
    }), 45);
  }, []);
  // A report with the four counters also gives the guide map its clusters to trace.
  const loadReport = useCallback((report: Report, source: string) => {
    const traced = clustersFromReport(report);
    set((s) => ({ estate: 'loading', prog: 0, selC: null, report, source, stage: '', clusters: traced.length ? traced : s.clusters }));
    countUp();
  }, [set, countUp]);

  // The result card counts its numbers up over 1.5 s.
  const reveal = useCallback(() => {
    cancelAnimationFrame(timers.current.raf ?? 0);
    const t0 = performance.now();
    set({ rv: 0 });
    const step = (t: number) => {
      const p = Math.min(1, (t - t0) / 1500);
      set({ rv: p });
      if (p < 1) timers.current.raf = requestAnimationFrame(step);
    };
    timers.current.raf = requestAnimationFrame(step);
  }, [set]);

  // The hero dial walks through its questions until a hover (or a hovered chip) holds it.
  useEffect(() => {
    if (page !== 'home') return;
    const id = window.setInterval(() => setS((s) => (s.dp || Date.now() < s.dpUntil ? s : { ...s, dq: (s.dq + 1) % DIAL_QUESTIONS.length })), 4200);
    return () => clearInterval(id);
  }, [page]);

  // ⌘K / Ctrl K opens the palette, ⌘I / Ctrl I asks Ask, Escape closes overlays. Extra modifiers
  // bail (Ctrl+Shift+I is devtools), matching the site header these replace on this route.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const k = (e.key || '').toLowerCase();
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey) {
        if (k === 'k') { e.preventDefault(); openPalette(); }
        else if (k === 'i') { e.preventDefault(); go('ask', true); }
      } else if (k === 'escape') set({ palette: false, menu: false });
      else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.isComposing) {
        // `/` opens the search box from the page body, and never from inside a field (R-SEARCH-007).
        const el = document.activeElement as HTMLElement | null;
        const typing = !!el && (['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || el.isContentEditable);
        if (!typing) { e.preventDefault(); openPalette(); }
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openPalette, go, set]);

  const value = useMemo<Sig>(() => ({
    S, page, set, go, follow, ask, busy, openPalette, copy, setRoute, showRoute, loadReport, reveal, askRef, heroAskRef, paletteRef,
  }), [S, page, set, go, follow, ask, busy, openPalette, copy, setRoute, showRoute, loadReport, reveal]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
