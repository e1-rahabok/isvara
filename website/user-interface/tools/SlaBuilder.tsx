'use client';

import { useMemo, useState } from 'react';
import {
  AVAIL_OPTIONS, COMPLIANCE_OPTIONS, CPU_OC_OPTIONS, DEFAULT_COMPLIANCE, DEFAULT_SLIS, PERF_OPTIONS, READS,
  freshSlis, freshTiers, isBookSlis, slaMarkdown, slaPdf, slaSeed, windowFor, windowMinutes,
  type Sli, type Tier,
} from '@/site-logic/calculators/slaBuilder';
import { MONO } from '../frame/ui';
import { AskIoButton, Cites, Columns, CopyButton, Instrument, Kicker, Note, NumberRow, Panel, PdfButton, Segmented, Stack, Toggle, ToolScreen, Verdict } from './kit';

// Tool 01 in the Signal design. Same data and documents as /tools/sla-builder (site-logic/calculators/slaBuilder),
// laid out as the dial is: the agreement is the instrument, the classes and the one shared benchmark
// drive it, and the document underneath is exactly what Copy and the PDF hand over.

const hair = 'rgba(var(--line-rgb),.12)';
const soft = 'rgba(var(--line-rgb),.07)';
const cap: React.CSSProperties = { fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' };
const field: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '9px 11px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '14px', outline: 0 };

/** A failure window without its "/month" (the label carries the period). */
const perMonth = (pct: number) => windowFor(pct).replace('/month', '');
/** A window as a multiple of the first class's: the guide's 1x, 2x, 4x. */
const times = (w: number, base: number) => {
  const v = Math.round((w / base) * 10) / 10;
  return `${Number.isInteger(v) ? v : v.toFixed(1)}x`;
};
/** Shorter chip labels for the chapters (the part before the colon). */
const CHIPS = READS.map((l) => ({ label: l.label.split(':')[0], href: l.href }));

// ---- local fields (the kit has number rows; these are the pickers a tier needs) ------------------
function Field({ label, hint, children }: { label: string; hint?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label style={{ display: 'block', minWidth: 0 }}>
      <span style={{ ...cap, display: 'block', marginBottom: '7px' }}>{label}</span>
      {children}
      {hint && <span style={{ display: 'block', marginTop: '6px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{hint}</span>}
    </label>
  );
}

function Select<T extends string | number>({ value, options, onChange, show = String }: { value: T; options: T[]; onChange: (v: T) => void; show?: (v: T) => string }) {
  return (
    <select value={String(value)} onChange={(e) => { const o = options.find((x) => String(x) === e.target.value); if (o !== undefined) onChange(o); }} className="sig-field" style={field}>
      {options.map((o) => <option key={String(o)} value={String(o)}>{show(o)}</option>)}
    </select>
  );
}

/** The relative price: never below zero, as on the live page; the draft keeps mid-edit typing. */
function PriceInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <span style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', alignItems: 'center', gap: '8px' }}>
      <input
        type="number" inputMode="decimal" step={0.05} min={0} max={4}
        value={draft ?? String(value)}
        onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (e.target.value !== '' && Number.isFinite(n)) onChange(Math.max(0, n)); }}
        onBlur={() => setDraft(null)}
        className="sig-num"
        style={{ ...field, textAlign: 'right' }}
      />
      <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>x</span>
    </span>
  );
}

/** A fixed-width segmented choice (the kit's Segmented wraps on a phone with three options). */
function Pills<T extends string | number>({ options, value, onChange, show, label }: { options: T[]; value: T; onChange: (v: T) => void; show: (v: T) => string; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} style={{ display: 'grid', gridTemplateColumns: `repeat(${options.length},minmax(0,1fr))`, gap: '4px', padding: '4px', border: `1px solid ${soft}`, borderRadius: '9px', background: 'var(--bg)' }}>
      {options.map((o) => {
        const on = o === value;
        return (
          <button key={String(o)} type="button" role="radio" aria-checked={on} onClick={() => onChange(o)} className={on ? undefined : 'h-ink'} style={{ padding: '10px 6px', border: 0, borderRadius: '6px', background: on ? 'var(--raised)' : 'none', color: on ? 'var(--ink)' : 'var(--mute)', fontFamily: MONO, fontSize: '12.5px' }}>
            {show(o)}
          </button>
        );
      })}
    </div>
  );
}

