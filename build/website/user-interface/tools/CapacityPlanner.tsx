'use client';

import { useMemo, useState } from 'react';
import { fmt } from '@/site-logic/calculators/format';
import {
  CATALOG_COMMIT, CLASSES, DEFAULTS, KNOWLEDGE, bindingLabel, capacityMarkdown, capacitySeed, computeCapacity, consumptionBand, consumptionRows, fitPerClass,
  type CapacityInput, type ConsKey,
} from '@/site-logic/calculators/capacityPlanner';
import Link from '@/user-interface/frame/PageLink';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { MONO } from '../frame/ui';
import { Actions, AskButton, Cites, CopyButton, PdfButton, Columns, Instrument, Kicker, Note, NumberRow, OutRow, Panel, StatGrid, TONE, ToolScreen, Verdict, bandTone } from './kit';

// Tool 07 in the Signal design. The maths is Agent E2’s planning calculator (site-logic/calculators/capacityPlanner); every
// default is a row of Agent E2’s capacity catalog (R-TOOL-002). Laid out as the dial is: how many VMs fit is the
// instrument, the host and the three classes of service drive it.
const READ_HREFS = ['/read/part-1/capacity-management/capacity-model', '/read/part-1/capacity-management/capacity-model#4-dimensions-of-capacity', '/read/part-1/value-management/private-cloud--public-cloud'];

/** One shade of the accent per class, densest last: the band colours stay reserved for the verdict.
 *  --accent, not --accent-fill, so the lighter shades still read on the light theme's cream. */
const CLASS_FILL = ['var(--accent)', 'color-mix(in oklch, var(--accent) 58%, transparent)', 'color-mix(in oklch, var(--accent) 28%, transparent)'];
const HATCH = 'repeating-linear-gradient(135deg, rgba(var(--line-rgb),.38) 0 3px, transparent 3px 6px)';

const MODEL_KEYS: ('alloc' | 'res' | 'util')[] = ['alloc', 'res', 'util'];

/** Up to two decimals, the site's "no value" mark when undefined. */
const dec = (x: number) => (Number.isFinite(x) ? x.toLocaleString('en-GB', { maximumFractionDigits: 2 }) : fmt.int(NaN));
const pctOf = (x: number, scale: number) => `${Number.isFinite(x) ? Math.min(100, Math.max(0, (x / scale) * 100)) : 0}%`;


const btn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 18px', borderRadius: '9px', fontSize: '14.5px', whiteSpace: 'nowrap' };

function Swatch({ i }: { i: number }) {
  return <span aria-hidden style={{ width: '10px', height: '10px', flex: 'none', borderRadius: '3px', background: CLASS_FILL[i], border: '1px solid rgba(var(--line-rgb),.18)' }} />;
}

/** The host as one bar: the binding model's load, split by class (and the hypervisor, where the model
 *  counts it), against the 90 to 110% target band and the 100% line. */
function HostBar({ parts, total, counts }: { parts: { classes: number[]; overhead: number } | null; total: number; counts: number[] }) {
  const wording = useWording();
  const scale = Number.isFinite(total) ? Math.max(1.25, total * 1.06) : 1.25;
  const at = (x: number) => pctOf(x, scale);
  return (
    <div>
      <div style={{ position: 'relative', height: '34px', borderRadius: '9px', border: '1px solid rgba(var(--line-rgb),.14)', background: 'var(--bg)', overflow: 'hidden' }}>
        <span title={wording('tool-capacity-planner', 'target-band')} style={{ position: 'absolute', top: 0, bottom: 0, left: at(0.9), width: at(0.2), background: 'color-mix(in oklch, var(--green) 16%, transparent)' }} />
        {parts && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
            {parts.classes.map((p, i) => (
              <span key={CLASSES[i]} title={CLASSES[i]} style={{ flex: 'none', width: at(p), background: CLASS_FILL[i], boxShadow: p > 0 ? 'inset -1px 0 0 var(--bg)' : undefined, transition: 'width .3s' }} />
            ))}
            {parts.overhead > 0 && <span title={wording('tool-capacity-planner', 'hypervisor-overhead')} style={{ flex: 'none', width: at(parts.overhead), background: HATCH, transition: 'width .3s' }} />}
          </div>
        )}
        <span aria-hidden style={{ position: 'absolute', top: 0, bottom: 0, left: at(1), width: '2px', marginLeft: '-1px', background: 'var(--ink)' }} />
      </div>
      <div style={{ position: 'relative', height: '16px', marginTop: '6px', fontFamily: MONO, fontSize: '10.5px', color: 'var(--dim)' }}>
        <span style={{ position: 'absolute', left: 0 }}>0</span>
        <span style={{ position: 'absolute', left: at(1), transform: 'translateX(-50%)', color: 'var(--ink3)' }}>100%</span>
      </div>
      {parts && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,118px),1fr))', gap: '8px 14px', marginTop: '12px' }}>
          {CLASSES.map((c, i) => (
            <div key={c} style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, fontSize: '13.5px', color: 'var(--ink3)' }}>
              <Swatch i={i} />
              <span>{c} <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>×{fmt.int(counts[i])}</span></span>
              <span style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: '12px', color: 'var(--ink)' }}>{fmt.pct(parts.classes[i])}</span>
            </div>
          ))}
          {parts.overhead > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0, fontSize: '13.5px', color: 'var(--ink3)' }}>
              <span aria-hidden style={{ width: '10px', height: '10px', flex: 'none', borderRadius: '3px', background: HATCH, border: '1px solid rgba(var(--line-rgb),.18)' }} />
              <span>{wording('tool-capacity-planner', 'hypervisor')}</span>
              <span style={{ marginLeft: 'auto', fontFamily: MONO, fontSize: '12px', color: 'var(--ink)' }}>{fmt.pct(parts.overhead)}</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/** One planned-consumption number on a 0 to 150% track, the target band shaded, 100% marked. */
