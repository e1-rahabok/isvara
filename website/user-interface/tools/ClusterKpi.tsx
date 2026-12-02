'use client';

import { useMemo, useState } from 'react';
import { band, type Band } from '@/site-logic/calculators/opsScore';
import { DEFAULT_PRESET, DIM_LABEL, PRESETS, READS, SIGNALS, TECHDOCS, TECHDOCS_NOTE, WEIGHT, clusterKpiSeed, computeClusterKpi, type ClusterKpiRow, type Signal } from '@/site-logic/calculators/clusterKpi';
import { MONO } from '../frame/ui';
import { ScoreGauge } from '../screens/Assess';
import { Actions, AskIoButton, Cites, Columns, Docs, Instrument, Kicker, Note, OutRow, Panel, Stack, StatGrid, TONE, ToolScreen, type Tone } from './kit';

// Tool 04 in the Signal design. Same engine as /tools/cluster-kpi (site-logic/calculators/clusterKpi): each
// signal's four-band score, progressively weighted (green x1, yellow x2, orange x4, red x8) and
// normalised, then the error-packet override. The KPI is the instrument; the signals drive it.

const CITES = READS.map((r) => ({ label: r.t, href: r.h }));
// The band scale in score order, left to right, so the strip under each slider lines up with it.
const SCALE: Band[] = ['red', 'orange', 'yellow', 'green'];
// Picking a band snaps the score to the middle of that band; the slider keeps the exact value.
const MID: Record<Band, number> = { red: 12, orange: 37, yellow: 62, green: 87 };
const TOP_WEIGHT = Math.max(...Object.values(WEIGHT));
const hair = 'rgba(var(--line-rgb),.1)';

// Signals that share a family (CPU ready, co-stop, RAM contention) are read as a depth/breadth pair;
// the rest are scored once each.
type Group = { title: string; paired: boolean; items: { s: Signal; name: string }[] };
const GROUPS: Group[] = (() => {
  const fam = (s: Signal) => (s.label.includes(' · ') ? s.label.split(' · ')[0] : s.label);
  const count = (f: string) => SIGNALS.filter((s) => fam(s) === f).length;
  const pairs: Group[] = [];
  const rest: Group = { title: 'Also in the score', paired: false, items: [] };
  for (const s of SIGNALS) {
    const f = fam(s);
    if (count(f) < 2) { rest.items.push({ s, name: s.label }); continue; }
    let g = pairs.find((p) => p.title === f);
    if (!g) pairs.push((g = { title: f, paired: true, items: [] }));
    const part = s.label.split(' · ')[1] ?? s.label;
    g.items.push({ s, name: part.charAt(0).toUpperCase() + part.slice(1) });
  }
  return rest.items.length ? [...pairs, rest] : pairs;
})();

/** The four bands as a segmented strip under the slider: the current band lit, any other a click away. */
function BandStrip({ value, onPick, label }: { value: number; onPick: (b: Band) => void; label: string }) {
  const cur = band(value);
  return (
    <div role="group" aria-label={`${label}: pick a band`} style={{ display: 'grid', gridTemplateColumns: 'repeat(4,minmax(0,1fr))', gap: '3px', marginTop: '6px' }}>
      {SCALE.map((b) => {
        const on = b === cur;
        return (
          <button
            key={b} type="button" aria-pressed={on} aria-label={`${label}: ${b} band`} onClick={() => onPick(b)}
            style={{ height: '20px', padding: 0, border: 0, borderRadius: '5px', background: on ? TONE[b] : `color-mix(in oklch, ${TONE[b]} 14%, transparent)`, color: on ? 'var(--bg)' : TONE[b], fontFamily: MONO, fontSize: '9.5px', fontWeight: on ? 600 : 400, letterSpacing: '.06em', textTransform: 'uppercase', transition: 'background .2s,color .2s' }}
          >
            {b}
          </button>
        );
      })}
    </div>
  );
}