/** One class in the editor: the switch, then what it costs and what it promises. */
function TierCard({ t, set }: { t: Tier; set: (patch: Partial<Tier>) => void }) {
  const pair: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: '12px' };
  return (
    <div style={{ padding: '14px 16px 16px', border: `1px solid ${t.on ? 'rgba(var(--line-rgb),.16)' : soft}`, borderRadius: '14px', background: t.on ? 'var(--bg)' : 'transparent', transition: 'background .2s, border-color .2s' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px 12px' }}>
        <Toggle on={t.on} onChange={(on) => set({ on })} label={<span style={{ fontSize: '16px', fontWeight: 600 }}>{t.name}</span>} />
        {!t.on && <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--dim)' }}>not offered</span>}
      </div>
      {t.on && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,230px),1fr))', gap: '14px 16px', marginTop: '14px' }}>
          <div style={pair}>
            <Field label="Price"><PriceInput value={t.price} onChange={(price) => set({ price })} /></Field>
            <Field label="CPU overcommit"><Select value={t.cpuOc} options={CPU_OC_OPTIONS} onChange={(cpuOc) => set({ cpuOc })} /></Field>
          </div>
          <div style={pair}>
            <Field label="Availability" hint={windowFor(t.avail)}><Select value={t.avail} options={AVAIL_OPTIONS} onChange={(avail) => set({ avail })} show={(o) => `${o}%`} /></Field>
            <Field label="Performance" hint={windowFor(t.perf)}><Select value={t.perf} options={PERF_OPTIONS} onChange={(perf) => set({ perf })} show={(o) => `${o}%`} /></Field>
          </div>
        </div>
      )}
    </div>
  );
}

/** A thin bar: this class's failure window against the largest of the classes on. */
function Meter({ frac }: { frac: number }) {
  return (
    <div aria-hidden style={{ height: '4px', marginTop: '10px', borderRadius: '999px', background: soft, overflow: 'hidden' }}>
      <div style={{ width: `${Math.max(4, Math.min(100, frac * 100))}%`, height: '100%', borderRadius: '999px', background: 'var(--accent-fill)', transition: 'width .35s ease' }} />
    </div>
  );
}

