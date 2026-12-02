'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useShortcutLabel } from '@/site-logic/common/useShortcutLabel';
import { THRESHOLDS, type Metric } from '@/site-logic/calculators/opsScore';
import { CHAPTERS, DIAL, DIAL_QUESTIONS, METRICS, NUMBERED, QUESTIONS, SLI, bandOf, unitOf, hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';
import { ContinueReading } from '../reader/ContinueReading';

const HINT = 'Ask about VCF, vSphere, vSAN or capacity';

/** The Ask bar's hint, drawn over the empty input instead of a native placeholder (which can only
 *  clip). When the bar is too narrow for it, it scrolls to show the rest, pauses, and scrolls back. */
function ScrollingHint({ text }: { text: string }) {
  const boxRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [shift, setShift] = useState(0);
  useEffect(() => {
    const box = boxRef.current, t = textRef.current;
    if (!box || !t) return;
    const measure = () => setShift(Math.max(0, Math.ceil(t.scrollWidth - box.clientWidth)));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(box);
    return () => ro.disconnect();
  }, [text]);
  return (
    <span ref={boxRef} aria-hidden="true" style={{ position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', overflow: 'hidden', pointerEvents: 'none', color: 'var(--mute2)' }}>
      <span
        ref={textRef}
        className="isv-hint-text"
        style={{
          whiteSpace: 'nowrap',
          ['--hint-shift' as string]: `-${shift}px`,
          animation: shift ? `isv-hint ${Math.max(5, shift / 18).toFixed(1)}s ease-in-out infinite alternate` : 'none',
        }}
      >
        {text}
      </span>
    </span>
  );
}

// The hero backdrop the design offered as a knob. `signal` is the default; /?bg=aurora
// (or contour, dots, lines, grid) previews the others.
const BACKDROPS = ['signal', 'aurora', 'contour', 'dots', 'lines', 'grid'] as const;
type Backdrop = (typeof BACKDROPS)[number];
const NOISE = "url('data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%22180%22%20height%3D%22180%22%3E%3Cfilter%20id%3D%22n%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%22.85%22%20numOctaves%3D%222%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23n)%22%2F%3E%3C%2Fsvg%3E')";
const layer: React.CSSProperties = { position: 'absolute', inset: '0', pointerEvents: 'none' };

function HeroBackdrop({ kind }: { kind: Backdrop }) {
  return (
    <div className="sig-herobg" style={layer}>
      {kind === 'signal' && <div style={{ ...layer, background: 'radial-gradient(760px 420px at 78% 72%,color-mix(in oklch, var(--accent-fill) 9%, transparent),transparent 70%)' }} />}
      {kind === 'aurora' && (
        <>
          <div style={{ ...layer, inset: '-20%', background: 'radial-gradient(38% 48% at 70% 38%,color-mix(in oklch, var(--accent-fill) 24%, transparent),transparent 70%),radial-gradient(34% 44% at 88% 78%,color-mix(in oklch, var(--accent-fill) 12%, rgba(var(--line-rgb),.06)),transparent 70%),radial-gradient(30% 40% at 18% 92%,rgba(var(--line-rgb),.05),transparent 70%)', filter: 'blur(30px)', animation: 'isv-drift 26s ease-in-out infinite alternate' }} />
          <div style={{ ...layer, backgroundImage: NOISE, backgroundSize: '180px', opacity: '.09', mixBlendMode: 'overlay' }} />
        </>
      )}
      {kind === 'contour' && <div style={{ ...layer, background: 'repeating-radial-gradient(ellipse 120% 80% at 84% 26%,transparent 0 23px,rgba(var(--line-rgb),.075) 23px 24px),repeating-radial-gradient(ellipse 80% 120% at 98% 92%,transparent 0 31px,rgba(var(--line-rgb),.06) 31px 32px),radial-gradient(600px 420px at 80% 30%,color-mix(in oklch, var(--accent-fill) 8%, transparent),transparent 70%)', WebkitMaskImage: 'linear-gradient(100deg,transparent 18%,#000 62%)', maskImage: 'linear-gradient(100deg,transparent 18%,#000 62%)' }} />}
      {kind === 'dots' && (
        <>
          <div style={{ ...layer, backgroundImage: 'radial-gradient(rgba(var(--line-rgb),.2) 1px,transparent 1.5px)', backgroundSize: '22px 22px', WebkitMaskImage: 'radial-gradient(70% 90% at 78% 45%,#000 10%,transparent 75%)', maskImage: 'radial-gradient(70% 90% at 78% 45%,#000 10%,transparent 75%)' }} />
          <div style={{ ...layer, background: 'radial-gradient(520px 380px at 78% 45%,color-mix(in oklch, var(--accent-fill) 9%, transparent),transparent 70%)' }} />
        </>
      )}
      {kind === 'lines' && (
        <>
          <div style={{ ...layer, background: 'repeating-linear-gradient(180deg,rgba(var(--line-rgb),.07) 0 1px,transparent 1px 9px)', WebkitMaskImage: 'radial-gradient(75% 95% at var(--bgx) var(--bgy),#000 15%,transparent 72%)', maskImage: 'radial-gradient(75% 95% at var(--bgx) var(--bgy),#000 15%,transparent 72%)' }} />
          <div style={{ position: 'absolute', left: '0', right: '0', top: '0', height: '120px', pointerEvents: 'none', background: 'linear-gradient(180deg,transparent,color-mix(in oklch, var(--accent-fill) 10%, transparent) 85%,color-mix(in oklch, var(--accent-fill) 55%, transparent) 99%,transparent)', WebkitMaskImage: 'radial-gradient(60% 100% at var(--bgx) var(--bgy),#000,transparent 80%)', maskImage: 'radial-gradient(60% 100% at var(--bgx) var(--bgy),#000,transparent 80%)', animation: 'isv-scan 7s linear infinite' }} />
        </>
      )}
      {kind === 'grid' && <div style={{ ...layer, backgroundImage: 'radial-gradient(800px 420px at 80% 20%,color-mix(in oklch, var(--accent-fill) 8%, transparent),transparent 70%),linear-gradient(rgba(var(--line-rgb),.035) 1px,transparent 1px),linear-gradient(90deg,rgba(var(--line-rgb),.035) 1px,transparent 1px)', backgroundSize: 'auto,48px 48px,48px 48px' }} />}
    </div>
  );
}

const doorCard: React.CSSProperties = { display: 'flex', flexDirection: 'column', minHeight: '100%', padding: '0', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '18px', background: 'var(--panel)', textAlign: 'left', overflow: 'hidden', transition: 'transform .25s,border-color .25s,box-shadow .25s' };
const doorArt: React.CSSProperties = { position: 'relative', height: '150px', display: 'grid', placeItems: 'center', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: 'radial-gradient(120% 100% at 50% 100%,color-mix(in oklch, var(--accent-fill) 7%, transparent),transparent 70%)' };

function DoorText({ n, meta, title, desc }: { n: string; meta: string; title: string; desc: string }) {
  return (
    <span style={{ display: 'flex', flexDirection: 'column', flex: '1', padding: '22px 24px 24px' }}>
      <span style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
        <span style={{ color: 'var(--accent)' }}>{n}</span>
        <span style={{ whiteSpace: 'nowrap' }}>{meta}</span>
      </span>
      <span style={{ marginTop: '12px', fontSize: '24px', fontWeight: '500', letterSpacing: '-.025em' }}>{title}</span>
      <span style={{ marginTop: '8px', fontSize: '15px', lineHeight: '1.55', color: 'var(--mute)' }}>{desc}</span>
    </span>
  );
}

// "Defined good" sets the four indicators out as a quiet reference row, two pairs that sit side by
// side on a wide screen and stack into a 2x2 on a phone (never a 3+1 orphan), so no media query.
// Scoring a reading is the assessment's and the dial's job; this row only states the standard.
const PAIRS: Metric[][] = [METRICS.slice(0, 2), METRICS.slice(2)];
const ROW_GAP = '28px clamp(20px,3vw,40px)';
/** The axis unit reads badly after a threshold ("0 count"), so the packet counter names packets,
 *  as site-logic/calculators/opsScore's own prose does. */
const unitLabel = unitOf;

export function Home() {
  const { S, set, go, ask, busy, heroAskRef } = useSig();
  const sc = useShortcutLabel();
  const [backdrop, setBackdrop] = useState<Backdrop>('signal');

  useEffect(() => {
    const b = new URLSearchParams(window.location.search).get('bg') as Backdrop | null;
    if (b && BACKDROPS.includes(b)) setBackdrop(b);
  }, []);

  // The FAB appears once the hero's ask box has scrolled out of view.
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

  const submitDraft = () => (S.draft.trim() ? ask(S.draft) : go('ask', true));

  const [dialQ, qi] = DIAL_QUESTIONS[S.dq % DIAL_QUESTIONS.length];
  // Each arc is a Part and opens it. Hovering (or focusing) one lights it and turns the needle to it;
  // otherwise the dial follows the question it is showing.
  const [hoverPart, setHoverPart] = useState<number | null>(null);
  const pi = hoverPart ?? qi;
  const partHref = (i: number) => hrefFor(`book:${NUMBERED[i].id}`);

  return (
    <main>
      <section style={{ position: 'relative', overflow: 'hidden', isolation: 'isolate', borderBottom: '1px solid rgba(var(--line-rgb),.08)' }}>
        <HeroBackdrop kind={backdrop} />
        <div style={{ position: 'relative', zIndex: '1', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,480px),1fr))', gap: 'clamp(40px,5vw,80px)', alignItems: 'center', maxWidth: '1360px', margin: '0 auto', padding: 'clamp(56px,8vw,104px) clamp(18px,4vw,56px)', boxSizing: 'border-box' }}>
          <div style={{ minWidth: '0', animation: 'isv-rise .6s ease both' }}>
            <h1 style={{ margin: '0', fontSize: 'clamp(42px,5.8vw,82px)', fontWeight: '500', lineHeight: '1', letterSpacing: '-.045em', textWrap: 'balance' }}>
              Ask iO how to run your private cloud well.
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '34px', padding: '10px 10px 10px 22px', border: '1px solid color-mix(in oklch, var(--accent-fill) 60%, transparent)', borderRadius: '14px', background: 'var(--panel2)', boxShadow: '0 0 0 7px color-mix(in oklch, var(--accent-fill) 8%, transparent),0 30px 60px -30px rgba(var(--shadow-rgb),calc(.7 * var(--shadow-k)))' }}>
              <span style={{ fontFamily: MONO, fontSize: '22px', color: 'var(--accent)' }}>›</span>
              <span style={{ position: 'relative', flex: '1', minWidth: '0', display: 'flex', fontSize: 'clamp(17px,1.6vw,20px)' }}>
                <input
                  ref={heroAskRef}
                  value={S.draft}
                  onChange={(e) => set({ draft: e.target.value })}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) ask(S.draft); }}
                  aria-label={`Ask iO a question. ${HINT}`}
                  style={{ flex: '1', minWidth: '0', padding: '14px 0', border: '0', outline: '0', background: 'none', font: 'inherit' }}
                />
                {!S.draft && <ScrollingHint text={HINT} />}
              </span>
              <span className="sig-hide-phone" style={{ fontFamily: MONO, fontSize: '11.5px', padding: '3px 7px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '4px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{sc('I')}</span>
              <button type="button" onClick={submitDraft} disabled={busy} className="h-fill" style={{ padding: '15px 26px', border: '0', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '16px', fontWeight: '600', whiteSpace: 'nowrap' }}>
                Ask iO
              </button>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px' }}>
              {QUESTIONS.map((text) => {
                const i = DIAL_QUESTIONS.findIndex(([q]) => q === text);
                const on = S.dq % DIAL_QUESTIONS.length === i;
                return (
                  <button key={text} type="button" onClick={() => ask(text)} onPointerEnter={(e) => { if (e.pointerType === 'mouse') set({ dq: i, dpUntil: Date.now() + 9000 }); }} className="h-accent-ink" style={{ padding: '9px 14px', border: `1px solid ${on ? 'var(--accent)' : 'rgba(var(--line-rgb),.14)'}`, borderRadius: '999px', background: 'rgba(var(--bg-rgb),.6)', fontSize: '14px', lineHeight: '1.35', color: on ? 'var(--ink)' : 'var(--ink3)', textAlign: 'left', transition: 'border-color .3s,color .3s' }}>
                    {text}
                  </button>
                );
              })}
            </div>
            <ContinueReading />
          </div>

          {/* Hover pauses the dial, for a mouse only: a tap on a phone enters but never leaves, which
              left the dial frozen until the reader tapped somewhere else. */}
          <div onPointerEnter={(e) => { if (e.pointerType === 'mouse') set({ dp: true }); }} onPointerLeave={(e) => { if (e.pointerType === 'mouse') set({ dp: false }); }} style={{ minWidth: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', animation: 'isv-rise .7s .12s ease both' }}>
            <div style={{ position: 'relative', width: '100%', maxWidth: '600px', aspectRatio: '540/460' }}>
              <svg viewBox="-70 -30 540 460" aria-hidden="true" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}>
                <defs>
                  <radialGradient id="isvDialGlow">
                    <stop offset="0" style={{ stopColor: 'var(--accent-fill)', stopOpacity: '.14' }} />
                    <stop offset="1" style={{ stopColor: 'var(--accent-fill)', stopOpacity: '0' }} />
                  </radialGradient>
                </defs>
                <circle cx="200" cy="200" r="190" style={{ fill: 'url(#isvDialGlow)' }} />
                <g style={{ transformOrigin: '200px 200px', animation: 'isv-spin 180s linear infinite' }}>
                  <path d={DIAL.ticks} strokeWidth="1.2" style={{ fill: 'none', stroke: 'rgba(var(--line-rgb),.2)' }} />
                </g>
                <circle cx="200" cy="200" r="116" strokeDasharray="2 6" style={{ fill: 'none', stroke: 'rgba(var(--line-rgb),.1)' }} />
                {DIAL.arcs.map((a, i) => <path key={'t' + i} d={a.d} strokeWidth="14" strokeLinecap="round" style={{ fill: 'none', stroke: 'rgba(var(--line-rgb),.13)' }} />)}
                {DIAL.arcs.map((a, i) => <path key={'g' + i} d={a.d} strokeWidth="22" strokeLinecap="round" style={{ fill: 'none', stroke: 'var(--accent-fill)', opacity: i === pi ? 0.55 : 0, transition: 'opacity .6s', filter: 'blur(8px)' }} />)}
                {DIAL.arcs.map((a, i) => <path key={'o' + i} d={a.d} strokeWidth="14" strokeLinecap="round" style={{ fill: 'none', stroke: 'var(--accent)', opacity: i === pi ? 1 : 0, transition: 'opacity .6s' }} />)}
                <g style={{ transformOrigin: '200px 200px', transform: `rotate(${DIAL.arcs[pi].mid.toFixed(1)}deg)`, transition: 'transform 1s cubic-bezier(.34,1.4,.5,1)' }}>
                  <path d="M200 200L300 200" strokeWidth="3" strokeLinecap="round" style={{ stroke: 'var(--accent)' }} />
                  <circle cx="300" cy="200" r="5" style={{ fill: 'var(--accent)' }} />
                </g>
                {DIAL.arcs.map((a, i) => (
                  <Link key={'h' + i} href={partHref(i)} tabIndex={-1} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHoverPart(i); }} onPointerLeave={() => setHoverPart(null)}>
                    <path d={a.d} strokeWidth="34" strokeLinecap="round" style={{ fill: 'none', stroke: 'transparent', pointerEvents: 'stroke', cursor: 'pointer' }} />
                  </Link>
                ))}
                <circle cx="200" cy="200" r="20" strokeWidth="1.5" style={{ fill: 'none', stroke: 'var(--accent)', transformOrigin: '200px 200px', animation: 'isv-ripple 2.6s ease-out infinite' }} />
                <circle cx="200" cy="200" r="20" style={{ fill: 'var(--accent)' }} />
                <circle cx="306.07" cy="306.07" r="7" style={{ fill: 'var(--accent)' }} />
              </svg>
              {DIAL.arcs.map((a, i) => (
                <Link key={'l' + i} href={partHref(i)} aria-label={`Part ${i + 1}, ${DIAL.names[i]}: ${DIAL.chs[i]} chapters`} onPointerEnter={(e) => { if (e.pointerType === 'mouse') setHoverPart(i); }} onPointerLeave={() => setHoverPart(null)} onFocus={() => setHoverPart(i)} onBlur={() => setHoverPart(null)} className="sig-btn" style={{ position: 'absolute', left: `${a.lx}%`, top: `${a.ly}%`, transform: 'translate(-50%,-50%)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '2px', padding: '4px 6px', whiteSpace: 'nowrap', fontFamily: MONO, textAlign: 'center' }}>
                  <span style={{ fontSize: '11px', color: i === pi ? 'var(--accent)' : 'var(--dim)', transition: 'color .5s' }}>{'0' + (i + 1) + ' · ' + DIAL.chs[i] + ' ch'}</span>
                  <span style={{ fontSize: '12px', color: i === pi ? 'var(--ink)' : 'var(--mute)', transition: 'color .5s' }}>{DIAL.names[i]}</span>
                </Link>
              ))}
              <div style={{ position: 'absolute', left: '26%', right: '26%', top: '61%', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', pointerEvents: 'none' }}>
                <span style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--mute)' }}>grounded in part {'0' + (pi + 1)}</span>
                <span style={{ marginTop: '6px', fontSize: 'clamp(22px,2.6vw,30px)', fontWeight: '500', letterSpacing: '-.025em' }}>{DIAL.names[pi]}</span>
                <span style={{ marginTop: '2px', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>{DIAL.chs[pi]} chapters</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', maxWidth: '440px', marginTop: '6px', textAlign: 'center' }}>
              <button type="button" onClick={() => ask(dialQ)} disabled={busy} title="Ask iO this" aria-live="polite" className="h-text-accent" style={{ padding: '0', border: '0', background: 'none', fontSize: '17px', lineHeight: '1.45', color: 'var(--ink2)', textWrap: 'balance' }}>“{dialQ}”</button>
            </div>
          </div>
        </div>
      </section>

      <section style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(48px,6vw,80px) clamp(18px,4vw,56px) 0' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
          <h2 style={{ margin: '0', fontSize: 'clamp(28px,3vw,40px)', fontWeight: '500', letterSpacing: '-.035em' }}>Three ways to start</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', gap: '14px', marginTop: '24px' }}>
          <Link href={hrefFor('assess')} className="sig-btn h-card" style={doorCard}>
            <span style={doorArt}>
              <span style={{ position: 'relative', width: '160px', aspectRatio: '300/236' }}>
                <svg viewBox="0 0 300 236" aria-hidden="true" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}>
                  <path d="M46.1 210.0 A120 120 0 1 1 253.9 210.0" strokeWidth="14" style={{ fill: 'none', stroke: 'rgba(var(--line-rgb),.12)' }} />
                  <path d="M46.1 210.0 A120 120 0 1 1 253.9 210.0" pathLength="100" strokeWidth="14" strokeLinecap="round" style={{ fill: 'none', stroke: 'var(--yellow)', strokeDasharray: '58 100' }} />
                </svg>
                <span style={{ position: 'absolute', left: '0', right: '0', top: '40%', textAlign: 'center', fontSize: '40px', fontWeight: '600', letterSpacing: '-.05em' }}>58</span>
              </span>
            </span>
            <DoorText n="01" meta="2 minutes" title="Score yourself" desc="Answer a few questions about how you run things and see where you stand." />
          </Link>
          <Link href={hrefFor('healthCheck')} className="sig-btn h-card" style={doorCard}>
            <span style={doorArt}>
              <span style={{ display: 'flex', flexDirection: 'column', gap: '10px', width: 'min(240px,80%)' }}>
                {S.clusters.slice(0, 4).map((c) => {
                  const color = bandOf(c.score)[1];
                  return (
                    <span key={c.name} style={{ display: 'grid', gridTemplateColumns: '62px 1fr 26px', gap: '10px', alignItems: 'center', fontFamily: MONO, fontSize: '11px', color: 'var(--ink3)' }}>
                      <span>{c.name}</span>
                      <span style={{ height: '6px', borderRadius: '3px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
                        <span style={{ display: 'block', height: '100%', width: `${Math.max(c.score, 3)}%`, background: color }} />
                      </span>
                      <span style={{ textAlign: 'right', color }}>{c.score}</span>
                    </span>
                  );
                })}
              </span>
            </span>
            <DoorText n="02" meta="RVTools export" title="Connect your estate" desc="Drop in your export and see which clusters to fix first." />
          </Link>
          <Link href={hrefFor('map')} className="sig-btn h-card" style={doorCard}>
            <span style={doorArt}>
              <svg viewBox="0 0 240 120" width="240" height="120" aria-hidden="true" style={{ maxWidth: '85%', overflow: 'visible' }}>
                <path d="M30 30L90 20M90 20L150 40M150 40L210 25M90 20L70 75M70 75L130 95M150 40L130 95M130 95L200 85M30 30L70 75" strokeWidth="1.2" style={{ fill: 'none', stroke: 'rgba(var(--line-rgb),.18)' }} />
                <path d="M30 30L70 75L130 95L200 85" strokeWidth="2" strokeDasharray="5 4" style={{ fill: 'none', stroke: 'var(--accent)' }} />
                <circle cx="30" cy="30" r="6" style={{ fill: 'var(--accent)' }} />
                <circle cx="90" cy="20" r="4" style={{ fill: 'rgba(var(--line-rgb),.35)' }} />
                <circle cx="150" cy="40" r="5" style={{ fill: 'rgba(var(--line-rgb),.35)' }} />
                <circle cx="210" cy="25" r="4" style={{ fill: 'rgba(var(--line-rgb),.35)' }} />
                <circle cx="70" cy="75" r="5" style={{ fill: 'var(--accent)' }} />
                <circle cx="130" cy="95" r="6" style={{ fill: 'var(--accent)' }} />
                <circle cx="200" cy="85" r="5" style={{ fill: 'var(--accent)' }} />
              </svg>
            </span>
            <DoorText n="03" meta={`${CHAPTERS} chapters`} title="Explore the guide map" desc="See how the topics fit together, then pick a chapter." />
          </Link>
        </div>
      </section>

      <section style={{ marginTop: 'clamp(48px,6vw,80px)', borderTop: '1px solid rgba(var(--line-rgb),.06)' }}>
        <div style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(48px,6vw,80px) clamp(18px,4vw,56px) clamp(64px,8vw,96px)' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '16px clamp(24px,4vw,64px)', alignItems: 'end' }}>
            <div>
              <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>Defined good</div>
              <h2 style={{ margin: '14px 0 0', fontSize: 'clamp(28px,3vw,40px)', fontWeight: '500', letterSpacing: '-.035em', lineHeight: '1.1', textWrap: 'balance' }}>Good, in four numbers.</h2>
            </div>
            <p style={{ margin: '0', maxWidth: '560px', fontSize: '16px', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>
              A complaint can only be judged against a level of performance that the team agreed beforehand.
            </p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: ROW_GAP, marginTop: 'clamp(32px,4vw,48px)' }}>
            {PAIRS.map((pair) => (
              <div key={pair[0]} style={{ display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: ROW_GAP }}>
                {pair.map((k) => (
                  <div key={k} style={{ minWidth: '0', display: 'flex', flexDirection: 'column', paddingTop: '18px', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
                    <Link href={SLI[k].read} className="sig-btn h-text-accent" style={{ alignSelf: 'flex-start', padding: '0', border: '0', background: 'none', fontSize: '15px', fontWeight: '500', color: 'var(--ink3)', textAlign: 'left' }}>{SLI[k].name}</Link>
                    <span style={{ marginTop: '10px', fontSize: 'clamp(34px,3.4vw,46px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
                      {THRESHOLDS[k].limit} <span style={{ fontFamily: MONO, fontSize: '13px', letterSpacing: '0', color: 'var(--mute)' }}>{unitLabel(k)}</span>
                    </span>
                    <span style={{ marginTop: '12px', fontSize: '14px', lineHeight: '1.5', color: 'var(--mute)', textWrap: 'pretty' }}>{SLI[k].hint}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 14px', marginTop: 'clamp(32px,4vw,44px)' }}>
            <Link href={hrefFor('score')} className="sig-btn h-fill" style={{ padding: '13px 20px', borderRadius: '10px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600', whiteSpace: 'nowrap' }}>Score a reading on the dial →</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
