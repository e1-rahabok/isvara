'use client';

import { Fragment, useMemo, useState } from 'react';
import { fmt } from '@/site-logic/calculators/format';
import { READS, TECHDOCS, computeFailover, failoverMarkdown, failoverPdf, failoverSeed, hostTiles, postPct, verdictFor } from '@/site-logic/calculators/failoverCapacity';
import { MONO } from '../frame/ui';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { Actions, AskButton, CopyButton, Cites, PdfButton, Columns, Docs, Instrument, Kicker, Note, NumberRow, Panel, Segmented, SliderRow, Stack, StatGrid, TONE, ToolScreen, Verdict, bandTone } from './kit';

// Tool 08 in the Signal design. Same maths as /tools/failover-capacity (site-logic/calculators/failoverCapacity),
// laid out as the dial is: the verdict is the instrument, the cluster drives it.

const N_PLUS = 'N+';
/** A wording entry read with each {name} filled as [name], then swapped for a piece of the page. */
const rich = (text: string, parts: Record<string, React.ReactNode>) =>
  text.split(/(\[\w+\])/).map((p, i) => <Fragment key={i}>{parts[p.slice(1, -1)] ?? p}</Fragment>);
const pctText = (p: number) => (p > 400 ? '>400' : fmt.num(p, 0));

/** The cluster as tiles, the tolerated failures struck out in red. */
function HostGrid({ n, f }: { n: number; f: number }) {
  const wording = useWording();
  const { tileCount, perTile, failedTiles } = hostTiles(n, f);
  const perTileText = fmt.num(perTile, 1);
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
        <span>{wording('tool-failover-capacity', 'grid-summary', { hosts: n, failures: f })}</span>
        {n > 32 && <span>{wording('tool-failover-capacity', 'grid-tile', { hosts: perTileText })}</span>}
      </div>
    </div>
  );
}

/** One resource: today (consumed, with the HA reserve hatched on the right), then the survivors. */
function Bars({ label, unit, total, reserved, consumed, surviving }: { label: string; unit: string; total: number; reserved: number; consumed: number; surviving: number }) {
  const wording = useWording();
  const pct = (x: number) => `${Math.min(100, Math.max(0, (x / total) * 100))}%`;
  const post = postPct(consumed, surviving);
  const usedText = fmt.num(consumed, 0);
  const totalText = fmt.num(total, 0);
  const reservedText = fmt.num(reserved, 0);
  const tone = TONE[bandTone(verdictFor(post).band)];
  const track: React.CSSProperties = { position: 'relative', height: '12px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.07)', overflow: 'hidden' };
  return (
    <div style={{ padding: '16px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
        <span style={{ fontSize: '16px', fontWeight: 600 }}>{label}</span>
        <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{wording('tool-failover-capacity', 'bar-used', { used: usedText, total: totalText, unit })}</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '64px minmax(0,1fr)', gap: '8px 12px', alignItems: 'center', marginTop: '12px' }}>
        <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{wording('tool-failover-capacity', 'bar-today')}</span>
        <div style={track}>
          <span style={{ position: 'absolute', inset: '0 auto 0 0', width: pct(consumed), borderRadius: '999px', background: 'var(--accent-fill)' }} />
          <span title={wording('tool-failover-capacity', 'bar-reserve-title')} style={{ position: 'absolute', inset: '0 0 0 auto', width: pct(reserved), background: 'repeating-linear-gradient(135deg, color-mix(in oklch, var(--red) 55%, transparent) 0 4px, transparent 4px 8px)', borderLeft: '2px solid var(--red)' }} />
        </div>
        <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{wording('tool-failover-capacity', 'bar-after')}</span>
        <div style={{ ...track, width: pct(surviving) }}>
          <span style={{ position: 'absolute', inset: '0 auto 0 0', width: `${Math.min(100, post)}%`, borderRadius: '999px', background: tone }} />
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', marginTop: '8px', paddingLeft: '76px', fontFamily: MONO, fontSize: '11.5px' }}>
        <span style={{ color: 'var(--red)' }}>{wording('tool-failover-capacity', 'bar-reserve', { reserve: reservedText, unit })}</span>
        <span style={{ color: tone, fontWeight: 600 }}>{wording('tool-failover-capacity', 'bar-survivors', { pct: pctText(post) })}</span>
      </div>
    </div>
  );
}

