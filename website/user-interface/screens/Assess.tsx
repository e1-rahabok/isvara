'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AREAS, METRICS, PERF_READS, SLI, bandOf, fmtValue, scoreOf, unitOf, type Target, hrefFor } from '../frame/model';
import { useSig, type State } from '../frame/store';
import { MONO, NotOfficial } from '../frame/ui';
import { track } from '@/site-logic/telemetry/usage';

// The two-minute self-assessment: four readings (scored on the real curve) and five practice
// questions, folded into one estimate. Performance weighs 40%, practice 60%, as in the design.
const CHOICES: [string, number][] = [['Not yet', 0], ['Partly', 50], ['Yes', 100]];

function scoreAssessment(S: State) {
  const readings = METRICS.map((k) => {
    const m = SLI[k], v = S.ar[k] ?? m.def, score = scoreOf(k, v);
    return { k, m, v, score, color: bandOf(score)[1] };
  });
  const perf = Math.round(readings.reduce((a, r) => a + r.score, 0) / readings.length);
  const pv = AREAS.map((a) => S.ap[a.key] ?? 0);
  const overall = Math.round(0.4 * perf + 0.6 * (pv.reduce((a, b) => a + b, 0) / pv.length));
  return { readings, perf, pv, overall };
}

const scrollTop = () => { try { window.scrollTo({ top: 0, behavior: 'smooth' }); } catch {} };
const primary: React.CSSProperties = { padding: '15px 24px', border: '0', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15.5px', fontWeight: '600', whiteSpace: 'nowrap' };

export function Assess() {
  const { S, set, go, reveal } = useSig();
  const { readings, perf } = scoreAssessment(S);
  const answered = AREAS.filter((a) => S.ap[a.key] != null).length;

  return (
    <main style={{ maxWidth: '1080px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
        <span>Operations Score · self-assessment</span>
        <span>Step {S.step} of 2 · {S.step === 1 ? 'Readings' : 'Practice'}</span>
      </div>
      <div style={{ height: '3px', marginTop: '14px', borderRadius: '2px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${S.step === 1 ? 50 : 100}%`, background: 'var(--accent-fill)', transition: 'width .4s ease' }} />
      </div>

      {S.step === 1 && (
        <>
          <h1 style={{ margin: 'clamp(32px,4vw,56px) 0 0', fontSize: 'clamp(38px,5vw,64px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1' }}>Four readings.</h1>
          <p style={{ margin: '18px 0 0', maxWidth: '640px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>
            Enter a typical peak for each signal. Estimates are fine.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '12px', marginTop: '36px' }}>
            {readings.map((r) => (
              <div key={r.k} style={{ padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                  <span>
                    <span style={{ display: 'block', fontSize: '18px', fontWeight: '500' }}>{r.m.name}</span>
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '6px 10px', borderRadius: '999px', background: 'var(--bg)', fontFamily: MONO, fontSize: '12px', whiteSpace: 'nowrap' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: r.color, transition: 'background .3s' }} />
                    {r.score}/100
                  </span>
                </div>
                <div style={{ marginTop: '18px', fontSize: '34px', fontWeight: '500', letterSpacing: '-.03em', whiteSpace: 'nowrap' }}>
                  {fmtValue(r.k, r.v)} <span style={{ fontFamily: MONO, fontSize: '13px', color: 'var(--mute)' }}>{unitOf(r.k)}</span>
                </div>
                <input type="range" min="0" max={r.m.max} step={r.m.step} value={r.v} aria-label={`${r.m.name} reading`} onChange={(e) => { const x = parseFloat(e.target.value); set((s) => ({ ar: { ...s.ar, [r.k]: x } })); }} style={{ marginTop: '10px' }} />
                <div style={{ marginTop: '8px', fontSize: '13.5px', lineHeight: '1.5', color: 'var(--mute)' }}>{r.m.hint}</div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'space-between', alignItems: 'center', marginTop: '28px' }}>
            <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>Performance so far: <span style={{ color: bandOf(perf)[1] }}>{perf}/100</span></span>
            <button type="button" onClick={() => { set({ step: 2 }); scrollTop(); }} className="h-fill" style={primary}>Next: five questions →</button>
          </div>
          <NotOfficial style={{ marginTop: '20px' }} />
        </>
      )}

      {S.step === 2 && (
        <>
          <h1 style={{ margin: 'clamp(32px,4vw,56px) 0 0', fontSize: 'clamp(38px,5vw,64px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1' }}>Five questions.</h1>
          <p style={{ margin: '18px 0 0', maxWidth: '640px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>Answer for how you run the platform today. Leave out how you plan to run it.</p>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: '32px', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
            {AREAS.map((a, i) => (
              <div key={a.key} style={{ display: 'flex', flexWrap: 'wrap', gap: '16px 32px', alignItems: 'center', padding: '22px 0', borderBottom: '1px solid rgba(var(--line-rgb),.1)' }}>
                <div style={{ flex: '1 1 380px', minWidth: '0' }}>
                  <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>{'0' + (i + 1)} · {a.area}</span>
                  <span style={{ display: 'block', marginTop: '8px', fontSize: '18px', lineHeight: '1.45' }}>{a.q}</span>
                </div>
                <div role="radiogroup" aria-label={a.q} style={{ display: 'flex', gap: '4px', padding: '4px', borderRadius: '9px', background: 'var(--bg)', border: '1px solid rgba(var(--line-rgb),.1)' }}>
                  {CHOICES.map(([label, v]) => {
                    const on = S.ap[a.key] === v;
                    const pick = () => set((s) => ({ ap: { ...s.ap, [a.key]: v } }));
                    return on ? (
                      <button key={label} type="button" role="radio" aria-checked="true" onClick={pick} style={{ padding: '10px 16px', border: '0', borderRadius: '6px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '14px', fontWeight: '600', whiteSpace: 'nowrap' }}>{label}</button>
                    ) : (
                      <button key={label} type="button" role="radio" aria-checked="false" onClick={pick} className="h-chip" style={{ padding: '10px 16px', border: '0', borderRadius: '6px', background: 'none', color: 'var(--ink3)', fontSize: '14px', whiteSpace: 'nowrap' }}>{label}</button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', justifyContent: 'space-between', alignItems: 'center', marginTop: '28px' }}>
            <button type="button" onClick={() => { set({ step: 1 }); scrollTop(); }} style={{ padding: '15px 24px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '9px', background: 'none', fontSize: '15.5px', fontWeight: '500', whiteSpace: 'nowrap' }}>← Readings</button>
            <span style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
              <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{answered} of 5 answered{answered < 5 ? ' · blanks count as Not yet' : ''}</span>
              <button type="button" onClick={() => { track('assess', 'complete'); go('result'); reveal(); }} className="h-fill" style={primary}>See my score →</button>
            </span>
          </div>
        </>
      )}
    </main>
  );
}

// A result travels in its own URL (/result?r=22.6.14.0.21-02): the four readings, then
// one digit per practice answer (0 Not yet, 1 Partly, 2 Yes, - unanswered), so a shared link
// rebuilds the same card with nothing stored anywhere.
function encodeResult(S: State) {
  const r = METRICS.map((k) => { const v = S.ar[k] ?? SLI[k].def; return String(SLI[k].step < 1 ? Math.round(v * 10) : Math.round(v)); });
  return r.join('.') + '.' + AREAS.map((a) => (S.ap[a.key] == null ? '-' : String(S.ap[a.key] / 50))).join('');
}
function decodeResult(code: string): Pick<State, 'ar' | 'ap'> | null {
  const parts = code.split('.');
  if (parts.length !== METRICS.length + 1) return null;
  const ar: State['ar'] = {};
  for (const [i, k] of METRICS.entries()) {
    const n = Number(parts[i]);
    if (!Number.isFinite(n) || n < 0) return null;
    ar[k] = Math.min(SLI[k].max, SLI[k].step < 1 ? n / 10 : n);
  }
  const ap: State['ap'] = {};
  AREAS.forEach((a, i) => { const c = parts[METRICS.length][i]; if (c === '0' || c === '1' || c === '2') ap[a.key] = Number(c) * 50; });
  return { ar, ap };
}

const ez = (x: number) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
const BAND_ARCS: [string, string][] = [
  ['M44.8 207.8 A120 120 0 0 1 44.8 92.2', 'var(--red)'], ['M47.4 87.8 A120 120 0 0 1 147.5 30.0', 'var(--orange)'],
  ['M152.5 30.0 A120 120 0 0 1 252.6 87.8', 'var(--yellow)'], ['M255.2 92.2 A120 120 0 0 1 255.2 207.8', 'var(--green)'],
];
const TICKS = 'M58.2 203L65.1 199M49.2 182.8L53 181.5M44.6 161.1L48.6 160.7M44.6 138.9L48.6 139.3M49.2 117.2L53 118.5M58.2 97L65.1 101M71.2 79.1L74.2 81.7M87.7 64.2L90 67.5M106.9 53.2L108.5 56.8M128 46.3L128.8 50.2M150 44L150 52M172 46.3L171.2 50.2M193.1 53.2L191.5 56.8M212.3 64.2L210 67.5M228.8 79.1L225.8 81.7M241.8 97L234.9 101M250.8 117.2L247 118.5M255.4 138.9L251.4 139.3M255.4 161.1L251.4 160.7M250.8 182.8L247 181.5M241.8 203L234.9 199';

/** The 300x236 score gauge shared by the result card and the dial: four faint bands, the score arc,
 *  ticks and a knob riding the arc. */
export function ScoreGauge({ score, color, transition }: { score: number; color: string; transition: string }) {
  return (
    <svg viewBox="0 0 300 236" aria-hidden="true" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}>
      {BAND_ARCS.map(([d, c]) => <path key={d} d={d} strokeWidth="10" opacity=".2" style={{ stroke: c, fill: 'none' }} />)}
      <path d="M46.1 210.0 A120 120 0 1 1 253.9 210.0" pathLength="100" strokeWidth="10" style={{ stroke: color, fill: 'none', strokeDasharray: `${Math.max(score, 0.01)} 100`, transition: `stroke-dasharray ${transition},stroke .3s` }} />
      <path d={TICKS} strokeWidth="1.4" style={{ stroke: 'rgba(var(--line-rgb),.28)' }} />
      <g style={{ transformOrigin: '150px 150px', transform: `rotate(${(score * 2.4).toFixed(1)}deg)`, transition: `transform ${transition}` }}>
        <circle cx="46.1" cy="210" r="9" strokeWidth="3" style={{ fill: 'var(--card-b)', stroke: color }} />
      </g>
    </svg>
  );
}

export function Result() {
  const { S, set, go, copy } = useSig();
  const [origin, setOrigin] = useState('');
  // A shared link (?r=...) restores the readings and answers it was made from.
  useEffect(() => {
    setOrigin(window.location.origin);
    const code = new URLSearchParams(window.location.search).get('r');
    const restored = code ? decodeResult(code) : null;
    if (restored) set({ ...restored, step: 2 });
  }, [set]);
  const { perf, pv, overall } = scoreAssessment(S);
  const rv = S.rv;
  const shown = Math.round(overall * ez(rv / 0.8));
  const [band, color] = bandOf(overall);
  const areas: { area: string; val: number; reads: [string, Target][] }[] = [
    { area: 'Performance', val: perf, reads: PERF_READS },
    ...AREAS.map((a, i) => ({ area: a.area, val: pv[i], reads: a.reads })),
  ];
  const weakest = areas.slice().sort((a, b) => a.val - b.val)[0];
  const path = areas.slice().sort((a, b) => a.val - b.val).slice(0, 2)
    .flatMap((a) => a.reads.map(([title, to]) => ({ title, to, kind: title.startsWith('Tool') ? 'Tool' : 'Read', why: `For ${a.area} · scored ${a.val}` })));
  const shareUrl = `${origin}/result?r=${encodeResult(S)}`;
  const headline = overall >= 75 ? 'In good shape. Now prove it with measured data.' : overall >= 50 ? 'Solid, with one area holding you back.' : 'Start by defining what good looks like.';

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,440px),1fr))', gap: 'clamp(32px,5vw,72px)', alignItems: 'start' }}>
        <div style={{ minWidth: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '100%', maxWidth: '480px', boxSizing: 'border-box', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '20px', background: 'linear-gradient(160deg,var(--card-a),var(--card-b))', boxShadow: '0 50px 100px -40px rgba(var(--shadow-rgb),calc(.85 * var(--shadow-k)))', padding: '26px', animation: 'isv-rise .5s ease both' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '8px', whiteSpace: 'nowrap' }}>
                <svg viewBox="0 0 100 100" width="18" height="18" aria-hidden="true" style={{ display: 'block', flex: 'none', fill: 'none' }}>
                  <path d="M26.67,73.33 A33,33 0 1 1 73.33,73.33" strokeWidth="7.5" strokeLinecap="round" style={{ stroke: 'var(--accent)' }} />
                  <circle cx="73.33" cy="73.33" r="4.4" style={{ fill: 'var(--accent)' }} />
                  <circle cx="50" cy="50" r="8.5" style={{ fill: 'var(--accent)' }} />
                </svg>
                isvara · Operations Score
              </span>
              <span style={{ padding: '2px 8px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '999px' }}>estimate</span>
            </div>
            <div style={{ position: 'relative', width: '100%', maxWidth: '300px', aspectRatio: '300/236', margin: '18px auto 0' }}>
              <ScoreGauge score={shown} color={color} transition=".7s cubic-bezier(.2,.8,.2,1)" />
              <div style={{ position: 'absolute', left: '0', right: '0', top: '38%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                  <span style={{ fontSize: 'clamp(60px,7vw,88px)', fontWeight: '500', letterSpacing: '-.05em', lineHeight: '.9', fontVariantNumeric: 'tabular-nums' }}>{shown}</span>
                  <span style={{ fontFamily: MONO, fontSize: '14px', color: 'var(--mute)' }}>/100</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginTop: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: color }} />
                  {band} band
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '24px' }}>
              {areas.map((a, i) => {
                const k = ez((rv - 0.2 - i * 0.07) / 0.5);
                return (
                  <div key={a.area} style={{ display: 'grid', gridTemplateColumns: '110px minmax(0,1fr) 30px', gap: '12px', alignItems: 'center', fontSize: '13px' }}>
                    <span style={{ color: a === weakest ? 'var(--red)' : 'var(--ink3)' }}>{a.area}</span>
                    <span style={{ height: '6px', borderRadius: '3px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
                      <span style={{ display: 'block', height: '100%', width: `${Math.max(a.val, 2) * k}%`, background: bandOf(a.val)[1], transition: 'width .6s ease' }} />
                    </span>
                    <span style={{ fontFamily: MONO, fontSize: '12px', textAlign: 'right' }}>{Math.round(a.val * k)}</span>
                  </div>
                );
              })}
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '10px', marginTop: '20px', paddingTop: '14px', borderTop: '1px solid rgba(var(--line-rgb),.08)', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' }}>
              <span style={{ minWidth: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{shareUrl.replace(/^https?:\/\//, '')}</span>
              <span>Weakest: <span style={{ color: 'var(--red)' }}>{weakest.area}</span></span>
            </div>
            <NotOfficial style={{ marginTop: '10px', fontSize: '11px' }} />
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', justifyContent: 'center' }}>
            <button type="button" onClick={() => copy('share', shareUrl)} className="h-accent" style={{ padding: '11px 18px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '8px', background: 'none', fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap' }}>
              {S.copied === 'share' ? 'Link copied ✓' : 'Copy share link'}
            </button>
            <button type="button" onClick={() => { set({ step: 1 }); go('assess'); }} style={{ padding: '11px 18px', border: '0', borderRadius: '8px', background: 'rgba(var(--line-rgb),.07)', fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap' }}>Retake</button>
          </div>
        </div>
        <div style={{ minWidth: '0' }}>
          <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)' }}>Your result</div>
          <h1 style={{ margin: '16px 0 0', fontSize: 'clamp(38px,5vw,64px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1', textWrap: 'balance' }}>{headline}</h1>
          <p style={{ margin: '18px 0 0', maxWidth: '640px', fontSize: 'clamp(16px,1.4vw,18px)', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>
            Your weakest area is <span style={{ color: 'var(--ink)' }}>{weakest.area}</span>. This is the shortest path through the guide to lift it.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', marginTop: '32px', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
            {path.map((p, i) => (
              <Link key={p.title + i} href={hrefFor(p.to)} className="sig-btn h-panel" style={{ display: 'grid', gridTemplateColumns: '40px minmax(0,1fr) auto', gap: '16px', alignItems: 'center', padding: '18px 6px', border: '0', borderBottom: '1px solid rgba(var(--line-rgb),.1)', background: 'none', textAlign: 'left' }}>
                <span style={{ fontFamily: MONO, fontSize: '12.5px', color: 'var(--accent)' }}>{'0' + (i + 1)}</span>
                <span style={{ minWidth: '0' }}>
                  <span style={{ display: 'block', fontSize: '17px', fontWeight: '500' }}>{p.title}</span>
                  <span style={{ display: 'block', marginTop: '4px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{p.why}</span>
                </span>
                <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)', whiteSpace: 'nowrap' }}>{p.kind} →</span>
              </Link>
            ))}
          </div>
          <Link href={hrefFor('healthCheck')} className="sig-btn h-tint10" style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center', width: '100%', marginTop: '24px', padding: '22px', border: '1px solid color-mix(in oklch, var(--accent-fill) 40%, transparent)', borderRadius: '14px', background: 'color-mix(in oklch, var(--accent-fill) 6%, transparent)', textAlign: 'left' }}>
            <span style={{ flex: '1 1 280px' }}>
              <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>Next</span>
              <span style={{ display: 'block', marginTop: '6px', fontSize: '19px', fontWeight: '500' }}>Replace the estimates with measured data</span>
              <span style={{ display: 'block', marginTop: '6px', fontSize: '14.5px', color: 'var(--mute)' }}>Check every cluster from an RVTools export, with live counters from VCF Operations.</span>
            </span>
            <span style={{ fontSize: '14px', fontWeight: '600', color: 'var(--accent)', whiteSpace: 'nowrap' }}>Connect your estate →</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