/** One signal: what it reads, its score large in its band colour, the exact slider and the band strip. */
function ScoreCell({ kicker, kickerTone, name, hint, value, weight, aria, onChange }: {
  kicker: string; kickerTone: Tone; name: string; hint: string; value: number; weight?: number; aria: string; onChange: (n: number) => void;
}) {
  const b = band(value);
  const c = TONE[b];
  return (
    <div style={{ minWidth: 0, padding: '14px 16px 15px', border: `1px solid ${hair}`, borderRadius: '12px', background: 'var(--bg)' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' }}>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: TONE[kickerTone] }}>{kicker}</span>
          <span style={{ display: 'block', marginTop: '5px', fontSize: '14.5px', lineHeight: 1.3, color: 'var(--ink)' }}>{name}</span>
        </span>
        <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '6px', flex: 'none' }}>
          <span style={{ fontSize: '26px', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1, color: c, fontVariantNumeric: 'tabular-nums', transition: 'color .3s' }}>{value}</span>
          {weight != null && <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>×{weight}</span>}
        </span>
      </div>
      <input type="range" min={0} max={100} step={1} value={value} aria-label={aria} onChange={(e) => onChange(Number(e.target.value))} style={{ margin: '12px 0 0', accentColor: c }} />
      <BandStrip value={value} label={name} onPick={(p) => onChange(MID[p])} />
      <div style={{ marginTop: '9px', fontSize: '12.5px', lineHeight: 1.45, color: 'var(--dim)' }}>{hint}</div>
    </div>
  );
}

/** Progressive weightage as blocks: each band's vote, on a scale of eight, with how many signals sit in it now. */
function WeightBlocks({ rows }: { rows: ClusterKpiRow[] }) {
  const order: Band[] = ['green', 'yellow', 'orange', 'red'];
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {order.map((b) => {
        const n = rows.filter((r) => r.b === b).length;
        return (
          <div key={b} style={{ display: 'grid', gridTemplateColumns: '68px minmax(0,1fr) 30px 62px', gap: '10px', alignItems: 'center' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)' }}>
              <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: TONE[b] }} />{b}
            </span>
            <span aria-hidden style={{ display: 'grid', gridTemplateColumns: `repeat(${TOP_WEIGHT},minmax(0,1fr))`, gap: '3px' }}>
              {Array.from({ length: TOP_WEIGHT }, (_, i) => (
                <span key={i} style={{ height: '14px', borderRadius: '3px', background: i < WEIGHT[b] ? TONE[b] : 'rgba(var(--line-rgb),.06)' }} />
              ))}
            </span>
            <span style={{ fontFamily: MONO, fontSize: '13px', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>×{WEIGHT[b]}</span>
            <span style={{ fontFamily: MONO, fontSize: '11px', textAlign: 'right', color: n ? 'var(--ink3)' : 'var(--dim)' }}>{n} now</span>
          </div>
        );
      })}
    </div>
  );
}

/** Who holds the vote: each signal's share of the normalised weight, in its band colour. */
function VoteBar({ rows }: { rows: ClusterKpiRow[] }) {
  const total = rows.reduce((a, r) => a + r.w, 0);
  const topW = Math.max(...rows.map((r) => r.w));
  const tops = rows.filter((r) => r.w === topW);
  const share = Math.round(((tops.length * topW) / total) * 100);
  const caption = tops.length === rows.length
    ? `Every signal sits in the ${tops[0].b} band, so each counts the same and the engine agrees with the plain mean.`
    : tops.length === 1
      ? `${tops[0].label} is ${tops[0].b}, so it counts ×${topW}: one signal of ${rows.length} holding ${share}% of the vote.`
      : `The ${tops.length} ${tops[0].b} signals count ×${topW} each: ${tops.length} of ${rows.length} holding ${share}% of the vote.`;
  return (
    <div>
      <div style={{ display: 'flex', gap: '2px', height: '16px', borderRadius: '999px', overflow: 'hidden' }}>
        {rows.map((r) => (
          <span key={r.id} title={`${r.label}: ${r.v}, ×${r.w}`} style={{ flex: `${r.w} 1 0`, minWidth: 0, background: TONE[r.b], transition: 'flex-grow .4s ease,background .3s' }} />
        ))}
      </div>
      <Note style={{ marginTop: '10px', fontSize: '13.5px' }}>{caption}</Note>
    </div>
  );
}

