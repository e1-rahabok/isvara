'use client';

import { useMemo, useState } from 'react';
import { fmt } from '@/site-logic/calculators/format';
import { READS, TECHDOCS, computeFailover, failoverMarkdown, failoverPdf, failoverSeed, hostTiles, postPct, verdictFor } from '@/site-logic/calculators/failoverCapacity';
import { MONO } from '../frame/ui';
import { Actions, AskButton, CopyButton, Cites, PdfButton, Columns, Docs, Instrument, Kicker, Note, NumberRow, Panel, Segmented, SliderRow, Stack, StatGrid, TONE, ToolScreen, Verdict, bandTone } from './kit';

// Tool 08 in the Signal design. Same maths as /tools/failover-capacity (site-logic/calculators/failoverCapacity),
// laid out as the dial is: the verdict is the instrument, the cluster drives it.

const pctText = (p: number) => (p > 400 ? '>400' : fmt.num(p, 0));

/** The cluster as tiles, the tolerated failures struck out in red. */
function HostGrid({ n, f }: { n: number; f: number }) {
  const { tileCount, perTile, failedTiles } = hostTiles(n, f);
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(8, tileCount)}, minmax(0,1fr))`, gap: '6px' }}>
        {Array.from({ length: tileCount }, (_, i) => {
          const failed = i >= tileCount - failedTiles;
          return (
            <div key={i} aria-hidden style={{ position: 'relative', aspectRatio: '1.3', borderRadius: '7px', border: `1px solid ${failed ? 'color-mix(in oklch, var(--red) 70%, transparent)' : 'rgba(var(--line-rgb),.14)'}`, background: failed ? 'color-mix(in oklch, var(--red) 12%, transparent)' : 'var(--bg)', transition: 'background .25s, border-color .25s' }}>
              <span style={{ position: 'absolute', left: '6px', top: '6px', width: '5px', height: '5px', borderRadius: '50%', background: failed ? 'var(--red)' : 'var(--green)' }} />
              {failed && (
                <svg viewBox="0 0 24 24" style={{ position: 'absolute', inset: '24%', color: 'var(--red)' }} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
              )}
            </div>
          );
        })}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '10px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
        <span>{n} hosts · lose {f}</span>
        {n > 32 && <span>each tile ≈ {fmt.num(perTile, 1)} hosts</span>}
      </div>
    </div>
  );
}

/** One resource: today (consumed, with the HA reserve hatched on the right), then the survivors. */
function Bars({ label, unit, total, reserved, consumed, surviving }: { label: string; unit: string; total: number; reserved: number; consumed: number; surviving: number }) {
  const pct = (x: number) => `${Math.min(100, Math.max(0, (x / total) * 100))}%`;
  const post = postPct(consumed, surviving);
  const tone = TONE[bandTone(verdictFor(post).band)];
  const track: React.CSSProperties = { position: 'relative', height: '12px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.07)', overflow: 'hidden' };
  return (
    <div style={{ padding: '16px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
        <span style={{ fontSize: '16px', fontWeight: 600 }}>{label}</span>
        <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{fmt.num(consumed, 0)} of {fmt.num(total, 0)} {unit} used</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '64px minmax(0,1fr)', gap: '8px 12px', alignItems: 'center', marginTop: '12px' }}>
        <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>today</span>
        <div style={track}>
          <span style={{ position: 'absolute', inset: '0 auto 0 0', width: pct(consumed), borderRadius: '999px', background: 'var(--accent-fill)' }} />
          <span title="HA admission-control reserve" style={{ position: 'absolute', inset: '0 0 0 auto', width: pct(reserved), background: 'repeating-linear-gradient(135deg, color-mix(in oklch, var(--red) 55%, transparent) 0 4px, transparent 4px 8px)', borderLeft: '2px solid var(--red)' }} />
        </div>
        <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>after</span>
        <div style={{ ...track, width: pct(surviving) }}>
          <span style={{ position: 'absolute', inset: '0 auto 0 0', width: `${Math.min(100, post)}%`, borderRadius: '999px', background: tone }} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '8px', paddingLeft: '76px', fontFamily: MONO, fontSize: '11.5px' }}>
        <span style={{ color: 'var(--red)' }}>reserve {fmt.num(reserved, 0)} {unit}</span>
        <span style={{ color: tone, fontWeight: 600 }}>{pctText(post)}% of survivors</span>
      </div>
    </div>
  );
}

export default function FailoverCapacity() {
  const [hosts, setHosts] = useState(8);
  const [ftt, setFtt] = useState(1);
  const [coresPerHost, setCoresPerHost] = useState(48);
  const [ghzPerCore, setGhzPerCore] = useState(2.6);
  const [ramPerHost, setRamPerHost] = useState(1024);
  const [cpuUtil, setCpuUtil] = useState(55);
  const [ramUtil, setRamUtil] = useState(70);
  const m = useMemo(() => computeFailover({ hosts, ftt, coresPerHost, ghzPerCore, ramPerHost, cpuUtil, ramUtil }), [hosts, ftt, coresPerHost, ghzPerCore, ramPerHost, cpuUtil, ramUtil]);
  const tone = bandTone(m.verdict.band);
  const fttOptions = [1, 2, 3, 4].filter((k) => k <= m.n - 1).map((k) => ({ value: String(k), label: `N+${k}` }));

  return (
    <ToolScreen
      notOfficial
      no="08" name="Failover Capacity"
      title="Lose a host at peak."
      lede="Size the cluster, set the host failures it must survive, and see what is left."
      aside={
        <Instrument>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
            <Kicker>N+{m.f} verdict</Kicker>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12.5px', color: TONE[tone] }}>
              <span style={{ width: '9px', height: '9px', borderRadius: '2px', background: TONE[tone] }} />{m.verdict.word}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '18px' }}>
            <span style={{ fontSize: 'clamp(64px,8vw,104px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.9, color: TONE[tone], fontVariantNumeric: 'tabular-nums' }}>{pctText(m.worstPost)}</span>
            <span style={{ fontFamily: MONO, fontSize: '15px', color: 'var(--mute)' }}>%</span>
          </div>
          <div style={{ marginTop: '10px', fontSize: '15px', color: 'var(--ink3)' }}>
            {m.worstResource === 'CPU' ? 'CPU' : 'Memory'} on the survivors after losing {m.f} of {m.n} hosts
          </div>
          <div style={{ marginTop: '24px' }}><HostGrid n={m.n} f={m.f} /></div>
        </Instrument>
      }
    >
      <Columns min={420}>
        <Panel title="The cluster" note="peak load, per cluster">
          <div style={{ marginBottom: '8px' }}>
            <Kicker>Host failures to tolerate</Kicker>
            <div style={{ marginTop: '10px' }}>
              <Segmented label="Host failures to tolerate" options={fttOptions} value={String(m.f)} onChange={(v) => setFtt(Number(v))} />
            </div>
          </div>
          <NumberRow label="Hosts in the cluster" value={hosts} onChange={setHosts} min={2} max={64} unit="hosts" />
          <NumberRow label="Cores per host" value={coresPerHost} onChange={setCoresPerHost} min={8} max={128} step={4} unit="cores" />
          <NumberRow label="Clock per core" value={ghzPerCore} onChange={setGhzPerCore} min={1.5} max={4} step={0.1} unit="GHz" />
          <NumberRow label="RAM per host" value={ramPerHost} onChange={setRamPerHost} min={128} max={4096} step={128} unit="GB" />
          <SliderRow label="Peak CPU consumed" value={cpuUtil} onChange={setCpuUtil} min={0} max={100} unit="%" />
          <SliderRow label="Peak RAM consumed" value={ramUtil} onChange={setRamUtil} min={0} max={100} unit="%" />
        </Panel>

        <Stack>
          <Panel title="When it happens" note="hatched: HA reserve">
            <Bars label="CPU" unit="GHz" total={m.cpuTotal} reserved={m.cpuReserved} consumed={m.cpuConsumed} surviving={m.cpuSurviving} />
            <Bars label="Memory" unit="GB" total={m.ramTotal} reserved={m.ramReserved} consumed={m.ramConsumed} surviving={m.ramSurviving} />
            <div style={{ marginTop: '18px' }}>
              <Verdict tone={tone} title={<>N+{m.f}: {m.verdict.word}.</>}>
                Losing {m.f} of {m.n} hosts leaves the {m.worstResource} of the survivors at <b style={{ color: TONE[tone] }}>{pctText(m.worstPost)}%</b>: {m.verdict.note}.
              </Verdict>
            </div>
            {m.acBreach && (
              <Note style={{ marginTop: '12px', paddingLeft: '12px', borderLeft: '2px solid var(--yellow)', fontSize: '13.5px' }}>
                Peak consumption already eats into the admission-control reserve ({fmt.num(m.reserveFrac * 100, 0)}% with the default percentage policy). HA would block new reservations at this level, and reserved-but-unprotected load is exactly what fails to restart.
              </Note>
            )}
          </Panel>

          <StatGrid items={[
            // Floor, not round: a ceiling you may sit at (8 hosts tolerating 1 is 78.75, so 78).
            { label: 'Stay at or below', value: Math.floor(m.maxGreenUtil), unit: '%', tone: 'green', sub: `of the full cluster to stay green after ${m.f} failure${m.f > 1 ? 's' : ''}` },
            { label: 'HA reserve', value: fmt.num(m.reserveFrac * 100, 0), unit: '%', sub: `${m.f}/${m.n}, the default cluster resource percentage` },
            { label: 'Survivors', value: m.n - m.f, unit: 'hosts', sub: `${fmt.num(m.cpuSurviving, 0)} GHz · ${fmt.num(m.ramSurviving, 0)} GB` },
          ]} />
          <Note style={{ fontSize: '13px' }}>
            Green means the survivors run at or below 90%. Slot policy and dedicated failover hosts reserve differently from the percentage policy modelled here.
          </Note>
          <Actions>
            <AskButton primary seed={failoverSeed(m, cpuUtil, ramUtil)} label="Ask about this cluster" />
            <CopyButton text={failoverMarkdown(m, cpuUtil, ramUtil)} label="Copy as Markdown" />
            <PdfButton get={() => failoverPdf(m, cpuUtil, ramUtil)} label="Print the result" />
          </Actions>
        </Stack>
      </Columns>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <Panel title="In the guide" note="the book on HA">
            <Note>The book reads availability at the provider layer from the vSphere Availability dashboard, which assumes an N+1 design, and recommends enabling HA admission control.</Note>
            <div style={{ marginTop: '16px' }}><Cites links={READS} label="Open the chapter" /></div>
          </Panel>
          <Docs links={TECHDOCS} />
        </Columns>
      </div>
    </ToolScreen>
  );
}