/** The hero: the agreement at a glance, live. */
function Agreement({ name, onTiers, slis, compliance }: { name: string; onTiers: Tier[]; slis: Sli[]; compliance: number }) {
  const maxDown = Math.max(0, ...onTiers.map((t) => windowMinutes(t.avail)));
  const maxSlow = Math.max(0, ...onTiers.map((t) => windowMinutes(t.perf)));
  const base = onTiers[0];
  const small: React.CSSProperties = { fontFamily: MONO, fontSize: 'clamp(10.5px,3.4cqi,12px)', color: 'var(--dim)', marginTop: '6px' };
  return (
    <Instrument>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px' }}>
        <Kicker>The agreement</Kicker>
        <span style={{ fontFamily: MONO, fontSize: '12.5px', color: 'var(--ink3)' }}>{onTiers.length} {onTiers.length === 1 ? 'class' : 'classes'} · one benchmark</span>
      </div>
      <div style={{ marginTop: '12px', fontSize: 'clamp(22px,2.4vw,28px)', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.2, overflowWrap: 'anywhere' }}>{name} · IaaS</div>

      {base ? (
        <>
          <div style={{ containerType: 'inline-size', marginTop: '20px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: `repeat(${onTiers.length},minmax(0,1fr))`, gap: '1px', border: `1px solid ${hair}`, borderRadius: '14px', overflow: 'hidden', background: hair }}>
              {onTiers.map((t) => (
                <div key={t.id} style={{ minWidth: 0, padding: '14px clamp(10px,3cqi,18px) 16px', background: 'var(--panel)' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '2px 8px' }}>
                    <span style={{ fontSize: '15.5px', fontWeight: 600 }}>{t.name}</span>
                    <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>{t.price.toFixed(2)}x</span>
                  </div>
                  <div style={{ ...cap, marginTop: '14px' }}>Availability</div>
                  <div style={{ marginTop: '4px', fontSize: 'clamp(20px,6.2cqi,34px)', fontWeight: 500, letterSpacing: '-.03em', lineHeight: 1.05, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                    {t.avail}<span style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 400, color: 'var(--mute)' }}>%</span>
                  </div>
                  <Meter frac={windowMinutes(t.avail) / maxDown} />
                  <div style={small}>{perMonth(t.avail)} down</div>
                  <div style={{ ...cap, marginTop: '14px' }}>Performance</div>
                  <div style={{ marginTop: '4px', fontSize: 'clamp(17px,4.6cqi,24px)', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.1, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                    {t.perf}<span style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 400, color: 'var(--mute)' }}>%</span>
                  </div>
                  <Meter frac={windowMinutes(t.perf) / maxSlow} />
                  <div style={small}>{perMonth(t.perf)} slow</div>
                  <div style={{ marginTop: '14px', paddingTop: '10px', borderTop: `1px solid ${soft}`, fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)' }}>CPU {t.cpuOc}</div>
                </div>
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '4px 16px', marginTop: '10px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
            <span>bars: failure window per 30-day month</span>
            {onTiers.length > 1 && (
              <span>
                vs {base.name}: down <span style={{ color: 'var(--ink)' }}>{onTiers.map((t) => times(windowMinutes(t.avail), windowMinutes(base.avail))).join(' · ')}</span>
                {' '}slow <span style={{ color: 'var(--ink)' }}>{onTiers.map((t) => times(windowMinutes(t.perf), windowMinutes(base.perf))).join(' · ')}</span>
              </span>
            )}
          </div>
        </>
      ) : (
        <Note style={{ marginTop: '20px', padding: '16px', border: `1px dashed ${hair}`, borderRadius: '12px' }}>No class is switched on. Include at least one to draft the agreement.</Note>
      )}

      <div style={{ marginTop: '22px', paddingTop: '18px', borderTop: `1px solid ${soft}` }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px' }}>
          <Kicker tone="accent">One threshold, every class</Kicker>
          <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>per VM · 5-minute averages</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,108px),1fr))', gap: '8px', marginTop: '12px' }}>
          {slis.map((s, i) => {
            const moved = s.limit !== DEFAULT_SLIS[i].limit;
            return (
              <div key={s.id} title={moved ? `The guide's threshold is ${DEFAULT_SLIS[i].limit}${s.unit}` : undefined} style={{ minWidth: 0, padding: '10px 12px', border: `1px solid ${moved ? 'color-mix(in oklch, var(--yellow) 55%, transparent)' : soft}`, borderRadius: '10px', background: 'var(--bg)' }}>
                <div style={cap}>{s.resource}</div>
                <div style={{ marginTop: '4px', fontSize: '18px', fontWeight: 500, letterSpacing: '-.01em', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                  ≤ {s.limit}<span style={{ fontFamily: MONO, fontSize: '11.5px', fontWeight: 400, color: 'var(--mute)' }}> {s.unit}</span>
                </div>
                <div style={{ marginTop: '2px', fontSize: '12px', lineHeight: 1.35, color: 'var(--dim)' }}>{s.counter.split(' (')[0]}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '6px 16px', marginTop: '16px', fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)' }}>
        <span>Compliance {compliance}% · every class</span>
        <span>Remedy · credit on the next billing cycle</span>
      </div>
    </Instrument>
  );
}

// ---- the document ------------------------------------------------------------------------------
function DocHead({ n, children }: { n: number; children: React.ReactNode }) {
  return (
    <h3 style={{ display: 'flex', alignItems: 'baseline', gap: '12px', margin: '30px 0 0', paddingTop: '18px', borderTop: `1px solid ${soft}`, fontSize: '18px', fontWeight: 600, letterSpacing: '-.01em' }}>
      <span style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 400, color: 'var(--accent)' }}>{String(n).padStart(2, '0')}</span>
      {children}
    </h3>
  );
}

function DocTable({ head, rows, accent = [] }: { head: string[]; rows: { key: string; cells: React.ReactNode[] }[]; accent?: number[] }) {
  return (
    <div style={{ overflowX: 'auto', marginTop: '14px' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontFamily: MONO, fontSize: '12.5px' }}>
        <thead>
          <tr>{head.map((h) => <th key={h} style={{ textAlign: 'left', fontWeight: 500, color: 'var(--mute)', padding: '0 14px 8px 0', borderBottom: `1px solid ${hair}`, whiteSpace: 'nowrap' }}>{h}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.key}>
              {r.cells.map((c, j) => (
                <td key={j} style={{ padding: '9px 14px 9px 0', borderBottom: `1px solid ${soft}`, color: j === 0 ? 'var(--ink)' : accent.includes(j) ? 'var(--accent)' : 'var(--ink3)', fontWeight: j === 0 ? 600 : 400, whiteSpace: j === 0 ? 'nowrap' : undefined }}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The agreement as a document: the same six sections, in the same order, as the Markdown. */
function Doc({ name, onTiers, slis, compliance }: { name: string; onTiers: Tier[]; slis: Sli[]; compliance: number }) {
  const p: React.CSSProperties = { margin: '12px 0 0', fontSize: '15px', lineHeight: 1.65, color: 'var(--ink3)', textWrap: 'pretty' };
  const b: React.CSSProperties = { color: 'var(--ink)', fontWeight: 600 };
  const none = <Note style={{ marginTop: '12px', fontSize: '14px' }}>No class is switched on.</Note>;
  return (
    <article style={{ padding: 'clamp(20px,4vw,48px)', border: `1px solid ${hair}`, borderRadius: '14px', background: 'var(--bg)' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 16px' }}>
        <Kicker tone="accent">Service Level Agreement</Kicker>
        <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>per VM · per calendar month</span>
      </div>
      <h2 style={{ margin: '14px 0 0', fontSize: 'clamp(28px,3.4vw,40px)', fontWeight: 500, letterSpacing: '-.03em', lineHeight: 1.08, overflowWrap: 'anywhere' }}>{name} · IaaS Service Level Agreement</h2>
      <p style={{ ...p, fontSize: '14px', color: 'var(--mute)' }}>
        Drafted with the Isvara SLA Builder, following the Isvara private-cloud guide: define good, measure per VM, differentiate the classes by price and nines, never by threshold.
      </p>

      <DocHead n={1}>Service classes</DocHead>
      {onTiers.length ? (
        <DocTable
          head={['Class', 'Price', 'CPU', 'Availability', 'Performance']}
          accent={[3, 4]}
          rows={onTiers.map((t) => ({ key: t.id, cells: [t.name, `${t.price.toFixed(2)}x`, t.cpuOc, `${t.avail}%`, `${t.perf}%`] }))}
        />
      ) : none}
      <p style={p}>All classes are measured against the same service-level indicators below. The classes differ in price, overcommit and the percentage of time promised. The threshold is the same for every class.</p>

      <DocHead n={2}>Performance SLA (slow time)</DocHead>
      <p style={p}>Each VM is scored every 5 minutes against four service-level indicators, measured at VM level as 300-second averages:</p>
      <DocTable head={['Resource', 'Counter', 'Threshold']} accent={[2]} rows={slis.map((s) => ({ key: s.id, cells: [s.resource, s.counter, `${s.limit}${s.unit}`] }))} />
      <p style={p}>
        A 5-minute interval passes when the VM is at or under all four thresholds. The monthly Performance SLA is the percentage of intervals that pass, per VM, per calendar month. Crossing any one indicator fails the interval; failures are binary, with no partial or severe failure.
      </p>

      <DocHead n={3}>Availability SLA (downtime)</DocHead>
      {onTiers.length ? (
        <DocTable head={['Class', 'Availability', 'Allowed downtime']} accent={[1]} rows={onTiers.map((t) => ({ key: t.id, cells: [t.name, `${t.avail}%`, windowFor(t.avail)] }))} />
      ) : none}
      <p style={p}>
        Availability is measured per VM by Guest OS response (a running but isolated VM fails the test). Operational availability, actual availability minus the agreed exclusions, is the number used in this SLA.
      </p>
      <p style={p}>
        <b style={b}>Exclusions:</b> customer-initiated reboots; downtime caused by the guest or application; scheduled maintenance executed within the agreed window. There is no scheduled window for performance: slow time has no maintenance window.
      </p>

      <DocHead n={4}>Compliance SLA</DocHead>
      <p style={p}>All classes: <b style={b}>{compliance}%</b>. Compliance is not tiered: it is in the provider&apos;s interest to secure every class equally.</p>

      <DocHead n={5}>Remedy</DocHead>
      <p style={p}>A breach in a calendar month is remedied as a <b style={b}>credit on the next billing cycle</b>.</p>

      <DocHead n={6}>Also part of this agreement</DocHead>
      <ul style={{ margin: '12px 0 0', paddingLeft: '20px', fontSize: '15px', lineHeight: 1.7, color: 'var(--ink3)' }}>
        <li>VM resource size and hardware capabilities per class</li>
        <li>Backup and disaster recovery arrangements</li>
        <li>Patching schedule and maintenance windows (availability only)</li>
        <li>Support response times per class</li>
      </ul>
    </article>
  );
}

export default function SlaBuilder() {
  const [org, setOrg] = useState('');
  const [tiers, setTiers] = useState<Tier[]>(freshTiers);
  const [slis, setSlis] = useState(freshSlis);
  const [compliance, setCompliance] = useState(DEFAULT_COMPLIANCE);
  const [view, setView] = useState<'doc' | 'md'>('doc');

  const md = useMemo(() => slaMarkdown(org, tiers, slis, compliance), [org, tiers, slis, compliance]);
  const onTiers = tiers.filter((t) => t.on);
  const bookSli = isBookSlis(slis);
  const name = org || 'Private Cloud';
  const setTier = (id: string, patch: Partial<Tier>) => setTiers((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));

  return (
    <ToolScreen
      no="01" name="SLA Builder"
      title="Define good, then write it down."
      lede="Set your service classes and the four indicators, and take away the agreement."
      aside={<Agreement name={name} onTiers={onTiers} slis={slis} compliance={compliance} />}
    >
      <Columns min={440}>
        <Panel title="Service classes" note="price · overcommit · nines">
          <label style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,180px),1fr))', gap: '8px 14px', alignItems: 'center', paddingBottom: '16px', marginBottom: '16px', borderBottom: `1px solid ${soft}` }}>
            <span style={{ fontSize: '14.5px', color: 'var(--ink3)' }}>Organisation / service name</span>
            <input value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Acme Private Cloud" className="sig-field" style={{ ...field, fontFamily: 'inherit', fontSize: '14.5px' }} />
          </label>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {tiers.map((t) => <TierCard key={t.id} t={t} set={(patch) => setTier(t.id, patch)} />)}
          </div>
          <Note style={{ marginTop: '12px', fontSize: '12.5px', color: 'var(--dim)' }}>
            Under each SLA: the failure window it allows in a 30-day month, as downtime for availability and as slow time for performance.
          </Note>
          <Note style={{ marginTop: '14px', paddingLeft: '12px', borderLeft: '2px solid var(--accent-fill)', fontSize: '13.5px' }}>
            The guide&apos;s model: the same threshold for every class (&ldquo;2.5% will serve all classes. You just need to adjust the nines.&rdquo;). Classes differ by price, overcommit and the promised percentage of time. Failure windows are deliberately spaced: Silver tolerates roughly twice Gold&apos;s window because it costs half as much. The guide explicitly rejects different thresholds per class: Silver could end up performing better than Gold, and the gaps are hard to explain.
          </Note>
        </Panel>

        <Panel title="The four indicators" note="one benchmark, every class">
          <Note style={{ fontSize: '14px' }}>One benchmark to rule them all: every class is measured against the same four thresholds, per VM, as 5-minute averages.</Note>
          <div style={{ marginTop: '6px' }}>
            {slis.map((s, i) => (
              <NumberRow
                key={s.id}
                label={<><span style={{ fontFamily: MONO, fontSize: '11px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' }}>{s.resource}</span>{' '}{s.counter}</>}
                hint={s.limit !== DEFAULT_SLIS[i].limit ? `The guide: ${DEFAULT_SLIS[i].limit}${s.unit}` : undefined}
                value={s.limit}
                onChange={(limit) => setSlis((xs) => xs.map((x, j) => (j === i ? { ...x, limit } : x)))}
                min={0} step={s.unit === 'ms' ? 1 : 0.1} unit={s.unit}
              />
            ))}
          </div>
          <div style={{ marginTop: '16px' }}>
            {bookSli ? (
              <Verdict tone="green" title="The guide's thresholds, shared by every class.">
                Every class is held to the same four numbers; what changes between the classes is the percentage of time promised.
              </Verdict>
            ) : (
              <Verdict tone="yellow" title="Off the guide's thresholds.">
                Still one benchmark for every class. If a threshold feels too strict, the guide&apos;s advice is to reduce the SLA, not the threshold.
              </Verdict>
            )}
          </div>
          {!bookSli && (
            <button type="button" onClick={() => setSlis(freshSlis())} className="h-accent" style={{ marginTop: '12px', padding: '8px 14px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '999px', background: 'none', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>
              Reset to the guide’s thresholds
            </button>
          )}
          <div style={{ marginTop: '22px', paddingTop: '18px', borderTop: `1px solid ${soft}` }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px', marginBottom: '10px' }}>
              <Kicker>Compliance SLA</Kicker>
              <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>all classes</span>
            </div>
            <Pills label="Compliance SLA" options={COMPLIANCE_OPTIONS} value={compliance} onChange={setCompliance} show={(o) => `${o}%`} />
            <Note style={{ marginTop: '10px', fontSize: '13px' }}>Compliance is not tiered: it is in the provider&apos;s interest to secure every class equally.</Note>
          </div>
        </Panel>
      </Columns>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'flex-start', marginTop: '16px' }}>
        <div style={{ flex: '999 1 560px', minWidth: 0 }}>
          <Panel title="The agreement" note="live preview">
            <div style={{ maxWidth: '320px', marginBottom: '16px' }}>
              <Segmented label="Show the agreement as" options={[{ value: 'doc', label: 'Document' }, { value: 'md', label: 'Markdown' }]} value={view} onChange={setView} />
            </div>
            {view === 'doc' ? (
              <Doc name={name} onTiers={onTiers} slis={slis} compliance={compliance} />
            ) : (
              <pre style={{ margin: 0, padding: 'clamp(18px,3vw,28px)', border: `1px solid ${hair}`, borderRadius: '14px', background: 'var(--bg)', fontFamily: MONO, fontSize: '12.5px', lineHeight: 1.65, color: 'var(--ink3)', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere', maxHeight: '720px', overflowY: 'auto' }}>{md}</pre>
            )}
          </Panel>
        </div>
        <div style={{ flex: '1 1 300px', minWidth: 0, position: 'sticky', top: '96px' }}>
          <Stack>
            <Panel title="Take it to the meeting">
              <Note style={{ fontSize: '14px' }}>Copy the agreement as Markdown, or print it as a PDF your tenants can hold you to.</Note>
              <div style={{ display: 'grid', gap: '10px', marginTop: '16px' }}>
                <CopyButton primary text={md} label="Copy the SLA as Markdown" />
                <PdfButton get={() => slaPdf(org, tiers, slis, compliance)} label="Download PDF" />
                <AskIoButton seed={slaSeed(onTiers, slis)} label="Review it with iO" />
              </div>
            </Panel>
            <Panel title="In the guide" note="Part 1 · SLA">
              <Note style={{ fontSize: '14px' }}>Part 1&apos;s Service Level Agreement chapter sets the classes, their prices and their nines; the executive summary defines the Performance SLA&apos;s four indicators.</Note>
              <div style={{ marginTop: '16px' }}><Cites links={CHIPS} label="Open the chapter" /></div>
            </Panel>
          </Stack>
        </div>
      </div>
    </ToolScreen>
  );
}