export default function ClusterKpi() {
  const [values, setValues] = useState<Record<string, number>>(DEFAULT_PRESET.values);
  const [errPackets, setErrPackets] = useState(100); // the override table: worst ESXi error packets
  const m = useMemo(() => computeClusterKpi(values, errPackets), [values, errPackets]);
  const tone = m.kpiBand;
  const color = TONE[tone];
  const setOne = (id: string) => (n: number) => setValues((st) => ({ ...st, [id]: n }));
  const lowest = (dim: Signal['dim']) => m.rows.filter((r) => r.dim === dim).reduce((a, r) => (r.v < a.v ? r : a));
  const depth = lowest('depth');
  const breadth = lowest('breadth');
  const weighted = Math.round(m.weighted);
  const active = PRESETS.findIndex((p) => p.err === errPackets && SIGNALS.every((s) => (values[s.id] ?? 100) === p.values[s.id]));

  return (
    <ToolScreen
      notOfficial
      no="04" name="Cluster KPI"
      title="One red weighs eight greens."
      lede="A cluster is not the average of its VMs: score depth and breadth, and fold them into one KPI."
      aside={
        <Instrument>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '8px 12px' }}>
            <Kicker>Cluster KPI</Kicker>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12.5px', color }}>
              <span style={{ width: '9px', height: '9px', borderRadius: '2px', background: color }} />
              {tone} band{m.overrideActive && <span style={{ color: 'var(--red)' }}> · error-packet override</span>}
            </span>
          </div>
          <div style={{ position: 'relative', width: '100%', maxWidth: '360px', aspectRatio: '300/236', margin: '22px auto 0' }}>
            <ScoreGauge score={m.kpi} color={color} transition=".55s cubic-bezier(.2,.8,.2,1)" />
            <svg viewBox="0 0 300 236" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
              <text x="46" y="234" fontFamily={MONO} fontSize="11" textAnchor="middle" style={{ fill: 'var(--dim)' }}>0</text>
              <text x="254" y="234" fontFamily={MONO} fontSize="11" textAnchor="middle" style={{ fill: 'var(--dim)' }}>100</text>
            </svg>
            <div style={{ position: 'absolute', left: 0, right: 0, top: '37%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                <span style={{ fontSize: 'clamp(60px,7.5vw,100px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.9, color, fontVariantNumeric: 'tabular-nums', transition: 'color .4s' }}>{m.kpi}</span>
                <span style={{ fontFamily: MONO, fontSize: '15px', color: 'var(--mute)' }}>/100</span>
              </div>
              <div style={{ marginTop: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)' }}>the guide’s engine</div>
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '6px 14px', marginTop: '22px', paddingTop: '14px', borderTop: '1px solid rgba(var(--line-rgb),.1)' }}>
            <span style={{ fontSize: '14.5px', color: 'var(--ink3)' }}>
              A plain mean would claim{' '}
              <span style={{ fontFamily: MONO, fontSize: '17px', color: 'var(--mute)', textDecoration: 'line-through', textDecorationColor: 'var(--red)', textDecorationThickness: '2px' }}>{m.naive}</span>
            </span>
            <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>red is heard 8x louder than green</span>
          </div>
          <div style={{ marginTop: '16px' }}>
            <StatGrid min={150} items={[
              { label: 'Depth · the worst', value: depth.v, tone: depth.b, sub: depth.label },
              { label: 'Breadth · the average', value: breadth.v, tone: breadth.b, sub: breadth.label },
            ]} />
          </div>
          {m.overrideActive && (
            <Note style={{ marginTop: '14px', paddingLeft: '12px', borderLeft: '2px solid var(--red)', fontSize: '13.5px' }}>
              Error packets at {errPackets} sit below the weighted {weighted}, so the override sets the KPI.
            </Note>
          )}
        </Instrument>
      }
    >
      {/* Presets */}
      <div>
        <Kicker>Start from a cluster</Kicker>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,230px),1fr))', gap: '10px', marginTop: '12px' }}>
          {PRESETS.map((p, i) => {
            const on = i === active;
            return (
              <button
                key={p.name} type="button" aria-pressed={on}
                onClick={() => { setValues({ ...p.values }); setErrPackets(p.err); }}
                className={on ? undefined : 'h-tile'}
                style={{ display: 'flex', flexDirection: 'column', gap: '6px', padding: '14px 16px', border: `1px solid ${on ? 'color-mix(in oklch, var(--accent-fill) 60%, transparent)' : 'rgba(var(--line-rgb),.12)'}`, borderRadius: '14px', background: on ? 'color-mix(in oklch, var(--accent-fill) 8%, var(--panel))' : 'var(--panel)', textAlign: 'left', transition: 'transform .2s,border-color .2s' }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15.5px', fontWeight: 500, color: 'var(--ink)' }}>
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', flex: 'none', background: on ? 'var(--accent)' : 'rgba(var(--line-rgb),.2)' }} />
                  {p.name}
                </span>
                <span style={{ fontSize: '13px', lineHeight: 1.45, color: 'var(--mute)' }}>{p.note}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Columns min={460}>
          <Panel title="The signals" note="100 = no contention · 0 = at the SLA breach">
            <Note style={{ fontSize: '13.5px' }}>
              Each signal carries its own four-band score. Depth reads the worst VM; breadth reads the cluster average. The guide deliberately scores the average and leaves out the percentage of VMs.
            </Note>
            {GROUPS.map((g) => (
              <div key={g.title} style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '4px 12px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '15.5px', fontWeight: 600 }}>{g.title}</span>
                  <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{g.paired ? 'depth vs breadth' : 'one reading each'}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,230px),1fr))', gap: '8px' }}>
                  {g.items.map(({ s, name }) => {
                    const v = values[s.id] ?? 100;
                    return (
                      <ScoreCell
                        key={s.id} kicker={DIM_LABEL[s.dim]} kickerTone={s.dim === 'depth' ? 'accent' : 'mute'} name={name} hint={s.hint}
                        value={v} weight={WEIGHT[band(v)]} aria={`${s.label} score`} onChange={setOne(s.id)}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </Panel>

          <Stack>
            <Panel title="The override table" note="can only pull the KPI down" tone={m.overrideActive ? band(errPackets) : undefined}>
              <ScoreCell
                kicker="override" kickerTone="red" name="Error packets · worst ESXi"
                hint="rare but severe, so it sits in a second table that can only pull the KPI down, never lift it"
                value={errPackets} aria="Error packets score" onChange={setErrPackets}
              />
              <div style={{ marginTop: '10px' }}>
                <OutRow label="Weighted signals" value={weighted} tone={band(weighted)} />
                <OutRow label="Error packets · worst ESXi" value={errPackets} tone={band(errPackets)} />
                <OutRow label="Cluster KPI, the lower of the two" value={m.kpi} tone={tone} strong />
              </div>
            </Panel>

            <Panel title="Progressive weightage" note="normalised">
              <WeightBlocks rows={m.rows} />
              <div style={{ marginTop: '20px' }}>
                <Kicker>Who holds the vote now</Kicker>
                <div style={{ marginTop: '10px' }}><VoteBar rows={m.rows} /></div>
              </div>
              <Note style={{ marginTop: '14px', paddingTop: '14px', borderTop: `1px solid ${hair}`, fontSize: '13.5px' }}>
                The book’s example: 1 perfect red among 8 perfect green scores 50, where an average would give 89.
              </Note>
            </Panel>

            <Panel title="What drags it most" note={`KPI ${m.kpi} · ${tone}`}>
              {m.dragSorted.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  {m.dragSorted.map((r) => (
                    <div key={r.id} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(60px,110px) 34px', gap: '12px', alignItems: 'center', padding: '8px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
                      <span style={{ minWidth: 0, fontSize: '14px', color: 'var(--ink3)' }}>
                        {r.label} <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>×{r.w}</span>
                      </span>
                      <span style={{ height: '6px', borderRadius: '3px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
                        <span style={{ display: 'block', height: '100%', width: `${Math.min(100, r.drag / 8)}%`, background: TONE[r.b], transition: 'width .4s ease' }} />
                      </span>
                      <span style={{ fontFamily: MONO, fontSize: '13px', fontWeight: 600, textAlign: 'right', color: TONE[r.b], fontVariantNumeric: 'tabular-nums' }}>{r.v}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <Note>Nothing drags it: every signal scores 100.</Note>
              )}
              <div style={{ marginTop: '18px' }}>
                <Actions>
                  <AskIoButton primary seed={clusterKpiSeed(m)} label="Ask iO about this cluster" />
                </Actions>
              </div>
            </Panel>
          </Stack>
        </Columns>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <Panel title="In the guide" note="part 3 · cluster performance">
            <Note>
              Depth reads the worst VM because averages arrive too late; breadth reads the cluster average because the population matters. Signals use the 20-second peaks so short bursts are not missed. Bands: green 75+, yellow 50+, orange 25+, red below 25.
            </Note>
            <Note style={{ marginTop: '12px', paddingLeft: '12px', borderLeft: '2px solid var(--yellow)', fontSize: '13.5px' }}>
              The guide’s per-metric cluster thresholds live in its screenshots and not in its text, so this simulator scores signals (0 to 100 each) and takes no raw counter values.
            </Note>
            <div style={{ marginTop: '16px' }}><Cites links={CITES} label="Open the chapter" /></div>
          </Panel>
          <Docs links={TECHDOCS} note={TECHDOCS_NOTE} />
        </Columns>
      </div>
    </ToolScreen>
  );
}