export default function FailoverCapacity() {
  const wording = useWording();
  const [hosts, setHosts] = useState(8);
  const [ftt, setFtt] = useState(1);
  const [coresPerHost, setCoresPerHost] = useState(48);
  const [ghzPerCore, setGhzPerCore] = useState(2.6);
  const [ramPerHost, setRamPerHost] = useState(1024);
  const [cpuUtil, setCpuUtil] = useState(55);
  const [ramUtil, setRamUtil] = useState(70);
  const m = useMemo(() => computeFailover({ hosts, ftt, coresPerHost, ghzPerCore, ramPerHost, cpuUtil, ramUtil }), [hosts, ftt, coresPerHost, ghzPerCore, ramPerHost, cpuUtil, ramUtil]);
  const tone = bandTone(m.verdict.band);
  const resourceInline = m.worstResource === 'CPU' ? wording('tool-failover-capacity', 'resource-cpu') : wording('tool-failover-capacity', 'resource-memory-inline');
  const reservePct = fmt.num(m.reserveFrac * 100, 0);
  const survivingGhz = fmt.num(m.cpuSurviving, 0);
  const survivingGb = fmt.num(m.ramSurviving, 0);
  const resourceName = m.worstResource === 'CPU' ? wording('tool-failover-capacity', 'resource-cpu') : wording('tool-failover-capacity', 'resource-memory');
  const fttOptions = [1, 2, 3, 4].filter((k) => k <= m.n - 1).map((k) => ({ value: String(k), label: `${N_PLUS}${k}` }));

  return (
    <ToolScreen
      notOfficial
      no="08" name={wording('tool-failover-capacity', 'page-name')}
      title={wording('tool-failover-capacity', 'page-title')}
      lede={wording('tool-failover-capacity', 'page-intro')}
      aside={
        <Instrument>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px' }}>
            <Kicker>{wording('tool-failover-capacity', 'verdict-kicker', { failures: m.f })}</Kicker>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12.5px', color: TONE[tone] }}>
              <span style={{ width: '9px', height: '9px', borderRadius: '2px', background: TONE[tone] }} />{m.verdict.word}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '18px' }}>
            <span style={{ fontSize: 'clamp(64px,8vw,104px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.9, color: TONE[tone], fontVariantNumeric: 'tabular-nums' }}>{pctText(m.worstPost)}</span>
            <span style={{ fontFamily: MONO, fontSize: '15px', color: 'var(--mute)' }}>%</span>
          </div>
          <div style={{ marginTop: '10px', fontSize: '15px', color: 'var(--ink3)' }}>
            {wording('tool-failover-capacity', 'result-line', { resource: resourceName, failures: m.f, hosts: m.n })}
          </div>
          <div style={{ marginTop: '24px' }}><HostGrid n={m.n} f={m.f} /></div>
        </Instrument>
      }
    >
      <Columns min={420}>
        <Panel title={wording('tool-failover-capacity', 'cluster-title')} note={wording('tool-failover-capacity', 'cluster-note')}>
          <div style={{ marginBottom: '8px' }}>
            <Kicker>{wording('tool-failover-capacity', 'failures-label')}</Kicker>
            <div style={{ marginTop: '10px' }}>
              <Segmented label={wording('tool-failover-capacity', 'failures-label')} options={fttOptions} value={String(m.f)} onChange={(v) => setFtt(Number(v))} />
            </div>
          </div>
          <NumberRow label={wording('tool-failover-capacity', 'hosts-label')} value={hosts} onChange={setHosts} min={2} max={64} unit={wording('tool-failover-capacity', 'hosts-unit')} />
          <NumberRow label={wording('tool-failover-capacity', 'cores-label')} value={coresPerHost} onChange={setCoresPerHost} min={8} max={128} step={4} unit={wording('tool-failover-capacity', 'cores-unit')} />
          <NumberRow label={wording('tool-failover-capacity', 'clock-label')} value={ghzPerCore} onChange={setGhzPerCore} min={1.5} max={4} step={0.1} unit={wording('tool-failover-capacity', 'clock-unit')} />
          <NumberRow label={wording('tool-failover-capacity', 'ram-label')} value={ramPerHost} onChange={setRamPerHost} min={128} max={4096} step={128} unit={wording('tool-failover-capacity', 'ram-unit')} />
          <SliderRow label={wording('tool-failover-capacity', 'cpu-load-label')} value={cpuUtil} onChange={setCpuUtil} min={0} max={100} unit={wording('tool-failover-capacity', 'percent-unit')} />
          <SliderRow label={wording('tool-failover-capacity', 'ram-load-label')} value={ramUtil} onChange={setRamUtil} min={0} max={100} unit={wording('tool-failover-capacity', 'percent-unit')} />
        </Panel>

        <Stack>
          <Panel title={wording('tool-failover-capacity', 'happens-title')} note={wording('tool-failover-capacity', 'happens-note')}>
            <Bars label={wording('tool-failover-capacity', 'resource-cpu')} unit={wording('tool-failover-capacity', 'clock-unit')} total={m.cpuTotal} reserved={m.cpuReserved} consumed={m.cpuConsumed} surviving={m.cpuSurviving} />
            <Bars label={wording('tool-failover-capacity', 'resource-memory')} unit={wording('tool-failover-capacity', 'ram-unit')} total={m.ramTotal} reserved={m.ramReserved} consumed={m.ramConsumed} surviving={m.ramSurviving} />
            <div style={{ marginTop: '18px' }}>
              <Verdict tone={tone} title={wording('tool-failover-capacity', 'verdict-title', { failures: m.f, word: m.verdict.word })}>
                {rich(wording('tool-failover-capacity', 'verdict-text', { failures: m.f, hosts: m.n, resource: resourceInline, pct: '[pct]', note: m.verdict.note }), { pct: <b style={{ color: TONE[tone] }}>{pctText(m.worstPost)}%</b> })}
              </Verdict>
            </div>
            {m.acBreach && (
              <Note style={{ marginTop: '12px', paddingLeft: '12px', borderLeft: '2px solid var(--yellow)', fontSize: '13.5px' }}>
                {wording('tool-failover-capacity', 'breach-note', { reserve: reservePct })}
              </Note>
            )}
          </Panel>

          <StatGrid items={[
            // Floor, not round: a ceiling you may sit at (8 hosts tolerating 1 is 78.75, so 78).
            { label: wording('tool-failover-capacity', 'stat-stay-label'), value: Math.floor(m.maxGreenUtil), unit: wording('tool-failover-capacity', 'percent-unit'), tone: 'green', sub: m.f > 1 ? wording('tool-failover-capacity', 'stat-stay-sub-many', { failures: m.f }) : wording('tool-failover-capacity', 'stat-stay-sub', { failures: m.f }) },
            { label: wording('tool-failover-capacity', 'stat-reserve-label'), value: fmt.num(m.reserveFrac * 100, 0), unit: wording('tool-failover-capacity', 'percent-unit'), sub: wording('tool-failover-capacity', 'stat-reserve-sub', { failures: m.f, hosts: m.n }) },
            { label: wording('tool-failover-capacity', 'stat-survivors-label'), value: m.n - m.f, unit: wording('tool-failover-capacity', 'hosts-unit'), sub: wording('tool-failover-capacity', 'stat-survivors-sub', { ghz: survivingGhz, gb: survivingGb }) },
          ]} />
          <Note style={{ fontSize: '13px' }}>
            {wording('tool-failover-capacity', 'green-note')}
          </Note>
          <Actions>
            <AskButton primary seed={failoverSeed(m, cpuUtil, ramUtil)} label={wording('tool-failover-capacity', 'ask-button')} />
            <CopyButton text={failoverMarkdown(m, cpuUtil, ramUtil)} label={wording('tool-failover-capacity', 'copy-button')} />
            <PdfButton get={() => failoverPdf(m, cpuUtil, ramUtil)} label={wording('tool-failover-capacity', 'print-button')} />
          </Actions>
        </Stack>
      </Columns>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <Panel title={wording('tool-failover-capacity', 'guide-title')} note={wording('tool-failover-capacity', 'guide-note')}>
            <Note>{wording('tool-failover-capacity', 'guide-text')}</Note>
            <div style={{ marginTop: '16px' }}><Cites links={READS} label={wording('tool-failover-capacity', 'guide-link')} /></div>
          </Panel>
          <Docs links={TECHDOCS} />
        </Columns>
      </div>
    </ToolScreen>
  );
}
