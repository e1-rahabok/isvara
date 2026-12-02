'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { CARDS, PremiseCard } from './cards';
import { DETAILS } from './details';
import { CITES } from './cites';
import { D, INK, S, SEV } from './shared';
import {
  ACTS, ACT_LEVEL, DETAIL_GAP, DETAIL_W, EDGES, GEOM, LEVEL_NAMES,
  ORB_STAGES, REGION_LABELS, STAGE_BY_ACT, STORY, WORLD, type NodeId,
} from './story';

// The Advanced Troubleshooting talk canvas: a 10200x6600 world of fifteen cards wired into a tree,
// with a camera that frames one beat at a time and an orb that rides the wires between them.
//
// Ported from the Claude Design prototype ("Isvara Talk Canvas.dc.html"). Two deliberate departures
// from the prototype, both forced by living inside a page rather than owning the browser tab:
//
//  1. ENGAGEMENT. The prototype binds keydown on `document` and preventDefaults every wheel event.
//     Dropped into the site that would swallow page scrolling and fight the header's Cmd-K / Cmd-I
//     shortcuts. Here the canvas is inert until you click it ("engaged"); only then does it take
//     keys and the wheel, and Escape or a click outside hands them back. Modified-key chords are
//     never intercepted, engaged or not.
//  2. CONTAINMENT. Everything is positioned against the wrapper, not the viewport, so the canvas
//     sits in the page like a figure. Present mode fullscreens that same wrapper.

// Beat position is remembered for the TAB, not the browser. The prototype used localStorage so a
// presenter could reopen their deck where they left off; on a public page that stranded every
// returning reader on beat 25 (the finale, mid-Q&A) instead of the title card. sessionStorage keeps
// the reload-during-a-talk affordance without making a fresh visit start at the end.
const STORE = 'isvara:at-beat';

function readStore(): number | null {
  try {
    const v = parseInt(sessionStorage.getItem(STORE) ?? '', 10);
    return Number.isInteger(v) ? v : null;
  } catch { return null; }
}
function writeStore(v: number): void {
  try { sessionStorage.setItem(STORE, String(v)); } catch { /* private mode */ }
}