const SCALE = 1.5;
function ConsBar({ label, value, binding }: { label: string; value: number; binding: boolean }) {
  const tone = TONE[bandTone(consumptionBand(value))];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '62px minmax(0,1fr) 54px', gap: '12px', alignItems: 'center' }}>
      <span style={{ fontFamily: MONO, fontSize: '11.5px', color: binding ? 'var(--ink)' : 'var(--dim)', fontWeight: binding ? 600 : 400 }}>{label}</span>
      <div style={{ position: 'relative', height: '10px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.07)' }}>
        <span style={{ position: 'absolute', top: '-3px', bottom: '-3px', left: pctOf(0.9, SCALE), width: pctOf(0.2, SCALE), borderRadius: '3px', background: 'color-mix(in oklch, var(--green) 14%, transparent)' }} />
        <span style={{ position: 'absolute', inset: '0 auto 0 0', width: pctOf(value, SCALE), borderRadius: '999px', background: tone, boxShadow: binding ? `0 0 0 2px color-mix(in oklch, ${tone} 30%, transparent)` : undefined, transition: 'width .3s' }} />
        <span aria-hidden style={{ position: 'absolute', top: '-4px', bottom: '-4px', left: pctOf(1, SCALE), width: '2px', marginLeft: '-1px', background: 'rgba(var(--line-rgb),.5)' }} />
      </div>
      <span style={{ fontFamily: MONO, fontSize: '14px', fontWeight: binding ? 600 : 500, textAlign: 'right', color: tone, fontVariantNumeric: 'tabular-nums' }}>{fmt.pct(value)}</span>
    </div>
  );
}

/** A number cell in the class matrix. Module scope, so typing never remounts it (and loses focus). */
function CellInput({ value, onChange, step = 1, label }: { value: number; onChange: (n: number) => void; step?: number; label: string }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number" inputMode="decimal" min={0} step={step} aria-label={label}
      value={draft ?? (Number.isFinite(value) ? String(value) : '')}
      onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (e.target.value !== '' && Number.isFinite(n)) onChange(Math.max(0, n)); }}
      onBlur={() => setDraft(null)}
      className="sig-num"
      style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: '8px 9px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '14px', textAlign: 'right', outline: 0 }}
    />
  );
}

const matrixCols = 'minmax(0,1.3fr) repeat(3,minmax(0,1fr))';
function MatrixRow({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: matrixCols, gap: '8px', alignItems: 'center', padding: '9px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: '14px', color: 'var(--ink3)', lineHeight: 1.3 }}>{label}</span>
        {hint && <span style={{ display: 'block', marginTop: '2px', fontFamily: MONO, fontSize: '10.5px', color: 'var(--dim)' }}>{hint}</span>}
      </span>
      {children}
    </div>
  );
}
/** A derived pair (CPU over memory) in a matrix cell. */
function Pair({ a, au, b, bu }: { a: string; au: string; b: string; bu: string }) {
  return (
    <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px', fontFamily: MONO, fontSize: '13px', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
      <span>{a}<span style={{ fontSize: '10.5px', color: 'var(--mute)' }}> {au}</span></span>
      <span>{b}<span style={{ fontSize: '10.5px', color: 'var(--mute)' }}> {bu}</span></span>
    </span>
  );
}


