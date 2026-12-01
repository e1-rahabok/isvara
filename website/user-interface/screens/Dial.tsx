'use client';

import Link from 'next/link';
import { METRICS, SLI, bandLimits, bandOf, fmtValue, scoreOf, unitOf, hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { MONO, NotOfficial } from '../frame/ui';
import { ScoreGauge } from './Assess';

// The dial: one measured signal against its service-level indicator, on site-logic/calculators/opsScore's curve (the
// same function iO's tool and the MCP server's ops_score run).
const LEGEND: [string, string, string][] = [['Green', '75-100', 'var(--green)'], ['Yellow', '50-74', 'var(--yellow)'], ['Orange', '25-49', 'var(--orange)'], ['Red', '0-24', 'var(--red)']];

export function Dial() {
  const { S, set, ask, busy } = useSig();
  const metric = S.metric;
  const m = SLI[metric];
  const value = S.values[metric] ?? m.def;
  const valueStr = fmtValue(metric, value);
  const score = scoreOf(metric, value);
  const [band, bandColor] = bandOf(score);
  const limits = bandLimits(metric);

  return (
    <main style={{ maxWidth: '1360px', margin: '0 auto', padding: 'clamp(40px,6vw,80px) clamp(18px,4vw,56px) clamp(64px,8vw,104px)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
        <Link href={hrefFor('tools')} className="sig-btn h-ink" style={{ padding: '0', border: '0', background: 'none', color: 'var(--mute)' }}>Tools</Link>
        <span>/</span>
        <span style={{ color: 'var(--ink)' }}>03 · Operations Score</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,460px),1fr))', gap: 'clamp(32px,5vw,72px)', marginTop: '28px', alignItems: 'start' }}>
        <div>
          <h1 style={{ margin: '0', fontSize: 'clamp(42px,5.5vw,72px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1' }}>The dial.</h1>
          <p style={{ margin: '20px 0 0', maxWidth: '520px', fontSize: '17px', lineHeight: '1.6', color: 'var(--mute)', textWrap: 'pretty' }}>
            Score a measured signal against its service-level indicator.
          </p>
          <div style={{ marginTop: '36px', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
            {LEGEND.map(([name, range, color], i) => (
              <div key={name} style={{ display: 'grid', gridTemplateColumns: '14px minmax(0,1fr) auto', gap: '14px', alignItems: 'center', padding: '16px 4px', borderBottom: '1px solid rgba(var(--line-rgb),.08)', background: band === name.toLowerCase() ? 'rgba(var(--line-rgb),.04)' : 'transparent' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '3px', background: color }} />
                <span style={{ fontSize: '16px' }}>{name} <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{range}</span></span>
                <span style={{ fontFamily: MONO, fontSize: '13px', color: 'var(--ink3)' }}>{limits[i]}</span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '18px', background: 'linear-gradient(180deg,var(--card-a),var(--card-b))', padding: 'clamp(20px,3vw,36px)' }}>
          <div role="tablist" aria-label="Signal" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(120px,1fr))', gap: '4px', padding: '4px', borderRadius: '9px', background: 'var(--bg)', border: '1px solid rgba(var(--line-rgb),.07)' }}>
            {METRICS.map((k) => k === metric ? (
              <button key={k} type="button" role="tab" aria-selected="true" onClick={() => set({ metric: k })} style={{ padding: '10px 4px', border: '0', borderRadius: '6px', background: 'var(--raised)', color: 'var(--ink)', fontFamily: MONO, fontSize: '12px' }}>{SLI[k].name}</button>
            ) : (
              <button key={k} type="button" role="tab" aria-selected="false" onClick={() => set({ metric: k })} className="h-ink" style={{ padding: '10px 4px', border: '0', borderRadius: '6px', background: 'none', color: 'var(--mute)', fontFamily: MONO, fontSize: '12px' }}>{SLI[k].name}</button>
            ))}
          </div>
          <div style={{ position: 'relative', width: '100%', maxWidth: '420px', aspectRatio: '300/236', margin: '32px auto 0' }}>
            <ScoreGauge score={score} color={bandColor} transition=".55s cubic-bezier(.2,.8,.2,1)" />
            <svg viewBox="0 0 300 236" aria-hidden="true" style={{ position: 'absolute', inset: '0', width: '100%', height: '100%', overflow: 'visible' }}>
              <text x="46" y="234" fontFamily={MONO} fontSize="11" textAnchor="middle" style={{ fill: 'var(--dim)' }}>0</text>
              <text x="254" y="234" fontFamily={MONO} fontSize="11" textAnchor="middle" style={{ fill: 'var(--dim)' }}>100</text>
            </svg>
            <div style={{ position: 'absolute', left: '0', right: '0', top: '37%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <span style={{ fontSize: 'clamp(68px,9vw,112px)', fontWeight: '500', letterSpacing: '-.05em', lineHeight: '.9', fontVariantNumeric: 'tabular-nums' }}>{score}</span>
                <span style={{ fontFamily: MONO, fontSize: '15px', color: 'var(--mute)' }}>/100</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '7px', marginTop: '14px', fontFamily: MONO, fontSize: '13px', color: 'var(--ink3)' }}>
                <span style={{ width: '9px', height: '9px', borderRadius: '2px', background: bandColor }} />
                {band} band
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '28px', fontFamily: MONO, fontSize: '13px', color: 'var(--mute)' }}>
            <span>{m.name}</span>
            <span style={{ fontSize: '26px', color: 'var(--ink)', whiteSpace: 'nowrap' }}>{valueStr} <span style={{ fontSize: '13px', color: 'var(--mute)' }}>{unitOf(metric)}</span></span>
          </div>
          <input type="range" min="0" max={m.max} step={m.step} value={value} aria-label={`${m.name} reading`} onChange={(e) => { const v = parseFloat(e.target.value); set((s) => ({ values: { ...s.values, [metric]: v } })); }} style={{ margin: '14px 0 0' }} />
          <button type="button" onClick={() => ask(`My ${m.name.toLowerCase()} reads ${valueStr} ${unitOf(metric)}, a ${band} band score of ${score}. What should I check next?`)} disabled={busy} className="h-fill" style={{ width: '100%', marginTop: '22px', padding: '14px', border: '0', borderRadius: '8px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600' }}>
            Ask iO what to check next
          </button>
          <NotOfficial style={{ marginTop: '12px', textAlign: 'center', textWrap: 'balance' }} />
        </div>
      </div>
    </main>
  );
}