// Beats are linkable: /tools/advanced-troubleshooting#b12 opens on beat 12. Written with
// replaceState rather than by assigning location.hash, which would push a history entry per beat and
// bury the back button under 43 of them (and would scroll the page looking for a matching id).
function readHash(): number | null {
  if (typeof location === 'undefined') return null;
  const m = location.hash.match(/^#b(\d+)$/);
  if (!m) return null;
  const n = parseInt(m[1], 10) - 1;
  return Number.isInteger(n) ? n : null;
}
function writeHash(i: number): void {
  try { history.replaceState(null, '', `#b${i + 1}`); } catch { /* denied */ }
}
const HAIRLINE = 'rgba(var(--at-line, 255,255,255),.14)';

/**
 * Pace of a beat change. The prototype flew the camera in 780ms, which is brisk when it is also
 * changing zoom by an order of magnitude: the eye loses the thread of where it travelled to. These
 * are deliberately one set of numbers rather than three scattered literals, because the camera, the
 * orb riding the wires and the panel content settling all have to land together to read as one move.
 */
/**
 * A beat change is one arc in two phases: OUT pulls the camera back far enough to hold both where
 * you were and where you are going, IN settles on the target. Interpolating straight from one framing
 * to another reads as a teleport when the zoom changes by an order of magnitude; pulling back first
 * keeps the map's geography intact, so a step sideways looks like a step rather than a cut.
 *
 * Phase durations overlap slightly (IN starts a little before OUT nominally ends) so the arc reads as
 * one continuous move rather than two chained animations with a stall in the middle.
 */
const CAM_OUT_MS = 1250;
const CAM_IN_MS = 1600;
const CAM_HOLD_MS = 1100; // when IN begins, measured from the start of OUT
const EASE_OUT = 'cubic-bezier(.32,.72,.4,1)';
const EASE_IN = 'cubic-bezier(.22,.61,.36,1)';
/** Total wall-clock of a beat change, for pacing the orb and the panel content against it. */
const CAM_MS = CAM_HOLD_MS + CAM_IN_MS;
const CAM_TRANSITION = `transform ${CAM_IN_MS}ms ${EASE_IN}`;

/**
 * Height of the tether that hangs each detail panel off its card.
 *
 * A detail beat frames the panel alone and fades the card out, because framing card-plus-panel
 * stacked drove the scale down until 27px world copy rendered at ~18 screen px. The cost was that
 * the panel then read as floating: nothing on screen said which card it belonged to. The tether is a
 * stem and a title chip drawn ABOVE the panel, costing ~90px of world height instead of the ~500px a
 * whole card would.
 *
 * That height is usually free: a detail beat's scale is bound by the panel's 1180px WIDTH against the
 * page's 1080px container, not by its height, so growing the box vertically changes nothing until the
 * frame gets very short. Widening the canvas container is the lever that would make detail copy
 * bigger; the tether is not what constrains it.
 */
const TETHER = 88;

type NodeRec = {
  el: HTMLDivElement;
  card: HTMLDivElement | null;
  detail: HTMLDivElement | null;
  x: number; y: number; w: number; h: number;
};
type Cam = { x: number; y: number; s: number };
type Seg = { el: SVGPathElement; rev: boolean; len?: number };
type Box = { x: number; y: number; w: number; h: number };

const NODE_IDS = Object.keys(GEOM) as NodeId[];

/** Card titles, for the tether chip. The premise card is bespoke and carries its own. */
const TITLES: Record<NodeId, string> = NODE_IDS.reduce((acc, id) => {
  acc[id] = id === 'premise' ? 'Advanced Troubleshooting' : CARDS[id].title;
  return acc;
}, {} as Record<NodeId, string>);

export default function TalkCanvas() {
  const [beat, setBeat] = useState(0);
  const [engaged, setEngaged] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showLegend, setShowLegend] = useState(true);
  const [level, setLevel] = useState(0);
  const [ready, setReady] = useState(false);
  const [layoutTick, setLayoutTick] = useState(0);
  // Narrow frames drop the presenter-only chrome (maturity dots, clock, act labels): at 390px the
  // full HUD wrapped and pushed the act/title box out of the frame entirely.
  const [compact, setCompact] = useState(false);
  // Presenting fullscreen. Tracked so the transport can offer a way back out: browser fullscreen
  // hides its own chrome, so without this the only exit was a keystroke nobody is told about.
  const [presenting, setPresenting] = useState(false);
  // The rail shows 43 ticks and no names, so there was no way to see the shape of the walk or skip
  // to a part of it. The contents panel lists every beat under its act.
  const [contents, setContents] = useState(false);

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<HTMLDivElement | null>(null);
  const wiresRef = useRef<SVGSVGElement | null>(null);
  const orbRef = useRef<HTMLDivElement | null>(null);
  const orbInnerRef = useRef<HTMLDivElement | null>(null);
  const orbCoreRef = useRef<HTMLDivElement | null>(null);
  const orbRingRef = useRef<HTMLDivElement | null>(null);
  const orbTagRef = useRef<HTMLDivElement | null>(null);
  const noteWrapRef = useRef<HTMLDivElement | null>(null);
  const hudTopRef = useRef<HTMLDivElement | null>(null);
  const finaleRef = useRef<HTMLDivElement | null>(null);

  const nodes = useRef<Partial<Record<NodeId, NodeRec>>>({});
  const cam = useRef<Cam>({ x: 64, y: 18, s: 0.132 });
  const drag = useRef<{ sx: number; sy: number; cx: number; cy: number; moved: boolean } | null>(null);
  const wireMap = useRef<Record<string, SVGPathElement>>({});
  const loopWire = useRef<SVGPathElement | null>(null);
  const parentOf = useRef<Partial<Record<NodeId, NodeId>>>({});
  const orbNode = useRef<NodeId>('premise');
  const activeSegs = useRef<Seg[] | null>(null);
  const rafOrb = useRef(0);
  const rafSpark = useRef(0);
  const rafFin = useRef(0);
  const finT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flyT = useRef<ReturnType<typeof setTimeout> | null>(null);
  const finDot = useRef<SVGCircleElement | null>(null);
  const t0 = useRef(Date.now());
  const armed = useRef(true);
  const reduceMotion = useRef(false);

  const animOn = useCallback(() => !reduceMotion.current, []);

  /* ---------------------------------------------------------------- camera */

  const apply = useCallback((instant: boolean, transition?: string) => {
    const world = worldRef.current;
    if (!world) return;
    // Reduced motion gets the cut, not a slower glide: the prototype animated the camera regardless.
    const still = instant || reduceMotion.current;
    const t = transition ?? CAM_TRANSITION;
    world.style.transition = still ? 'none' : t;
    world.style.transform = `translate(${cam.current.x}px,${cam.current.y}px) scale(${cam.current.s})`;
    const inner = orbInnerRef.current;
    if (inner) {
      // Counter-scale the orb so its chrome stays a constant size on screen as the camera zooms.
      const k = Math.max(1, Math.min(9, 1 / cam.current.s));
      inner.style.transition = still ? 'none' : t;
      inner.style.transform = `scale(${k})`;
    }
  }, []);

  /**
   * Frame a world box inside a safe area that clears the HUD bands, so a long presenter note grows
   * the bottom pad rather than covering the card.
   */
  const fit = useCallback((box: Box, instant: boolean, maxScale?: number, transition?: string) => {
    const stage = stageRef.current;
    if (!stage) return;
    const vw = stage.clientWidth, vh = stage.clientHeight;
    const padX = Math.max(28, Math.min(72, vw * 0.035));
    const top = hudTopRef.current;
    // Pads clear the measured chrome rather than fixed constants, so a long presenter note grows the
    // bottom pad instead of intruding. They are tighter than the prototype's because the canvas is a
    // framed figure, not a 1080p stage: there the bands cost 31% of the height, here they would cost
    // 45% and the whole-map beat shrank to half the frame.
    const padT = Math.max(96, top ? top.offsetHeight + 28 : 0);
    const note = noteWrapRef.current;
    const notePad = note && note.offsetHeight > 0 ? note.offsetHeight + 70 : 0;
    const padB = Math.max(vh > 620 ? 120 : 96, notePad);
    const aw = Math.max(220, vw - padX * 2), ah = Math.max(140, vh - padT - padB);
    const s = Math.max(0.05, Math.min(aw / (box.w || 1), ah / (box.h || 1), maxScale ?? 1.05));
    cam.current = {
      s,
      x: padX + aw / 2 - (box.x + box.w / 2) * s,
      y: padT + ah / 2 - (box.y + box.h / 2) * s,
    };
    apply(instant, transition);
  }, [apply]);

  const boxOf = useCallback((ids: NodeId[], pad = 200): Box => {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    ids.forEach((id) => {
      const n = nodes.current[id];
      if (!n) return;
      x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y);
      x1 = Math.max(x1, n.x + n.w); y1 = Math.max(y1, n.y + n.h);
    });
    if (!Number.isFinite(x0)) return { x: 0, y: 0, w: WORLD.w, h: WORLD.h };
    return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
  }, []);

  /**
   * A detail beat frames the PANEL alone, not card-plus-panel stacked: the taller box drove the
   * scale down far enough to render 27px world copy at ~18 screen px.
   */
  const boxOfDetail = useCallback((id: NodeId, pad = 90): Box => {
    const n = nodes.current[id];
    if (!n || !n.detail) return boxOf([id], 150);
    const y = n.y + n.h + DETAIL_GAP;
    // Asymmetric: the top pad also has to hold the tether, which is absolutely positioned above the
    // panel and so contributes nothing to offsetHeight.
    const top = pad + TETHER;
    return { x: n.x - pad, y: y - top, w: n.detail.offsetWidth + pad * 2, h: n.detail.offsetHeight + top + pad };
  }, [boxOf]);

  /** The world rectangle the camera can currently see, used as the "where you were" half of an arc. */
  const viewBox = useCallback((): Box => {
    const stage = stageRef.current;
    const { x, y, s } = cam.current;
    if (!stage || !s) return { x: 0, y: 0, w: WORLD.w, h: WORLD.h };
    return { x: -x / s, y: -y / s, w: stage.clientWidth / s, h: stage.clientHeight / s };
  }, []);

  /**
   * Move to a beat as one arc: pull back through a framing that holds both the old and new view,
   * then settle. `via: 'map'` swings out through the whole world instead, which is what makes a
   * region change feel like a region change.
   */
  const flyTo = useCallback((box: Box, maxScale: number | undefined, via: 'map' | undefined, instant: boolean) => {
    if (flyT.current) { clearTimeout(flyT.current); flyT.current = null; }
    if (instant || reduceMotion.current) { fit(box, true, maxScale); return; }

    const from = viewBox();
    const out: Box = via === 'map'
      ? { x: -120, y: -80, w: WORLD.w + 240, h: WORLD.h + 160 }
      : (() => {
          const x0 = Math.min(from.x, box.x), y0 = Math.min(from.y, box.y);
          const x1 = Math.max(from.x + from.w, box.x + box.w), y1 = Math.max(from.y + from.h, box.y + box.h);
          const pad = Math.max(140, (x1 - x0) * 0.06);
          return { x: x0 - pad, y: y0 - pad, w: x1 - x0 + pad * 2, h: y1 - y0 + pad * 2 };
        })();

    fit(out, false, via === 'map' ? 1 : 0.9, `transform ${CAM_OUT_MS}ms ${EASE_OUT}`);
    flyT.current = setTimeout(() => {
      flyT.current = null;
      fit(box, false, maxScale, `transform ${CAM_IN_MS}ms ${EASE_IN}`);
    }, CAM_HOLD_MS);
  }, [fit, viewBox]);

  const fitAll = useCallback((instant = false) => {
    fit({ x: -120, y: -80, w: WORLD.w + 240, h: WORLD.h + 160 }, instant, 1);
  }, [fit]);

  /* ----------------------------------------------------------------- wires */

  const energize = useCallback((el: SVGPathElement, flowing: boolean) => {
    el.setAttribute('stroke', 'rgba(var(--at-accent-rgb, 53,227,161),.55)');
    el.setAttribute('stroke-width', '4');
    if (flowing) {
      el.setAttribute('stroke-dasharray', '26 20');
      el.style.animation = 'atDashFlow .7s linear infinite';
    } else {
      el.style.animation = '';
      el.removeAttribute('stroke-dasharray');
    }
  }, []);

  const chain = useCallback((id: NodeId): NodeId[] => {
    const c: NodeId[] = [id];
    let p = parentOf.current[c[0]];
    while (p) { c.unshift(p); p = parentOf.current[c[0]]; }
    return c;
  }, []);

  /** Route between any two cards: climb to the common ancestor, then descend. */
  const route = useCallback((a: NodeId, b: NodeId): Seg[] => {
    if (a === b) return [];
    const A = chain(a), B = chain(b);
    let k = 0;
    while (k < A.length && k < B.length && A[k] === B[k]) k++;
    const steps: { key: string; rev: boolean }[] = [];
    for (let i = A.length - 1; i >= k; i--) steps.push({ key: `${parentOf.current[A[i]]}|${A[i]}`, rev: true });
    for (let i = k; i < B.length; i++) steps.push({ key: `${parentOf.current[B[i]]}|${B[i]}`, rev: false });
    return steps
      .map((s) => ({ el: wireMap.current[s.key], rev: s.rev }))
      .filter((s): s is Seg => Boolean(s.el));
  }, [chain]);

  const setOrbPos = useCallback((x: number, y: number) => {
    if (orbRef.current) orbRef.current.style.transform = `translate(${x}px,${y}px)`;
  }, []);

  const travel = useCallback((segs: Seg[], end: { x: number; y: number }, instant: boolean, keepFlowing = false) => {
    cancelAnimationFrame(rafOrb.current);
    // Settle any segments a cancelled mid-flight travel left flowing.
    if (activeSegs.current) { activeSegs.current.forEach((s) => energize(s.el, false)); activeSegs.current = null; }
    if (!segs.length) { setOrbPos(end.x, end.y); return; }
    const settle = () => segs.forEach((g) => energize(g.el, keepFlowing));
    if (instant || !animOn()) { settle(); setOrbPos(end.x, end.y); return; }
    segs.forEach((s) => { s.len = s.el.getTotalLength(); energize(s.el, true); });
    activeSegs.current = segs;
    const total = segs.reduce((t, s) => t + (s.len ?? 0), 0);
    // Paced off the camera so the orb arrives with it rather than well before.
    const dur = Math.min(CAM_MS * 1.7, Math.max(CAM_MS * 0.8, total / 3));
    const start = performance.now();
    const step = (now: number) => {
      let u = Math.min(1, (now - start) / dur);
      u = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      let d = u * total, i = 0;
      while (i < segs.length - 1 && d > (segs[i].len ?? 0)) { d -= segs[i].len ?? 0; i++; }
      const s = segs[i];
      const pt = s.el.getPointAtLength(s.rev ? (s.len ?? 0) - d : d);
      setOrbPos(pt.x, pt.y);
      if (u < 1) rafOrb.current = requestAnimationFrame(step);
      else { activeSegs.current = null; settle(); setOrbPos(end.x, end.y); }
    };
    rafOrb.current = requestAnimationFrame(step);
  }, [animOn, energize, setOrbPos]);

  /* -------------------------------------------------------------- finale */

  const hideFinale = useCallback(() => {
    if (finT.current) clearTimeout(finT.current);
    cancelAnimationFrame(rafFin.current);
    if (finDot.current) { finDot.current.remove(); finDot.current = null; }
    const card = finaleRef.current;
    if (card) { card.style.opacity = '0'; card.style.transform = 'translate(-50%,-50%) scale(.96)'; }
  }, []);

  /**
   * Once the camera settles, a pulse retraces the incident's whole journey wire by wire (the talk
   * replayed in three seconds), then the thesis card fades in.
   */
  const playFinale = useCallback((instant: boolean) => {
    const card = finaleRef.current;
    if (finT.current) clearTimeout(finT.current);
    cancelAnimationFrame(rafFin.current);
    if (finDot.current) { finDot.current.remove(); finDot.current = null; }
    const show = () => { if (card) { card.style.opacity = '1'; card.style.transform = 'translate(-50%,-50%) scale(1)'; } };
    if (instant || !animOn()) { show(); return; }
    if (card) { card.style.opacity = '0'; card.style.transform = 'translate(-50%,-50%) scale(.96)'; }
    finT.current = setTimeout(() => {
      const segs = EDGES.map(([a, b]) => wireMap.current[`${a}|${b}`]).filter(Boolean);
      const wires = wiresRef.current;
      if (!segs.length || !wires) { show(); return; }
      const lens = segs.map((p) => p.getTotalLength());
      const k = Math.max(1, Math.min(9, 1 / cam.current.s));
      const dot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      dot.setAttribute('fill', INK.accent);
      dot.setAttribute('r', String(Math.round(9 * k)));
      dot.style.filter = `drop-shadow(0 0 ${Math.round(14 * k)}px rgba(var(--at-accent-rgb, 53,227,161),.95))`;
      wires.appendChild(dot);
      finDot.current = dot;
      const per = 175, start = performance.now();
      const step = (now: number) => {
        const u = Math.max(0, (now - start) / per), i = Math.floor(u);
        if (i >= segs.length) {
          dot.remove(); finDot.current = null;
          segs.forEach((p) => { p.setAttribute('stroke', 'rgba(var(--at-accent-rgb, 53,227,161),.62)'); p.setAttribute('stroke-width', '6'); });
          show();
          return;
        }
        const pt = segs[i].getPointAtLength((u - i) * lens[i]);
        dot.setAttribute('cx', String(pt.x)); dot.setAttribute('cy', String(pt.y));
        segs[i].setAttribute('stroke', 'rgba(var(--at-accent-rgb, 53,227,161),.95)'); segs[i].setAttribute('stroke-width', '9');
        if (i > 0) { segs[i - 1].setAttribute('stroke', 'rgba(var(--at-accent-rgb, 53,227,161),.62)'); segs[i - 1].setAttribute('stroke-width', '6'); }
        rafFin.current = requestAnimationFrame(step);
      };
      rafFin.current = requestAnimationFrame(step);
    }, 1900);
  }, [animOn]);

  /* ------------------------------------------------------- mount: measure */

  useEffect(() => {
    reduceMotion.current = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const world = worldRef.current, wires = wiresRef.current;
    if (!world || !wires) return;

    const rec: Partial<Record<NodeId, NodeRec>> = {};
    NODE_IDS.forEach((id) => {
      const el = world.querySelector<HTMLDivElement>(`[data-node="${id}"]`);
      if (!el) return;
      const card = el.querySelector<HTMLDivElement>('[data-card]');
      rec[id] = {
        el,
        card,
        detail: el.querySelector<HTMLDivElement>('[data-detail]'),
        x: GEOM[id].x, y: GEOM[id].y, w: GEOM[id].w,
        h: card ? card.offsetHeight : 400,
      };
    });
    nodes.current = rec;

    const pmap: Partial<Record<NodeId, NodeId>> = {};
    EDGES.forEach(([a, b]) => { pmap[b] = a; });
    parentOf.current = pmap;

    // Draw the wires between measured card edges.
    const ns = 'http://www.w3.org/2000/svg';
    const map: Record<string, SVGPathElement> = {};
    const add = (d: string, mint: boolean, dash: boolean) => {
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', d);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', mint ? 'rgba(var(--at-accent-rgb, 53,227,161),.42)' : HAIRLINE);
      p.setAttribute('stroke-width', mint ? '5' : '3');
      if (dash) p.setAttribute('stroke-dasharray', '20 18');
      wires.appendChild(p);
      return p;
    };
    EDGES.forEach(([a, b]) => {
      const A = rec[a], B = rec[b];
      if (!A || !B) return;
      const ax = A.x + A.w, ay = A.y + A.h / 2;
      const bx = B.x, by = B.y + B.h / 2;
      const mid = ax + (bx - ax) * 0.5;
      map[`${a}|${b}`] = add(`M ${ax} ${ay} C ${mid} ${ay} ${mid} ${by} ${bx} ${by}`, false, false);
    });
    wireMap.current = map;
    const AL = rec.alerts, PR = rec.premise;
    if (AL && PR) {
      loopWire.current = add(
        `M ${AL.x} ${AL.y + AL.h / 2} C ${AL.x - 900} ${AL.y + 600} ${PR.x + 200} ${PR.y + 1700} ${PR.x + 420} ${PR.y + PR.h}`,
        true, true,
      );
    }

    // Ambient telemetry: faint sparks along random wires so the map reads as a live system.
    const paths = Object.values(map);
    const sparks = Array.from({ length: 3 }, (_, i) => {
      const c = document.createElementNS(ns, 'circle');
      c.setAttribute('fill', 'rgba(var(--at-accent2-rgb, 92,234,208),.38)');
      c.setAttribute('r', '0');
      wires.appendChild(c);
      return { el: c, path: null as SVGPathElement | null, t: 1, t0: 0, len: 0, dur: 7000 + i * 2600 };
    });
    const sparkLoop = (now: number) => {
      rafSpark.current = requestAnimationFrame(sparkLoop);
      if (!animOn() || !paths.length) { sparks.forEach((s) => s.el.setAttribute('r', '0')); return; }
      const r = 6 * Math.max(1, Math.min(5, 0.8 / cam.current.s));
      sparks.forEach((s) => {
        if (!s.path || s.t >= 1) {
          s.path = paths[Math.floor(Math.random() * paths.length)];
          s.len = s.path.getTotalLength();
          s.t0 = now;
        }
        s.t = Math.min(1, (now - s.t0) / s.dur);
        const pt = s.path.getPointAtLength(s.t * s.len);
        s.el.setAttribute('cx', String(pt.x));
        s.el.setAttribute('cy', String(pt.y));
        s.el.setAttribute('r', String(r));
      });
    };
    rafSpark.current = requestAnimationFrame(sparkLoop);

    // A #b<n> in the URL wins over the stored position, so a link to a beat lands on that beat even
    // for a reader who already has a place in this tab.
    const stored = readStore();
    const linked = readHash();
    const from = linked ?? stored;
    const start = from !== null && from >= 0 && from < STORY.length ? from : 0;
    armed.current = start === 0;
    setBeat(start);
    setReady(true);

    // Boot sequence: the wires grow out of the map so it reads as waking up.
    if (start === 0 && animOn()) {
      const all = [...paths, loopWire.current].filter(Boolean) as SVGPathElement[];
      setTimeout(() => {
        all.forEach((p, i) => {
          const len = p.getTotalLength();
          try {
            p.animate(
              [{ strokeDasharray: `${len} ${len}`, strokeDashoffset: len }, { strokeDasharray: `${len} ${len}`, strokeDashoffset: 0 }],
              { duration: 750, delay: 200 + i * 55, easing: 'cubic-bezier(.22,.61,.36,1)', fill: 'backwards' },
            );
          } catch { /* older engines */ }
        });
      }, 150);
    }

    const legendT = setTimeout(() => setShowLegend(false), 6500);
    return () => {
      cancelAnimationFrame(rafSpark.current);
      clearTimeout(legendT);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* --------------------------------------------------------- beat driver */

  useEffect(() => {
    if (!ready) return;
    const b = STORY[beat];
    if (!b) return;
    writeStore(beat);
    writeHash(beat);
    if (armed.current && beat > 0) { armed.current = false; t0.current = Date.now(); }
    setLevel(ACT_LEVEL[b.act]);
    if (b.qa) setShowLegend(true);

    // Close every open detail and restore its card.
    Object.values(nodes.current).forEach((n) => {
      if (!n) return;
      if (n.detail) n.detail.style.opacity = '0';
      if (n.card) { n.card.style.transition = 'opacity .48s ease,border-color .3s,box-shadow .3s'; n.card.style.opacity = '1'; }
    });

    const emphasise = (ids: NodeId[]) => {
      const set = new Set<NodeId>(ids);
      (Object.entries(nodes.current) as [NodeId, NodeRec | undefined][]).forEach(([id, n]) => {
        if (!n) return;
        const on = set.has(id);
        n.el.style.transition = 'opacity .68s ease';
        n.el.style.opacity = on ? '1' : '0.26';
        if (n.card) {
          n.card.style.boxShadow = on
            ? '0 1px 2px rgba(var(--at-shadow, 0,0,0),.4),0 30px 80px -20px rgba(var(--at-shadow, 0,0,0),.9),0 0 0 1px rgba(var(--at-accent-rgb, 53,227,161),.28)'
            : '0 1px 2px rgba(var(--at-shadow, 0,0,0),.4),0 22px 60px -24px rgba(var(--at-shadow, 0,0,0),.75)';
        }
      });
    };

    if (b.mode === 'all') {
      // Undim AND drop the accent ring: leaving the previous beat's emphasis shadow on made one card
      // glow on the whole-map view.
      Object.values(nodes.current).forEach((n) => {
        if (!n) return;
        n.el.style.opacity = '1';
        if (n.card) { n.card.style.boxShadow = '0 1px 2px rgba(var(--at-shadow, 0,0,0),.4),0 22px 60px -24px rgba(var(--at-shadow, 0,0,0),.75)'; }
      });
      flyTo({ x: -120, y: -80, w: WORLD.w + 240, h: WORLD.h + 160 }, 1, 'map', false);
    } else {
      const ids = (b.nodes ?? [b.node]).filter(Boolean) as NodeId[];
      emphasise(ids);
      const n = b.node ? nodes.current[b.node] : undefined;
      if (b.detail && b.node && n?.detail && n.card) {
        n.detail.style.opacity = '1';
        n.card.style.transition = 'opacity .48s ease,border-color .3s,box-shadow .3s';
        // The detail beat frames the panel alone, so the card above would fall into the HUD band,
        // and it repeats the HUD title verbatim. Descending into a panel fades its card out.
        n.card.style.opacity = '0';
        if (animOn()) {
          // Select the panel explicitly, not by position: adding the tether above it made the
          // tether firstElementChild, and the stagger silently animated that instead of the copy.
          const panelEl = n.detail.querySelector<HTMLElement>(':scope > *:not([data-tether])');
          const kids = panelEl ? Array.from(panelEl.children) : [];
          kids.forEach((c, ki) => {
            const el = c as HTMLElement;
            el.style.animation = 'none';
            void el.offsetWidth;
            // Held back until the camera is most of the way there, so the panel is not already
            // assembled by the time you arrive at it.
            el.style.animation = `atRiseIn .5s ease ${((CAM_HOLD_MS + CAM_IN_MS * 0.45) / 1000 + ki * 0.09).toFixed(2)}s both`;
          });
        }
        flyTo(boxOfDetail(b.node, 90), 1.05, b.via, false);
      } else {
        flyTo(boxOf(ids, b.nodes ? 240 : 150), b.nodes ? 0.5 : 1.15, b.via, false);
      }
    }

    // The orb rides to this beat's card.
    const last = Boolean(b.finale || b.qa);
    const st = ORB_STAGES[last ? 'prevent' : STAGE_BY_ACT[b.act]];
    if (orbCoreRef.current) {
      orbCoreRef.current.style.background = st.core;
      orbCoreRef.current.style.boxShadow = `0 0 26px 9px ${st.glow}`;
    }
    if (orbRingRef.current) orbRingRef.current.style.borderColor = st.glow;
    if (orbTagRef.current) {
      orbTagRef.current.textContent = st.tag;
      orbTagRef.current.style.color = st.core;
      const zoomK = Math.max(1, Math.min(9, 1 / cam.current.s));
      orbTagRef.current.style.opacity = zoomK > 3.2 && !last ? '0' : '1';
    }
    const target: NodeId = b.mode === 'all' ? 'premise' : (b.node ?? b.nodes?.[0] ?? 'premise');
    const tn = nodes.current[target];
    if (tn && orbTagRef.current) {
      const tag = orbTagRef.current;
      let dock: { x: number; y: number };
      // The tag extends away from the card it docks against.
      if (target === 'premise') {
        dock = { x: tn.x + tn.w + 58, y: tn.y + tn.h / 2 };
        tag.style.left = '0px'; tag.style.right = 'auto';
        tag.style.top = '46px'; tag.style.transform = 'translateX(-50%)';
      } else {
        dock = b.detail ? { x: tn.x - 58, y: tn.y + tn.h + 110 } : { x: tn.x - 58, y: tn.y + tn.h / 2 };
        tag.style.left = 'auto'; tag.style.right = '40px';
        tag.style.top = '-19px'; tag.style.transform = 'none';
      }
      const loop = loopWire.current;
      if (last && loop && orbNode.current !== 'premise') {
        travel([{ el: loop, rev: false }], dock, false, true);
      } else {
        travel(route(orbNode.current, target), dock, false);
        if (loop && !last) {
          loop.style.animation = '';
          loop.setAttribute('stroke', 'rgba(var(--at-accent-rgb, 53,227,161),.42)');
          loop.setAttribute('stroke-width', '5');
          loop.setAttribute('stroke-dasharray', '20 18');
        }
        if (loop && last && animOn()) {
          loop.setAttribute('stroke', 'rgba(var(--at-accent-rgb, 53,227,161),.8)');
          loop.setAttribute('stroke-dasharray', '26 20');
          loop.style.animation = 'atDashFlow .9s linear infinite';
        }
      }
      orbNode.current = target;
    }

    if (b.finale) playFinale(false); else hideFinale();
    // showNotes and compact change the measured chrome, and layoutTick fires when webfonts change
    // the card heights, so the beat must re-frame on all of them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beat, ready, showNotes, compact, layoutTick]);

  /* ------------------------------------------------------------ controls */

  const go = useCallback((n: number) => {
    if (n < 0 || n >= STORY.length) return;
    setBeat(n);
  }, []);

  /**
   * Clicking a card anywhere on the map jumps to it and picks the walk up from there, in presentation
   * mode as much as in the page. Prefer the card's own beat over one of its detail beats, so a click
   * lands on the card you clicked rather than dropping straight into a panel.
   */
  const jumpTo = useCallback((id: NodeId) => {
    const card = STORY.findIndex((b) => b.node === id && !b.detail);
    const any = card >= 0 ? card : STORY.findIndex((b) => b.node === id);
    if (any >= 0) { setBeat(any); return; }
    flyTo(boxOf([id], 180), 0.62, undefined, false);
  }, [boxOf, flyTo]);

  // Pointer: drag to pan, click a card to jump.
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || !ready) return;
    const down = (e: PointerEvent) => {
      setEngaged(true);
      const t = e.target as HTMLElement;
      if (t.closest('button') || t.closest('a')) return;
      drag.current = { sx: e.clientX, sy: e.clientY, cx: cam.current.x, cy: cam.current.y, moved: false };
      stage.style.cursor = 'grabbing';
      // Capture the pointer so a release outside the frame still reaches us; without it drag state
      // stayed set and the map kept panning on the next unrelated pointermove.
      try { stage.setPointerCapture(e.pointerId); } catch { /* unsupported */ }
    };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) d.moved = true;
      if (d.moved) { cam.current.x = d.cx + dx; cam.current.y = d.cy + dy; apply(true); }
    };
    const up = (e: PointerEvent) => {
      const d = drag.current;
      drag.current = null;
      stage.style.cursor = 'grab';
      if (!d || d.moved) return;
      const t = e.target as HTMLElement;
      if (t.closest('a') || t.closest('button')) return;
      const hit = t.closest<HTMLElement>('[data-node]');
      // Click a card to go to it; click anywhere else to advance, the way a deck does. Without the
      // second half the canvas only moved on Space or the rail, which is not how anyone drives a
      // presentation. A drag is excluded above, so panning never costs a beat.
      if (hit?.dataset.node) jumpTo(hit.dataset.node as NodeId);
      else setBeat((b) => Math.min(b + 1, STORY.length - 1));
    };
    const wheel = (e: WheelEvent) => {
      // Only steal the wheel once the reader has engaged the canvas, otherwise the page cannot be
      // scrolled past a viewport-tall figure.
      if (!engaged && !document.fullscreenElement) return;
      e.preventDefault();
      const r = stage.getBoundingClientRect();
      const mx = e.clientX - r.left, my = e.clientY - r.top;
      const wx = (mx - cam.current.x) / cam.current.s, wy = (my - cam.current.y) / cam.current.s;
      const ns = Math.max(0.05, Math.min(cam.current.s * Math.exp(-e.deltaY * 0.0016), 2.6));
      cam.current = { s: ns, x: mx - wx * ns, y: my - wy * ns };
      apply(true);
    };
    const cancel = () => { drag.current = null; stage.style.cursor = 'grab'; };
    stage.addEventListener('pointerdown', down);
    stage.addEventListener('pointermove', move);
    stage.addEventListener('pointerup', up);
    stage.addEventListener('pointercancel', cancel);
    stage.addEventListener('lostpointercapture', cancel);
    stage.addEventListener('wheel', wheel, { passive: false });
    return () => {
      stage.removeEventListener('pointerdown', down);
      stage.removeEventListener('pointermove', move);
      stage.removeEventListener('pointerup', up);
      stage.removeEventListener('pointercancel', cancel);
      stage.removeEventListener('lostpointercapture', cancel);
      stage.removeEventListener('wheel', wheel);
    };
  }, [apply, engaged, jumpTo, ready]);

  // Disengage when the reader clicks away, so keys and the wheel go back to the page.
  useEffect(() => {
    if (!engaged) return;
    const off = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setEngaged(false);
    };
    document.addEventListener('pointerdown', off);
    return () => document.removeEventListener('pointerdown', off);
  }, [engaged]);

  // Keys, only while engaged, and never a modified chord (Cmd-K / Cmd-I belong to the header).
  useEffect(() => {
    if (!engaged || !ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      const k = e.key;
      if (k === ' ' || k === 'ArrowRight' || k === 'PageDown') { go(beat + 1); e.preventDefault(); }
      else if (k === 'ArrowLeft' || k === 'PageUp') { go(beat - 1); e.preventDefault(); }
      else if (k === '0' || k === 'Home') { fitAll(false); e.preventDefault(); }
      // Escape unwinds one layer at a time: the contents panel, then the presentation, then the
      // keyboard itself.
      else if (k === 'Escape') {
        if (contents) setContents(false);
        else if (document.fullscreenElement) void toggleFullscreen();
        else setEngaged(false);
      }
      else if (k === 'c' || k === 'C') { setContents((v) => !v); }
      else if (k === 'n' || k === 'N') { setShowNotes((v) => !v); }
      else if (k === 't' || k === 'T') { t0.current = Date.now(); }
      else if (k === '?' || k === '/') { setShowLegend((v) => !v); }
      else if (k === 'f' || k === 'F') { void toggleFullscreen(); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engaged, beat, ready, go, fitAll, contents]);

  /**
   * Ending the presentation rewinds to the title, so the next run starts clean. Escape deliberately
   * does NOT: it is the panic exit, and losing your place twenty beats in would be worse than being
   * left in a window. The two are distinguished in the button's label.
   */
  const endPresentation = useCallback(async () => {
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch { /* denied */ }
    setBeat(0);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = wrapRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await el.requestFullscreen();
    } catch { /* denied or unsupported */ }
  }, []);

  // Re-fit on resize and on entering/leaving fullscreen.
  useEffect(() => {
    if (!ready) return;
    // Re-frame the current beat against the new viewport. Instant, so a drag-resize tracks.
    const onResize = () => {
      const b = STORY[beat];
      if (!b) return;
      if (b.mode === 'all') fitAll(true);
      else if (b.detail && b.node) fit(boxOfDetail(b.node, 90), true, 1.05);
      else {
        const ids = (b.nodes ?? [b.node]).filter(Boolean) as NodeId[];
        fit(boxOf(ids, b.nodes ? 240 : 150), true, b.nodes ? 0.5 : 1.15);
      }
    };
    window.addEventListener('resize', onResize);
    document.addEventListener('fullscreenchange', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      document.removeEventListener('fullscreenchange', onResize);
    };
  }, [beat, boxOf, boxOfDetail, fit, fitAll, ready]);

  useEffect(() => {
    const sync = () => setPresenting(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', sync);
    sync();
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);

  // A #b<n> link pasted while the page is already open is a same-document navigation: nothing
  // reloads, so without this the canvas ignored it and only cold loads honoured a beat link.
  useEffect(() => {
    if (!ready) return;
    const onHash = () => {
      const n = readHash();
      if (n !== null && n >= 0 && n < STORY.length) setBeat(n);
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [ready]);

  // Track the frame width so the HUD can shed chrome before it wraps.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setCompact(e.contentRect.width < 640));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Re-measure once webfonts land: card heights set the wire endpoints and the detail framing, and
  // at mount they are still fallback-font heights.
  useEffect(() => {
    if (!ready || typeof document === 'undefined' || !document.fonts) return;
    let live = true;
    document.fonts.ready.then(() => {
      if (!live) return;
      const rec = nodes.current;
      NODE_IDS.forEach((id) => { const n = rec[id]; if (n?.card) n.h = n.card.offsetHeight; });
      EDGES.forEach(([a, c]) => {
        const A = rec[a], B = rec[c], p = wireMap.current[`${a}|${c}`];
        if (!A || !B || !p) return;
        const ax = A.x + A.w, ay = A.y + A.h / 2, bx = B.x, by = B.y + B.h / 2;
        const mid = ax + (bx - ax) * 0.5;
        p.setAttribute('d', `M ${ax} ${ay} C ${mid} ${ay} ${mid} ${by} ${bx} ${by}`);
      });
      const AL = rec.alerts, PR = rec.premise;
      if (AL && PR && loopWire.current) {
        loopWire.current.setAttribute('d', `M ${AL.x} ${AL.y + AL.h / 2} C ${AL.x - 900} ${AL.y + 600} ${PR.x + 200} ${PR.y + 1700} ${PR.x + 420} ${PR.y + PR.h}`);
      }
      setLayoutTick((t) => t + 1);
    }).catch(() => { /* no font loading API */ });
    return () => { live = false; };
  }, [ready]);

  useEffect(() => () => {
    cancelAnimationFrame(rafOrb.current);
    cancelAnimationFrame(rafSpark.current);
    cancelAnimationFrame(rafFin.current);
    if (finT.current) clearTimeout(finT.current);
    if (flyT.current) clearTimeout(flyT.current);
  }, []);

  const b = STORY[beat] ?? STORY[0];

  return (
    <div
      ref={wrapRef}
      style={{
        position: 'relative',
        width: '100%',
        height: compact ? 'min(72vh, 620px)' : 'min(84vh, 940px)',
        minHeight: compact ? 380 : 460,
        borderRadius: 16,
        overflow: 'hidden',
        border: `1px solid ${engaged ? 'rgba(var(--at-accent-rgb, 53,227,161),.34)' : 'var(--border-2)'}`,
        background: INK.bg,
        colorScheme: 'dark',
        transition: 'border-color .3s var(--ease)',
      }}
    >
      <style>{`
        @keyframes atRiseIn { from { opacity:0; transform:translateY(14px) } to { opacity:1; transform:none } }
        @keyframes atOrbRing { 0% { transform:scale(.8); opacity:.9 } 70%,100% { transform:scale(2.4); opacity:0 } }
        @keyframes atDashFlow { to { stroke-dashoffset:-92 } }
        @media (prefers-reduced-motion: reduce) {
          .at-orb-ring { animation: none !important }
        }
      `}</style>

      <div
        ref={stageRef}
        style={{
          position: 'absolute', inset: 0, background: INK.bg, color: INK.text,
          fontFamily: S, overflow: 'hidden', cursor: 'grab', userSelect: 'none',
          // Until engaged, leave vertical panning to the page: the canvas is 72vh on a phone, so
          // touch-action:none there would trap a swipe and make the page unscrollable past it.
          touchAction: engaged ? 'none' : 'pan-y',
          outline: 'none',
        }}
        tabIndex={0}
        role="application"
        aria-label={`Advanced Troubleshooting map, beat ${beat + 1} of ${STORY.length}: ${b.title}. Press Space for the next beat, arrow keys to step, 0 to fit the whole map.`}
        onFocus={() => setEngaged(true)}
      >
        <div
          ref={worldRef}
          style={{
            position: 'absolute', left: 0, top: 0, width: WORLD.w, height: WORLD.h,
            transformOrigin: '0 0', transform: 'translate(64px,18px) scale(0.132)',
            transition: CAM_TRANSITION,
          }}
        >
          <svg
            ref={wiresRef}
            viewBox={`0 0 ${WORLD.w} ${WORLD.h}`}
            width={WORLD.w}
            height={WORLD.h}
            style={{ position: 'absolute', left: 0, top: 0, overflow: 'visible', pointerEvents: 'none' }}
            aria-hidden
          />

          <div ref={orbRef} style={{ position: 'absolute', left: 0, top: 0, zIndex: 20, pointerEvents: 'none', transform: 'translate(1198px,2753px)' }} aria-hidden>
            <div ref={orbInnerRef} style={{ position: 'relative', transformOrigin: 'center center' }}>
              <div
                ref={orbRingRef}
                className="at-orb-ring"
                style={{ position: 'absolute', left: -24, top: -24, width: 48, height: 48, borderRadius: '50%', border: '2px solid rgba(var(--at-accent-rgb, 53,227,161),.6)', animation: 'atOrbRing 1.9s ease-out infinite' }}
              />
              <div ref={orbCoreRef} style={{ position: 'absolute', left: -11, top: -11, width: 22, height: 22, borderRadius: '50%', background: INK.accent, boxShadow: '0 0 26px 9px rgba(var(--at-accent-rgb, 53,227,161),.5)', transition: 'background .4s ease,box-shadow .4s ease' }} />
              <div
                ref={orbTagRef}
                style={{
                  position: 'absolute', left: 36, top: -19, whiteSpace: 'nowrap', fontFamily: D, fontSize: 24,
                  fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: INK.accent,
                  background: 'rgba(var(--at-bg-rgb, 10,15,14),.88)', border: `1px solid ${HAIRLINE}`, borderRadius: 100,
                  padding: '7px 18px', transition: 'color .4s ease',
                }}
              >
                The premise
              </div>
            </div>
          </div>

          {REGION_LABELS.map((r) => (
            <div
              key={r.text}
              style={{
                position: 'absolute', left: r.x, top: r.y, fontFamily: D, fontSize: 150, fontWeight: 700,
                letterSpacing: '-.03em', lineHeight: 1, color: 'rgba(var(--at-line, 255,255,255),.062)', whiteSpace: 'nowrap', textTransform: 'uppercase',
              }}
              aria-hidden
            >
              {r.text}
            </div>
          ))}
          <div style={{ position: 'absolute', left: 300, top: 4060, width: 900, fontFamily: D, fontSize: 54, fontWeight: 600, letterSpacing: '.04em', textTransform: 'uppercase', color: 'rgba(var(--at-accent-rgb, 53,227,161),.5)', lineHeight: 1.35 }}>
            Each pass around the loop moves work out of the reactive track
          </div>

          {NODE_IDS.map((id) => (
            <NodeCard key={id} id={id} />
          ))}
        </div>

        {/* Vignettes that let the HUD sit clear of the map. */}
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 190, background: 'linear-gradient(var(--at-bg, #0a0f0e) 0,var(--at-bg, #0a0f0e) 92px,rgba(var(--at-bg-rgb, 10,15,14),.55) 140px,rgba(var(--at-bg-rgb, 10,15,14),0) 190px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 230, background: 'linear-gradient(rgba(var(--at-bg-rgb, 10,15,14),0) 0,rgba(var(--at-bg-rgb, 10,15,14),.55) 90px,var(--at-bg, #0a0f0e) 140px,var(--at-bg, #0a0f0e) 230px)', pointerEvents: 'none' }} />

        {/* HUD: act + title */}
        <div ref={hudTopRef} style={{ position: 'absolute', left: compact ? 12 : 22, top: compact ? 12 : 20, display: 'flex', flexDirection: 'column', gap: compact ? 4 : 8, padding: compact ? '8px 12px 10px' : '12px 20px 14px', borderRadius: 12, border: '1px solid rgba(var(--at-line, 255,255,255),.07)', background: 'rgba(var(--at-bg-rgb, 10,15,14),.93)', pointerEvents: 'none', maxWidth: compact ? '46%' : 'min(56%,520px)' }}>
          <div style={{ fontFamily: D, fontSize: compact ? 9.5 : 12, fontWeight: 600, letterSpacing: '.22em', textTransform: 'uppercase', color: INK.accent }}>{b.act}</div>
          {/* The only live region: a beat change is the one thing a screen reader must hear. */}
          <div aria-live="polite" style={{ fontFamily: D, fontSize: compact ? 14 : 'clamp(18px,2.2vw,28px)', fontWeight: 600, letterSpacing: '-.015em', color: INK.text, lineHeight: 1.15 }}>{b.title}</div>
        </div>

        {/* HUD: maturity, clock, count, transport */}
        <div style={{ position: 'absolute', right: compact ? 12 : 22, top: compact ? 12 : 20, display: 'flex', alignItems: 'center', gap: compact ? 10 : 16, padding: compact ? '7px 9px' : '9px 12px 9px 18px', borderRadius: 12, border: '1px solid rgba(var(--at-line, 255,255,255),.07)', background: 'rgba(var(--at-bg-rgb, 10,15,14),.93)' }}>
          {!compact && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'flex-start', pointerEvents: 'none', paddingRight: 16, borderRight: '1px solid rgba(var(--at-line, 255,255,255),.08)' }}>
              <div style={{ fontFamily: D, fontSize: 10, fontWeight: 600, letterSpacing: '.2em', textTransform: 'uppercase', color: INK.faint }}>Ops maturity</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                {[0, 1, 2, 3].map((k) => (
                  <span key={k} style={{ width: 9, height: 9, borderRadius: '50%', background: k <= level ? INK.accent : 'rgba(var(--at-line, 255,255,255),.12)', boxShadow: k <= level ? '0 0 8px rgba(var(--at-accent-rgb, 53,227,161),.6)' : 'none', transition: 'background .3s,box-shadow .3s' }} />
                ))}
                <span style={{ fontFamily: D, fontSize: 13, fontWeight: 600, letterSpacing: '.08em', color: level >= 3 ? INK.accent : INK.text, marginLeft: 4 }}>
                  {LEVEL_NAMES[Math.max(0, Math.min(3, level))]}
                </span>
              </div>
            </div>
          )}
          {!compact && <HudClock t0={t0} />}
          <div style={{ fontFamily: D, fontSize: compact ? 12 : 14, fontWeight: 600, letterSpacing: '.14em', color: INK.text3, pointerEvents: 'none' }}>
            {String(beat + 1).padStart(2, '0')} / {String(STORY.length).padStart(2, '0')}
          </div>
          <div style={{ display: 'flex', gap: compact ? 6 : 8 }}>
            <HudBtn onClick={() => go(beat - 1)} label="Previous beat" disabled={beat === 0} small={compact}>←</HudBtn>
            {/* At the last beat the forward button becomes the restart, which is where a presenter
                reaches for it anyway, and it beats a dead disabled arrow. */}
            {beat === STORY.length - 1 ? (
              <HudBtn onClick={() => go(0)} label="Start over from the first beat" accent small={compact}>⟲</HudBtn>
            ) : (
              <HudBtn onClick={() => go(beat + 1)} label="Next beat" accent small={compact}>→</HudBtn>
            )}
            <HudBtn onClick={() => setContents((v) => !v)} label="Contents: jump to any beat" wide small={compact}>Beats</HudBtn>
            <HudBtn onClick={() => fitAll(false)} label="Fit the whole map" wide small={compact}>Map</HudBtn>
            {/* Always offered while presenting, even on a narrow frame: it is the way out. */}
            {(!compact || presenting) && (
              <HudBtn
                onClick={() => void (presenting ? endPresentation() : toggleFullscreen())}
                label={presenting ? 'End the presentation and return to the start' : 'Present fullscreen'}
                wide
                small={compact}
                danger={presenting}
              >
                {presenting ? 'End' : 'Present'}
              </HudBtn>
            )}
          </div>
        </div>

        {/* Presenter note */}
        <div
          ref={noteWrapRef}
          style={{
            position: 'absolute', left: 22, bottom: 56, maxWidth: 'min(660px,52%)',
            display: showNotes ? 'flex' : 'none', flexDirection: 'column', gap: 9,
            padding: '14px 20px 16px', borderRadius: 12, border: '1px solid rgba(var(--at-line, 255,255,255),.07)',
            background: 'rgba(var(--at-bg-rgb, 10,15,14),.93)', pointerEvents: 'none',
          }}
        >
          <div style={{ fontFamily: D, fontSize: 11, fontWeight: 600, letterSpacing: '.2em', textTransform: 'uppercase', color: INK.faint }}>Presenter note</div>
          <div key={beat} style={{ fontSize: 16, lineHeight: 1.5, color: INK.text2, animation: 'atRiseIn .45s ease' }}>{b.note}</div>
        </div>

        {/* Up next */}
        {!compact && (
          <div style={{ position: 'absolute', right: 22, bottom: 56, textAlign: 'right', padding: '11px 18px', borderRadius: 11, border: '1px solid rgba(var(--at-line, 255,255,255),.07)', background: 'rgba(var(--at-bg-rgb, 10,15,14),.93)', pointerEvents: 'none', maxWidth: '40%' }}>
            <div style={{ fontFamily: D, fontSize: 14, fontWeight: 500, color: INK.faint }}>
              {beat + 1 < STORY.length ? `Next · ${STORY[beat + 1].title}` : 'Q&A · click any card, or ⟲ to start over'}
            </div>
          </div>
        )}

        {/* Act rail */}
        <div style={{ position: 'absolute', left: compact ? 12 : 22, right: compact ? 12 : 22, bottom: compact ? 12 : 20, display: 'flex', alignItems: 'flex-end', gap: compact ? 8 : 18 }}>
          {ACTS.map((name) => {
            const idxs = STORY.map((s, k) => (s.act === name ? k : -1)).filter((k) => k >= 0);
            return (
              <div key={name} style={{ flex: idxs.length, display: 'flex', flexDirection: 'column', gap: 7, minWidth: 0 }}>
                {/* Act names do not fit on a phone; the ticks alone still show position. */}
                {/* Tighter than it looks like it needs to be: the act segments are only a few beats
                    wide now, and at 11px/.18em "Incident" clipped to "INCIDE". */}
                {!compact && <div style={{ fontFamily: D, fontSize: 10, fontWeight: 600, letterSpacing: '.1em', textTransform: 'uppercase', color: name === b.act ? INK.accent : 'var(--at-dim, #3d4d48)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</div>}
                <div style={{ display: 'flex', gap: 4 }}>
                  {idxs.map((k) => (
                    // A 4px bar is not a tap target, so the button is 14px tall and transparent with
                    // the visible tick drawn inside it.
                    <button
                      key={k}
                      type="button"
                      onClick={() => go(k)}
                      aria-label={`Beat ${k + 1}: ${STORY[k].title}`}
                      aria-current={k === beat ? 'step' : undefined}
                      style={{
                        flex: 1, height: 14, border: 0, padding: 0, background: 'none',
                        cursor: 'pointer', display: 'flex', alignItems: 'flex-end',
                      }}
                    >
                      <span
                        style={{
                          display: 'block', width: '100%', height: k === beat ? 7 : 4, borderRadius: 2,
                          transition: 'background .3s,height .3s',
                          background: k === beat ? INK.accent : k < beat ? 'rgba(var(--at-accent-rgb, 53,227,161),.4)' : 'rgba(var(--at-line, 255,255,255),.1)',
                        }}
                      />
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Contents. Sits inside the stage rather than the page, so it is available in Present mode
            too, where there is no page chrome to hang it off. */}
        {contents && (
          <div
            role="dialog"
            aria-label="Contents"
            style={{
              position: 'absolute', right: compact ? 12 : 22, top: compact ? 58 : 74,
              width: compact ? 'calc(100% - 24px)' : 320, maxHeight: '68%', overflowY: 'auto',
              padding: '10px 8px 12px', borderRadius: 14,
              border: '1px solid rgba(var(--at-line, 255,255,255),.12)', background: 'rgba(var(--at-bg-rgb, 10,15,14),.975)',
              boxShadow: '0 30px 80px -30px rgba(var(--at-shadow, 0,0,0),.9)', zIndex: 30,
            }}
          >
            {ACTS.map((act) => {
              const idxs = STORY.map((s, k) => (s.act === act ? k : -1)).filter((k) => k >= 0);
              if (!idxs.length) return null;
              return (
                <div key={act} style={{ marginBottom: 8 }}>
                  <div style={{ fontFamily: D, fontSize: 9.5, fontWeight: 600, letterSpacing: '.18em', textTransform: 'uppercase', color: INK.faint, padding: '6px 10px 4px' }}>
                    {act}
                  </div>
                  {idxs.map((k) => {
                    const on = k === beat;
                    return (
                      <button
                        key={k}
                        type="button"
                        onClick={() => { go(k); setContents(false); }}
                        aria-current={on ? 'step' : undefined}
                        style={{
                          display: 'flex', alignItems: 'baseline', gap: 9, width: '100%',
                          padding: '6px 10px', border: 0, borderRadius: 8, cursor: 'pointer',
                          textAlign: 'left', background: on ? 'rgba(var(--at-accent-rgb, 53,227,161),.13)' : 'none',
                          color: on ? INK.accent : INK.text2, fontFamily: S, fontSize: 13, lineHeight: 1.35,
                        }}
                      >
                        <span style={{ fontFamily: D, fontSize: 10, color: on ? INK.accent : INK.faint, flex: 'none', minWidth: 18 }}>
                          {String(k + 1).padStart(2, '0')}
                        </span>
                        <span style={{ flex: 1, minWidth: 0 }}>{STORY[k].title}</span>
                        {STORY[k].detail && <span style={{ fontFamily: D, fontSize: 9, color: INK.faint, flex: 'none' }}>detail</span>}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        )}

        {/* Legend. Not rendered on a phone: the keys it lists do not exist there, and it is wider
            than the frame. */}
        {!compact && (
          <div style={{ position: 'absolute', left: 22, top: 118, display: 'flex', gap: 16, padding: '9px 18px', borderRadius: 100, border: '1px solid rgba(var(--at-line, 255,255,255),.1)', background: 'rgba(var(--at-surface-rgb, 17,26,24),.92)', fontFamily: D, fontSize: 12.5, letterSpacing: '.05em', color: INK.text3, transition: 'opacity .5s ease', opacity: showLegend ? 1 : 0, pointerEvents: 'none', whiteSpace: 'nowrap', maxWidth: 'calc(100% - 44px)', overflow: 'hidden' }}>
            <span><b style={{ color: INK.text }}>Click</b> to engage</span>
            <span><b style={{ color: INK.text }}>Space</b> next</span>
            <span><b style={{ color: INK.text }}>←</b> back</span>
            <span><b style={{ color: INK.text }}>0</b> map</span>
            <span><b style={{ color: INK.text }}>C</b> contents</span>
            <span><b style={{ color: INK.text }}>N</b> notes</span>
            <span><b style={{ color: INK.text }}>?</b> this bar</span>
          </div>
        )}

        {/* Finale */}
        <div
          ref={finaleRef}
          style={{
            position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%,-50%) scale(.96)',
            opacity: 0, transition: 'opacity .9s ease,transform .9s cubic-bezier(.22,.61,.36,1)',
            pointerEvents: 'none', textAlign: 'center', padding: 'clamp(28px,4vw,58px) clamp(32px,6vw,82px) clamp(24px,3.5vw,52px)',
            border: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.32)', borderRadius: 12, background: 'rgba(var(--at-bg-rgb, 10,15,14),.92)',
            boxShadow: '0 50px 140px -30px rgba(var(--at-shadow, 0,0,0),.95)', maxWidth: 'min(1080px,86%)',
          }}
        >
          <div style={{ fontFamily: D, fontSize: 14, fontWeight: 600, letterSpacing: '.3em', textTransform: 'uppercase', color: INK.accent }}>The closed loop</div>
          <div style={{ fontFamily: S, fontSize: 'clamp(24px,3.4vw,54px)', fontWeight: 300, lineHeight: 1.22, color: INK.text, marginTop: 24 }}>
            The best practice for troubleshooting<br />is <em style={{ color: INK.accent }}>not to troubleshoot</em>.
          </div>
          <div style={{ height: 1, width: 130, background: 'rgba(var(--at-accent-rgb, 53,227,161),.5)', margin: '30px auto 0' }} />
          <div style={{ fontFamily: D, fontSize: 15, fontWeight: 500, letterSpacing: '.2em', textTransform: 'uppercase', color: INK.text3, marginTop: 22 }}>
            <span style={{ color: INK.accent2 }}>isvara.io</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * The presenter clock. It owns its own second-by-second state so the tick does not re-render the
 * whole canvas (fifteen cards and fifteen detail panels) once a second.
 */
function HudClock({ t0 }: { t0: React.RefObject<number> }) {
  const [s, setS] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setS(Math.floor((Date.now() - t0.current) / 1000)), 1000);
    return () => clearInterval(id);
  }, [t0]);
  return (
    <div style={{ fontFamily: D, fontSize: 14, fontWeight: 500, letterSpacing: '.14em', color: INK.faint, pointerEvents: 'none' }}>
      {String(Math.floor(s / 60)).padStart(2, '0')}:{String(s % 60).padStart(2, '0')}
    </div>
  );
}

function HudBtn({ children, onClick, label, accent, wide, disabled, small, danger }: { children: React.ReactNode; onClick: () => void; label: string; accent?: boolean; wide?: boolean; disabled?: boolean; small?: boolean; danger?: boolean }) {
  const h = small ? 30 : 34;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      disabled={disabled}
      style={{
        height: h, width: wide ? undefined : h, padding: wide ? (small ? '0 9px' : '0 12px') : 0, borderRadius: 9,
        border: `1px solid ${danger ? 'rgba(var(--at-red-rgb, 255,111,100),.45)' : accent ? 'rgba(var(--at-accent-rgb, 53,227,161),.4)' : 'rgba(var(--at-line, 255,255,255),.16)'}`,
        background: danger ? 'rgba(var(--at-red-rgb, 255,111,100),.12)' : accent ? 'rgba(var(--at-accent-rgb, 53,227,161),.12)' : 'rgba(var(--at-raise-rgb, 23,34,32),.9)',
        color: danger ? SEV.red : accent ? INK.accent : wide ? INK.text2 : INK.text,
        fontFamily: D, fontSize: wide ? (small ? 10.5 : 12) : (small ? 14 : 16), fontWeight: wide ? 600 : 400,
        letterSpacing: wide ? '.12em' : undefined, textTransform: wide ? 'uppercase' : undefined,
        cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.4 : 1,
      }}
    >
      {children}
    </button>
  );
}

/** One card in the world: the front, plus its detail panel hanging below. */
function NodeCard({ id }: { id: NodeId }) {
  const g = GEOM[id];
  const cite = CITES[id];
  const Detail = DETAILS[id];
  // text3, not faint: this is a control, and at faint it sat at 2.4:1 on the card and was invisible.
  const link = (
    <a
      href={cite.href}
      title={`Read: ${cite.label}`}
      aria-label={`Read the guide section: ${cite.label}`}
      className="hov-accent"
      style={{ fontFamily: D, fontSize: 26, color: INK.text3, textDecoration: 'none' }}
      onClick={(e) => e.stopPropagation()}
    >
      ↗
    </a>
  );

  const body =
    id === 'premise' ? (
      <PremiseCard link={link} />
    ) : (
      (() => {
        const c = CARDS[id];
        return (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 20 }}>
              <div style={{ fontFamily: D, fontSize: 27, fontWeight: 600, letterSpacing: '.16em', textTransform: 'uppercase', color: c.kickerColor }}>{c.kicker}</div>
              {link}
            </div>
            <div style={{ fontFamily: D, fontSize: c.titleSize, fontWeight: 600, letterSpacing: '-.025em', lineHeight: c.titleLead, color: INK.text, marginTop: 16 }}>{c.title}</div>
            <div style={{ fontSize: 32, lineHeight: 1.3, color: INK.text2, marginTop: 14 }}>{c.lede}</div>
            {c.footer}
          </>
        );
      })()
    );

  const isPremise = id === 'premise';
  const border = isPremise ? 'rgba(var(--at-accent-rgb, 53,227,161),.35)' : CARDS[id].border;

  return (
    <div data-node={id} style={{ position: 'absolute', left: g.x, top: g.y, width: g.w }}>
      <div
        data-card
        style={{
          position: 'relative', border: `1px solid ${border}`, borderRadius: 8, background: INK.surface,
          padding: isPremise ? '44px 46px 40px' : '34px 36px 32px',
          boxShadow: isPremise
            ? '0 1px 2px rgba(var(--at-shadow, 0,0,0),.4),0 26px 70px -24px rgba(var(--at-shadow, 0,0,0),.8)'
            : '0 1px 2px rgba(var(--at-shadow, 0,0,0),.4),0 22px 60px -24px rgba(var(--at-shadow, 0,0,0),.75)',
          transition: 'border-color .3s,box-shadow .3s',
        }}
      >
        {body}
      </div>
      <div
        data-detail
        style={{
          position: 'absolute', left: 0, top: '100%', width: DETAIL_W, marginTop: DETAIL_GAP,
          opacity: 0, pointerEvents: 'none', transition: 'opacity .34s ease',
        }}
      >
        {/* The tether: names the card this panel hangs off, and draws the line back up to it. */}
        <div
          aria-hidden
          data-tether
          style={{
            position: 'absolute', left: 0, top: -TETHER, width: g.w, height: TETHER,
            display: 'flex', flexDirection: 'column', alignItems: 'center', pointerEvents: 'none',
          }}
        >
          <div
            style={{
              fontFamily: D, fontSize: 25, fontWeight: 600, letterSpacing: '.16em',
              textTransform: 'uppercase', color: INK.accent, whiteSpace: 'nowrap',
              border: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.32)', borderRadius: 100,
              background: 'rgba(var(--at-bg-rgb, 10,15,14),.92)', padding: '7px 20px',
            }}
          >
            {TITLES[id]}
          </div>
          <div style={{ width: 2, flex: 1, background: 'linear-gradient(rgba(var(--at-accent-rgb, 53,227,161),.5),rgba(var(--at-accent-rgb, 53,227,161),.16))' }} />
        </div>
        <Detail />
      </div>
    </div>
  );
}