/** The example mixes of the author's workbook: its three planning scenarios (Gold, Silver, Bronze VMs). */
const PRESETS: { key: 'gold' | 'silver' | 'bronze'; counts: number[] }[] = [
  { key: 'gold', counts: [6, 4, 2] },
  { key: 'silver', counts: [2, 18, 3] },
  { key: 'bronze', counts: [1, 5, 33] },
];
const STEPS = [1, 2, 3, 4, 5];

/** The line under a step's title: what it takes from the steps before, or what it hands on. */
function FlowLine({ label, children, data }: { label: string; children: React.ReactNode; data: 'takes' | 'gives' }) {
  return (
    <p data-flow-line={data} style={{ margin: '6px 0 0', fontSize: '13px', lineHeight: 1.5, color: 'var(--mute)' }}>
      <b style={{ fontFamily: MONO, fontSize: '10.5px', fontWeight: 400, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--dim)' }}>{label}</b>{' '}{children}
    </p>
  );
}

export default function CapacityPlanner() {
  const wording = useWording();
  const [inp, setInp] = useState<CapacityInput>(DEFAULTS);
  const set = <K extends keyof CapacityInput>(k: K) => (v: CapacityInput[K]) => setInp((s) => ({ ...s, [k]: v }));
  const setAt = (k: 'cpuOC' | 'memOC' | 'counts' | 'vcpu' | 'cpuRes' | 'memRes' | 'cpuPeak' | 'memPeak', i: number) => (v: number) => setInp((s) => ({ ...s, [k]: s[k].map((x, j) => (j === i ? v : x)) }));
  const m = useMemo(() => computeCapacity(inp), [inp]);

  const key = (m.bindingKey || null) as ConsKey | null;
  const band = consumptionBand(m.binding);
  const tone = bandTone(band);
  const word = key ? (band === 'green' ? wording('tool-capacity-planner', 'word-on-target') : band === 'amber' ? wording('tool-capacity-planner', 'word-headroom') : wording('tool-capacity-planner', 'word-over')) : wording('tool-capacity-planner', 'word-none');
  const limit = key ? bindingLabel(key) : '';
  const rows = consumptionRows(m);
  const perClass = fitPerClass(inp);
  const exact = fmt.num(m.fitMix, 2);
  const commit = CATALOG_COMMIT.slice(0, 7);
  const reads = [wording('tool-capacity-planner', 'read-mixed'), wording('tool-capacity-planner', 'read-dimensions'), wording('tool-capacity-planner', 'read-cloud')].map((label, i) => ({ label, href: READ_HREFS[i] }));
  const modelDescs = [wording('tool-capacity-planner', 'model-alloc-desc'), wording('tool-capacity-planner', 'model-res-desc'), wording('tool-capacity-planner', 'model-util-desc')];

  const stepTitle = (n: number, title: string) => (
    <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 12px' }}>
      <span data-step-badge={n} style={{ fontFamily: MONO, fontSize: '11.5px', fontWeight: 400, color: 'var(--accent)', whiteSpace: 'nowrap' }}>{wording('tool-capacity-planner', 'step-number', { n })}</span>
      <span>{title}</span>
    </span>
  );
  const presetWords = { gold: wording('tool-capacity-planner', 'preset-gold'), silver: wording('tool-capacity-planner', 'preset-silver'), bronze: wording('tool-capacity-planner', 'preset-bronze') };
  const jump = (n: number) => document.getElementById(`step-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const mapShort = [wording('tool-capacity-planner', 'step-1-short'), wording('tool-capacity-planner', 'step-2-short'), wording('tool-capacity-planner', 'step-3-short'), wording('tool-capacity-planner', 'step-4-short'), wording('tool-capacity-planner', 'step-5-short')];
  const mapHead = [
    wording('tool-capacity-planner', 'map-1', { threads: fmt.int(m.usableCpuUtil), memory: fmt.int(m.usableMem) }),
    wording('tool-capacity-planner', 'map-2', { vcpu: fmt.int(m.configCpu[1]), memory: fmt.int(m.configMem[1]) }),
    wording('tool-capacity-planner', 'map-3', { total: fmt.int(m.totalVMs) }),
    key ? wording('tool-capacity-planner', 'map-4', { limit, percent: fmt.pct(m.binding) }) : wording('tool-capacity-planner', 'map-4-none'),
    key ? wording('tool-capacity-planner', 'map-5', { n: fmt.int(m.fitWhole) }) : wording('tool-capacity-planner', 'map-5-none'),
  ];

  return (
    <ToolScreen
      no="07" name={wording('tool-capacity-planner', 'page-name')}
      title={wording('tool-capacity-planner', 'page-title')}
      lede={wording('tool-capacity-planner', 'page-intro')}
      aside={
        <Instrument>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px' }}>
            <Kicker>{wording('tool-capacity-planner', 'fits-kicker')}</Kicker>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12.5px', color: TONE[tone] }}>
              <span style={{ width: '9px', height: '9px', borderRadius: '2px', background: TONE[tone] }} />{fmt.pct(m.binding)} · {word}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '18px' }}>
            <span style={{ fontSize: 'clamp(64px,8vw,104px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.9, fontVariantNumeric: 'tabular-nums' }}>{fmt.int(m.fitWhole)}</span>
            <span style={{ fontFamily: MONO, fontSize: '15px', color: 'var(--mute)' }}>{wording('tool-capacity-planner', 'vms-exact', { exact })}</span>
          </div>
          <div style={{ marginTop: '10px', fontSize: '15px', lineHeight: 1.5, color: 'var(--ink3)' }}>
            {key ? <>{wording('tool-capacity-planner', 'fits-before')}{' '}<b style={{ color: 'var(--ink)', fontWeight: 600 }}>{limit}</b>{wording('tool-capacity-planner', 'fits-after', { total: fmt.int(m.totalVMs) })}</> : <>{wording('tool-capacity-planner', 'fits-none')}</>}
          </div>
          <div style={{ marginTop: '24px' }}>
            <div style={{ marginBottom: '10px', fontFamily: MONO, fontSize: '11px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--dim)' }}>{key ? wording('tool-capacity-planner', 'by-class', { limit }) : wording('tool-capacity-planner', 'the-host')}</div>
            <HostBar parts={key ? m.parts[key] : null} total={m.binding} counts={inp.counts} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '12px', marginTop: '22px', paddingTop: '18px', borderTop: '1px solid rgba(var(--line-rgb),.1)' }}>
            {([[wording('tool-capacity-planner', 'usable-cpu'), fmt.int(m.usableCpuUtil), wording('tool-capacity-planner', 'unit-threads')], [wording('tool-capacity-planner', 'max-reservation'), fmt.int(m.maxCpuRes), wording('tool-capacity-planner', 'unit-ghz')], [wording('tool-capacity-planner', 'usable-memory'), fmt.int(m.usableMem), wording('tool-capacity-planner', 'unit-gb')]] as const).map(([l, v, u]) => (
              <div key={l} style={{ minWidth: 0 }}>
                <div style={{ fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--mute)' }}>{l}</div>
                <div style={{ marginTop: '4px', fontSize: '21px', fontWeight: 500, letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }}>{v}<span style={{ fontFamily: MONO, fontSize: '11px', fontWeight: 400, color: 'var(--mute)' }}> {u}</span></div>
              </div>
            ))}
          </div>
        </Instrument>
      }
    >
      <nav aria-label={wording('tool-capacity-planner', 'map-label')} data-flow-map>
        <Kicker>{wording('tool-capacity-planner', 'map-label')}</Kicker>
        <p style={{ margin: '8px 0 0', maxWidth: '820px', fontSize: '15px', lineHeight: 1.6, color: 'var(--ink3)', textWrap: 'pretty' }}>{wording('tool-capacity-planner', 'flow-how')}</p>
        <ol className="cap-flow">
          {STEPS.map((n) => (
            <li key={n}>
              <a href={`#step-${n}`} data-map-box={n} aria-label={`${wording('tool-capacity-planner', 'step-number', { n })}: ${mapShort[n - 1]}: ${mapHead[n - 1]}`} onClick={(e) => { e.preventDefault(); jump(n); }} className="h-soft12">
                <span style={{ display: 'block', fontFamily: MONO, fontSize: '10.5px', color: 'var(--mute)' }}>{n} · {mapShort[n - 1]}</span>
                <span style={{ display: 'block', marginTop: '4px', fontSize: '17px', fontWeight: 500, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>{mapHead[n - 1]}</span>
              </a>
            </li>
          ))}
        </ol>
        <p style={{ margin: '8px 0 0', fontSize: '12.5px', color: 'var(--dim)' }}>{wording('tool-capacity-planner', 'map-hint')}</p>
      </nav>

      <div style={{ marginTop: '24px' }}>
      <Columns min={420}>
        <div id="step-1" data-step={1} style={{ scrollMarginTop: '90px', minWidth: 0 }}>
        <Panel title={stepTitle(1, wording('tool-capacity-planner', 'host-title'))} note={wording('tool-capacity-planner', 'host-note')}>
          <Note style={{ marginBottom: '6px', fontSize: '13.5px' }}>{wording('tool-capacity-planner', 'host-intro')}</Note>
          <FlowLine data="takes" label={wording('tool-capacity-planner', 'takes-from')}>{wording('tool-capacity-planner', 'step-1-takes')}</FlowLine>
          <FlowLine data="gives" label={wording('tool-capacity-planner', 'gives')}>{wording('tool-capacity-planner', 'step-1-gives')}</FlowLine>
          <NumberRow label={wording('tool-capacity-planner', 'cpu-cores')} value={inp.cores} onChange={set('cores')} min={0} unit={wording('tool-capacity-planner', 'unit-cores')} />
          <NumberRow label={wording('tool-capacity-planner', 'cpu-speed')} value={inp.cpuSpeed} onChange={set('cpuSpeed')} min={0} step={0.1} unit={wording('tool-capacity-planner', 'unit-ghz')} />
          <NumberRow label={wording('tool-capacity-planner', 'physical-memory')} value={inp.memoryGB} onChange={set('memoryGB')} min={0} unit={wording('tool-capacity-planner', 'unit-gb')} />
          <NumberRow label={wording('tool-capacity-planner', 'hyp-cpu')} hint={wording('tool-capacity-planner', 'hyp-cpu-hint')} value={inp.hypCpu} onChange={set('hypCpu')} min={0} unit={wording('tool-capacity-planner', 'unit-threads')} />
          <NumberRow label={wording('tool-capacity-planner', 'sys-res')} value={inp.sysRes} onChange={set('sysRes')} min={0} unit={wording('tool-capacity-planner', 'unit-ghz')} />
          <NumberRow label={wording('tool-capacity-planner', 'hyp-mem')} value={inp.hypMem} onChange={set('hypMem')} min={0} unit={wording('tool-capacity-planner', 'unit-gb')} />
          <NumberRow label={wording('tool-capacity-planner', 'hosts-in-cluster')} value={inp.hosts} onChange={set('hosts')} min={1} unit={wording('tool-capacity-planner', 'unit-hosts')} />
          <NumberRow label={wording('tool-capacity-planner', 'hosts-ha')} value={inp.haHosts} onChange={set('haHosts')} min={0} unit={wording('tool-capacity-planner', 'unit-hosts')} />
          <div style={{ marginTop: '18px' }}><Kicker>{wording('tool-capacity-planner', 'usable-kicker')}</Kicker></div>
          <OutRow label={wording('tool-capacity-planner', 'out-threads')} value={fmt.int(m.threads)} unit={wording('tool-capacity-planner', 'unit-threads')} />
          <OutRow label={wording('tool-capacity-planner', 'out-usable-cpu')} value={fmt.int(m.usableCpuUtil)} unit={wording('tool-capacity-planner', 'unit-threads')} strong />
          <OutRow label={wording('tool-capacity-planner', 'out-max-res')} value={fmt.int(m.maxCpuRes)} unit={wording('tool-capacity-planner', 'unit-ghz')} strong />
          <OutRow label={wording('tool-capacity-planner', 'usable-memory')} value={fmt.int(m.usableMem)} unit={wording('tool-capacity-planner', 'unit-gb')} strong />
        </Panel>
        </div>

        <div id="step-2" data-step={2} style={{ scrollMarginTop: '90px', minWidth: 0 }}>
        <Panel title={stepTitle(2, wording('tool-capacity-planner', 'sizing-title'))} note={wording('tool-capacity-planner', 'sizing-note')}>
          <Note style={{ marginBottom: '6px', fontSize: '13.5px' }}>{wording('tool-capacity-planner', 'sizing-intro')}</Note>
          <FlowLine data="takes" label={wording('tool-capacity-planner', 'takes-from')}>{wording('tool-capacity-planner', 'step-2-takes')}</FlowLine>
          <FlowLine data="gives" label={wording('tool-capacity-planner', 'gives')}>{wording('tool-capacity-planner', 'step-2-gives')}</FlowLine>
          <NumberRow label={wording('tool-capacity-planner', 'ram-per-vcpu')} value={inp.ramPerVcpu} onChange={set('ramPerVcpu')} min={0} unit={wording('tool-capacity-planner', 'unit-gb')} />
          <div style={{ marginTop: '18px' }}><Kicker>{wording('tool-capacity-planner', 'one-vm-kicker')}</Kicker></div>
          {CLASSES.map((c, i) => (
            <OutRow key={c} label={<span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}><Swatch i={i} />{wording('tool-capacity-planner', 'vm-label', { class: c })}</span>} value={wording('tool-capacity-planner', 'vm-size', { vcpu: fmt.int(m.configCpu[i]), memory: fmt.int(m.configMem[i]) })} />
          ))}
        </Panel>
        </div>
      </Columns>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <div id="step-3" data-step={3} style={{ scrollMarginTop: '90px', minWidth: 0 }}>
            <Panel title={stepTitle(3, wording('tool-capacity-planner', 'classes-title'))} note={wording('tool-capacity-planner', 'classes-note')}>
              <Note style={{ marginBottom: '8px', fontSize: '13.5px' }}>{wording('tool-capacity-planner', 'classes-intro')}</Note>
              <FlowLine data="takes" label={wording('tool-capacity-planner', 'takes-from')}>{wording('tool-capacity-planner', 'step-3-takes')}</FlowLine>
              <FlowLine data="gives" label={wording('tool-capacity-planner', 'gives')}>{wording('tool-capacity-planner', 'step-3-gives')}</FlowLine>
              <div role="group" aria-label={wording('tool-capacity-planner', 'presets-label')} data-presets style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', margin: '14px 0 8px' }}>
                <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{wording('tool-capacity-planner', 'presets-label')}</span>
                {PRESETS.map((pr) => (
                  <button key={pr.key} type="button" data-preset={pr.key} onClick={() => setInp((st) => ({ ...st, counts: pr.counts }))} className="h-soft12" style={{ padding: '7px 12px', border: 0, borderRadius: '8px', background: 'rgba(var(--line-rgb),.07)', fontSize: '13px', fontWeight: 500 }}>{presetWords[pr.key]}</button>
                ))}
              </div>
              {/* Scrolls inside its own box if a phone is narrower than the matrix. */}
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '300px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: matrixCols, gap: '8px', padding: '10px 0', borderBottom: '1px solid rgba(var(--line-rgb),.1)' }}>
                    <span />
                    {CLASSES.map((c, i) => (
                      <span key={c} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', fontSize: '13.5px', fontWeight: 600 }}><Swatch i={i} />{c}</span>
                    ))}
                  </div>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-count')} hint={wording('tool-capacity-planner', 'row-count-hint')}>
                    {CLASSES.map((c, i) => <CellInput key={c} label={wording('tool-capacity-planner', 'cell-count', { class: c })} value={inp.counts[i]} onChange={setAt('counts', i)} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-cpu-oc')} hint={wording('tool-capacity-planner', 'row-cpu-oc-hint')}>
                    {CLASSES.map((c, i) => <CellInput key={c} label={wording('tool-capacity-planner', 'cell-cpu-oc', { class: c })} value={inp.cpuOC[i]} onChange={setAt('cpuOC', i)} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-mem-oc')} hint={wording('tool-capacity-planner', 'row-mem-oc-hint')}>
                    {CLASSES.map((c, i) => <CellInput key={c} label={wording('tool-capacity-planner', 'cell-mem-oc', { class: c })} step={0.1} value={inp.memOC[i]} onChange={setAt('memOC', i)} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-vcpu')} hint={wording('tool-capacity-planner', 'row-vcpu-hint')}>
                    {CLASSES.map((c, i) => <CellInput key={c} label={wording('tool-capacity-planner', 'cell-vcpu', { class: c })} value={inp.vcpu[i]} onChange={setAt('vcpu', i)} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-cpu-res')} hint={wording('tool-capacity-planner', 'row-cpu-res-hint')}>
                    {CLASSES.map((c, i) => <CellInput key={c} label={wording('tool-capacity-planner', 'cell-cpu-res', { class: c })} step={0.025} value={inp.cpuRes[i]} onChange={setAt('cpuRes', i)} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-mem-res')} hint={wording('tool-capacity-planner', 'row-mem-res-hint')}>
                    {CLASSES.map((c, i) => <CellInput key={c} label={wording('tool-capacity-planner', 'cell-mem-res', { class: c })} step={0.05} value={inp.memRes[i]} onChange={setAt('memRes', i)} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-cpu-peak')} hint={wording('tool-capacity-planner', 'row-cpu-peak-hint')}>
                    {CLASSES.map((c, i) => <CellInput key={c} label={wording('tool-capacity-planner', 'cell-cpu-peak', { class: c })} step={0.05} value={inp.cpuPeak[i]} onChange={setAt('cpuPeak', i)} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-mem-peak')} hint={wording('tool-capacity-planner', 'row-mem-peak-hint')}>
                    {CLASSES.map((c, i) => <CellInput key={c} label={wording('tool-capacity-planner', 'cell-mem-peak', { class: c })} step={0.05} value={inp.memPeak[i]} onChange={setAt('memPeak', i)} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-alloc')} hint={wording('tool-capacity-planner', 'row-alloc-hint')}>
                    {CLASSES.map((c, i) => <Pair key={c} a={fmt.int(m.allocCpu[i])} au={wording('tool-capacity-planner', 'unit-vcpu')} b={fmt.int(m.allocMem[i])} bu={wording('tool-capacity-planner', 'unit-gb')} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-res')} hint={wording('tool-capacity-planner', 'row-res-hint')}>
                    {CLASSES.map((c, i) => <Pair key={c} a={dec(m.resCpu[i])} au={wording('tool-capacity-planner', 'unit-ghz')} b={dec(m.resMem[i])} bu={wording('tool-capacity-planner', 'unit-gb')} />)}
                  </MatrixRow>
                  <MatrixRow label={wording('tool-capacity-planner', 'row-util')} hint={wording('tool-capacity-planner', 'row-util-hint')}>
                    {CLASSES.map((c, i) => <Pair key={c} a={dec(m.utilCpuSz[i])} au={wording('tool-capacity-planner', 'unit-vcpu')} b={dec(m.utilMemSz[i])} bu={wording('tool-capacity-planner', 'unit-gb')} />)}
                  </MatrixRow>
                </div>
              </div>
            </Panel>
          </div>

          <div id="step-4" data-step={4} style={{ scrollMarginTop: '90px', minWidth: 0 }}>
          <Panel title={stepTitle(4, wording('tool-capacity-planner', 'cons-title'))} note={wording('tool-capacity-planner', 'cons-note')}>
            <FlowLine data="takes" label={wording('tool-capacity-planner', 'takes-from')}>{wording('tool-capacity-planner', 'step-4-takes')}</FlowLine>
            <FlowLine data="gives" label={wording('tool-capacity-planner', 'gives')}>{wording('tool-capacity-planner', 'step-4-gives')}</FlowLine>
            <div style={{ height: '14px' }} />
            {MODEL_KEYS.map((modKey, idx) => {
              const r = rows[idx];
              const cpuKey = `${modKey}Cpu` as ConsKey;
              const memKey = `${modKey}Mem` as ConsKey;
              const here = key === cpuKey ? wording('tool-capacity-planner', 'where-cpu') : key === memKey ? wording('tool-capacity-planner', 'where-memory') : null;
              return (
                <div key={modKey} style={{ padding: idx === 0 ? '0 0 16px' : '16px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '6px 12px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 600 }}>{r.label}</span>
                    {here && <span style={{ padding: '3px 9px', borderRadius: '999px', border: `1px solid color-mix(in oklch, ${TONE[tone]} 50%, transparent)`, fontFamily: MONO, fontSize: '11px', color: TONE[tone] }}>{wording('tool-capacity-planner', 'binding-badge', { where: here })}</span>}
                  </div>
                  <div style={{ marginTop: '4px', fontSize: '13px', lineHeight: 1.5, color: 'var(--mute)' }}>{modelDescs[idx]}</div>
                  <div style={{ display: 'grid', gap: '12px', marginTop: '14px' }}>
                    <ConsBar label={wording('tool-capacity-planner', 'cons-cpu')} value={r.cpu} binding={key === cpuKey} />
                    <ConsBar label={wording('tool-capacity-planner', 'cons-memory')} value={r.mem} binding={key === memKey} />
                  </div>
                </div>
              );
            })}
            <Note style={{ marginTop: '12px', fontSize: '13px' }}>
              {wording('tool-capacity-planner', 'cons-footnote')}
            </Note>
          </Panel>
          </div>
        </Columns>
      </div>

      <div id="step-5" data-step={5} style={{ marginTop: '16px', scrollMarginTop: '90px' }}>
        <Panel title={stepTitle(5, wording('tool-capacity-planner', 'result-title'))} note={wording('tool-capacity-planner', 'result-note')}>
          <Note style={{ fontSize: '13.5px' }}>{wording('tool-capacity-planner', 'result-intro')}</Note>
          <FlowLine data="takes" label={wording('tool-capacity-planner', 'takes-from')}>{wording('tool-capacity-planner', 'step-5-takes')}</FlowLine>
          <FlowLine data="gives" label={wording('tool-capacity-planner', 'gives')}>{wording('tool-capacity-planner', 'step-5-gives')}</FlowLine>
          <div style={{ marginTop: '16px' }}>
            <StatGrid items={[
              { label: wording('tool-capacity-planner', 'stat-vms'), value: fmt.int(m.totalVMs), unit: wording('tool-capacity-planner', 'unit-vms'), sub: wording('tool-capacity-planner', 'stat-vms-sub', { vcpu: fmt.int(m.totalVcpu), vram: fmt.int(m.totalVram) }) },
              { label: wording('tool-capacity-planner', 'stat-fits'), value: fmt.int(m.fitWhole), unit: wording('tool-capacity-planner', 'unit-vms'), sub: wording('tool-capacity-planner', 'stat-fits-sub', { exact }) },
              { label: wording('tool-capacity-planner', 'stat-binding'), value: fmt.pct(m.binding), tone, sub: key ? wording('tool-capacity-planner', 'stat-binding-sub', { limit }) : wording('tool-capacity-planner', 'stat-binding-none') },
            ]} />
          </div>
            <div style={{ marginTop: '18px' }}>
              <Verdict tone={tone} title={key ? <>{wording('tool-capacity-planner', 'verdict-title', { limit, percent: fmt.pct(m.binding), word })}</> : <>{wording('tool-capacity-planner', 'verdict-none')}</>}>
                {!key ? wording('tool-capacity-planner', 'verdict-none-detail')
                  : band === 'green' ? wording('tool-capacity-planner', 'verdict-green')
                  : band === 'amber' ? <>{wording('tool-capacity-planner', 'verdict-amber-before')}{' '}<b>{fmt.int(m.fitWhole)}</b>{' '}{wording('tool-capacity-planner', 'verdict-amber-after')}</>
                  : wording('tool-capacity-planner', 'verdict-red')}
              </Verdict>
            </div>
            <div style={{ marginTop: '18px' }}>
              <Actions>
                <AskButton primary seed={capacitySeed(inp, m)} label={wording('tool-capacity-planner', 'action-ask')} />
                <CopyButton text={capacityMarkdown(inp, m)} />
                <PdfButton get={() => ({ title: wording('tool-capacity-planner', 'report-title'), subtitle: wording('tool-capacity-planner', 'report-subtitle', { cores: inp.cores, memory: inp.memoryGB }), html: `<pre>${capacityMarkdown(inp, m).replace(/&/g, '&amp;').replace(/</g, '&lt;')}</pre>` })} label={wording('tool-capacity-planner', 'action-print')} />
              </Actions>
            </div>
        </Panel>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Panel title={wording('tool-capacity-planner', 'oneclass-title')} note={wording('tool-capacity-planner', 'oneclass-note')}>
          <Note style={{ fontSize: '13.5px' }}>{wording('tool-capacity-planner', 'oneclass-intro')}</Note>
          <div style={{ marginTop: '10px' }}>
            {perClass.map((c) => <OutRow key={c.name} label={wording('tool-capacity-planner', 'oneclass-label', { class: c.name })} value={`${fmt.int(c.fit)} (${fmt.num(c.exact, 2)})`} unit={bindingLabel(c.key)} />)}
          </div>
        </Panel>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <Panel title={wording('tool-capacity-planner', 'guide-title')} note={wording('tool-capacity-planner', 'guide-note')}>
            <Note>{wording('tool-capacity-planner', 'guide-text')}</Note>
            <div style={{ marginTop: '16px' }}><Cites links={reads} label={wording('tool-capacity-planner', 'cites-label')} /></div>
          </Panel>
          <Panel title={wording('tool-capacity-planner', 'sources-title')} note={wording('tool-capacity-planner', 'sources-note')}>
            <Note>{wording('tool-capacity-planner', 'sources-text', { commit })}</Note>
            <div style={{ marginTop: '16px' }}>
              <Actions>
                <Link href={`/knowledge/${KNOWLEDGE.id}`} className="h-soft12" style={{ ...btn, background: 'rgba(var(--line-rgb),.07)', fontWeight: 500 }}>{wording('tool-capacity-planner', 'open-knowledge')}</Link>
                <button type="button" onClick={() => setInp(DEFAULTS)} className="h-soft12" style={{ ...btn, border: 0, background: 'rgba(var(--line-rgb),.07)', fontWeight: 500 }}>{wording('tool-capacity-planner', 'reset')}</button>
              </Actions>
            </div>
          </Panel>
        </Columns>
      </div>
    </ToolScreen>
  );
}
