'use client';

import { useMemo, useState } from 'react';
import { fmt } from '@/site-logic/calculators/format';
import {
  CLASSES, DEFAULTS, KNOWLEDGE, bindingLabel, computeCapacity, consumptionBand, consumptionRows,
  type CapacityInput, type ConsKey,
} from '@/site-logic/calculators/capacityPlanner';
import Link from '@/user-interface/frame/PageLink';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { MONO } from '../frame/ui';
import { Cites, Instrument, Kicker, Note, NumberRow, Panel, TONE, ToolScreen, Verdict, bandTone } from './kit';
import { CLASS_COLOR, ClassCard, ClusterSum, Medal, ModelColumn, StepGap, StepIcon, Swatch, UsableBar, UsableLegend, classEdge, classTint } from './CapacityDrawings';

// Tool 07 in the Signal design. The maths is Agent E2’s planning calculator (site-logic/calculators/capacityPlanner); every
// default is a row of Agent E2’s capacity catalog (R-TOOL-002). The page is a flow of five steps drawn as pictures (R-TOOL-015):
// the class of service, the host's total and usable capacity, the consumption model and the summary at the bottom.
const READ_HREFS = ['/read/part-1/capacity-management/capacity-model', '/read/part-1/capacity-management/capacity-model#4-dimensions-of-capacity', '/read/part-1/value-management/private-cloud--public-cloud'];
const HATCH = 'repeating-linear-gradient(135deg, rgba(var(--line-rgb),.38) 0 3px, transparent 3px 6px)';

const pctOf = (x: number, scale: number) => `${Number.isFinite(x) ? Math.min(100, Math.max(0, (x / scale) * 100)) : 0}%`;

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
              <span key={CLASSES[i]} title={CLASSES[i]} style={{ flex: 'none', width: at(p), background: CLASS_COLOR[i], boxShadow: p > 0 ? 'inset -1px 0 0 var(--bg)' : undefined, transition: 'width .3s' }} />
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
function CellInput({ value, onChange, step = 1, label, big }: { value: number; onChange: (n: number) => void; step?: number; label: string; big?: boolean }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      type="number" inputMode="decimal" min={0} step={step} aria-label={label}
      value={draft ?? (Number.isFinite(value) ? String(value) : '')}
      onChange={(e) => { setDraft(e.target.value); const n = Number(e.target.value); if (e.target.value !== '' && Number.isFinite(n)) onChange(Math.max(0, n)); }}
      onBlur={() => setDraft(null)}
      className="sig-num"
      style={{ width: '100%', minWidth: 0, boxSizing: 'border-box', padding: big ? '10px 12px' : '8px 9px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: big ? '22px' : '14px', fontWeight: big ? 600 : undefined, textAlign: 'right', outline: 0 }}
    />
  );
}

/** The example mixes of the author's workbook: its three planning scenarios (Gold, Silver, Bronze VMs). */
const PRESETS: { key: 'gold' | 'silver' | 'bronze'; counts: number[] }[] = [
  { key: 'gold', counts: [6, 4, 2] },
  { key: 'silver', counts: [2, 18, 3] },
  { key: 'bronze', counts: [1, 5, 33] },
];
const STEPS = [1, 2, 3, 4, 5, 6];
const MODEL_KEYS: ('alloc' | 'res' | 'util')[] = ['alloc', 'res', 'util'];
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

export default function CapacityPlanner() {
  const wording = useWording();
  const [inp, setInp] = useState<CapacityInput>(DEFAULTS);
  const set = <K extends keyof CapacityInput>(k: K) => (v: CapacityInput[K]) => setInp((s) => ({ ...s, [k]: v }));
  const setAt = (k: 'cpuOC' | 'memOC' | 'counts' | 'vcpu' | 'cpuRes' | 'memRes' | 'cpuPeak' | 'memPeak', i: number) => (v: number) => setInp((s) => ({ ...s, [k]: s[k].map((x, j) => (j === i ? v : x)) }));
  // Steps 1 to 5 are about one host; step 6 adds the cluster's hosts and the hosts kept for HA.
  const m = useMemo(() => computeCapacity({ ...inp, hosts: 1, haHosts: 0 }), [inp]);
  const mCluster = useMemo(() => computeCapacity(inp), [inp]);
  const carrying = inp.hosts - inp.haHosts;
  const clusterOk = carrying > 0 && Number.isFinite(mCluster.fitMix);
  const clusterFit = clusterOk ? fmt.int(mCluster.fitWhole) : '';

  const key = (m.bindingKey || null) as ConsKey | null;
  const band = consumptionBand(m.binding);
  const tone = bandTone(band);
  const word = key ? (band === 'green' ? wording('tool-capacity-planner', 'word-on-target') : band === 'amber' ? wording('tool-capacity-planner', 'word-headroom') : wording('tool-capacity-planner', 'word-over')) : wording('tool-capacity-planner', 'word-none');
  const limit = key ? bindingLabel(key) : '';
  const rows = consumptionRows(m);
  const reads = [wording('tool-capacity-planner', 'read-mixed'), wording('tool-capacity-planner', 'read-dimensions'), wording('tool-capacity-planner', 'read-cloud')].map((label, i) => ({ label, href: READ_HREFS[i] }));
  const modelDescs = [wording('tool-capacity-planner', 'model-alloc-desc'), wording('tool-capacity-planner', 'model-res-desc'), wording('tool-capacity-planner', 'model-util-desc')];

  const stepNames = [wording('tool-capacity-planner', 'step-1-name'), wording('tool-capacity-planner', 'step-2-name'), wording('tool-capacity-planner', 'step-3-name'), wording('tool-capacity-planner', 'step-4-name'), wording('tool-capacity-planner', 'step-5-name'), wording('tool-capacity-planner', 'step-6-name')];
  const stepName = (n: number) => stepNames[n - 1];
  const mapNames = [stepNames[0], wording('tool-capacity-planner', 'map-name-2'), wording('tool-capacity-planner', 'map-name-3'), stepNames[3], stepNames[4], stepNames[5]];
  const mapName = (n: number) => mapNames[n - 1];
  const stepTitle = (n: number) => (
    <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 12px' }}>
      <span data-step-badge={n} style={{ fontFamily: MONO, fontSize: '11.5px', fontWeight: 400, color: 'var(--accent)', whiteSpace: 'nowrap' }}>{wording('tool-capacity-planner', 'step-number', { n })}</span>
      <span>{stepName(n)}</span>
    </span>
  );
  const jump = (n: number) => document.getElementById(`step-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const presetWords = { gold: wording('tool-capacity-planner', 'preset-gold'), silver: wording('tool-capacity-planner', 'preset-silver'), bronze: wording('tool-capacity-planner', 'preset-bronze') };
  const mapFigure = [
    CLASSES.join(' · '),
    wording('tool-capacity-planner', 'map-2', { cores: fmt.int(inp.cores), memory: fmt.int(inp.memoryGB) }),
    wording('tool-capacity-planner', 'map-3', { threads: fmt.int(m.usableCpuUtil), memory: fmt.int(m.usableMem) }),
    wording('tool-capacity-planner', 'map-4', { total: fmt.int(m.totalVMs) }),
    key ? wording('tool-capacity-planner', 'map-5', { n: fmt.int(m.fitWhole) }) : wording('tool-capacity-planner', 'map-5-none'),
    clusterOk ? wording('tool-capacity-planner', 'map-6', { n: clusterFit }) : wording('tool-capacity-planner', 'map-6-none'),
  ];
  const leads = [wording('tool-capacity-planner', 'step-1-lead'), '', wording('tool-capacity-planner', 'step-3-lead'), wording('tool-capacity-planner', 'step-4-lead'), wording('tool-capacity-planner', 'step-5-lead'), wording('tool-capacity-planner', 'step-6-lead')];
  const lead = (n: number) => (leads[n - 1] ? <Note style={{ marginBottom: '16px', fontSize: '15px' }}>{leads[n - 1]}</Note> : null);
  const step = (n: number, children: React.ReactNode) => (
    <div id={`step-${n}`} data-step={n} style={{ scrollMarginTop: '90px', minWidth: 0 }}>
      <Panel title={stepTitle(n)}>{lead(n)}{children}</Panel>
    </div>
  );

  // The host's total in three regions: the hypervisor's share, the buffer (a percentage of the total) and what is left.
  const ghzTotal = inp.cores * inp.cpuSpeed;
  const thrParts = { hyp: inp.hypCpu, buf: m.threads * inp.bufCpu / 100, };
  const ghzParts = { hyp: inp.sysRes, buf: ghzTotal * inp.bufCpu / 100, };
  const memParts = { hyp: inp.hypMem, buf: inp.memoryGB * inp.bufMem / 100, };
  const figures = [
    { cpu: CLASSES.map((_, k) => ({ value: m.allocCpu[k], ratio: inp.cpuOC[k] })), mem: CLASSES.map((_, k) => ({ value: m.allocMem[k], ratio: inp.memOC[k] })), cpuUnit: wording('tool-capacity-planner', 'unit-vcpu'), memUnit: wording('tool-capacity-planner', 'unit-gb') , cpuParts: thrParts, memParts },
    { cpu: [{ value: m.maxCpuRes, ratio: 1 }], mem: [{ value: m.usableMem, ratio: 1 }], cpuUnit: wording('tool-capacity-planner', 'unit-ghz'), memUnit: wording('tool-capacity-planner', 'unit-gb') , cpuParts: ghzParts, memParts },
    { cpu: [{ value: m.usableCpuUtil, ratio: 1 }], mem: [{ value: m.usableMem, ratio: 1 }], cpuUnit: wording('tool-capacity-planner', 'unit-threads'), memUnit: wording('tool-capacity-planner', 'unit-gb') , cpuParts: thrParts, memParts },
  ];
  const share = (k: number) => (m.totalVMs > 0 ? inp.counts[k] / m.totalVMs : 0);
  const classHead = (
    <div style={{ display: 'grid', gridTemplateColumns: matrixCols, gap: '8px', padding: '10px 0', borderBottom: '1px solid rgba(var(--line-rgb),.1)' }}>
      <span />
      {CLASSES.map((c, i) => (
        <span key={c} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', fontSize: '13.5px', fontWeight: 600 }}><Medal i={i} size={18} />{c}</span>
      ))}
    </div>
  );
  const matrixRow = (label: string, hint: string | undefined, cell: (c: string) => string, field: 'vcpu' | 'cpuOC' | 'memOC' | 'cpuRes' | 'memRes' | 'cpuPeak' | 'memPeak', stepBy = 1) => (
    <MatrixRow label={label} hint={hint}>
      {CLASSES.map((c, i) => <CellInput key={c} label={cell(c)} step={stepBy} value={inp[field][i]} onChange={setAt(field, i)} />)}
    </MatrixRow>
  );

  return (
    <ToolScreen plain title={wording('tool-capacity-planner', 'page-title')}>
      <nav aria-label={wording('tool-capacity-planner', 'map-label')} data-flow-map>
        <ol className="cap-flow">
          {STEPS.map((n) => (
            <li key={n}>
              <a href={`#step-${n}`} data-map-box={n} aria-label={`${wording('tool-capacity-planner', 'step-number', { n })}: ${mapName(n)}: ${mapFigure[n - 1]}`} onClick={(e) => { e.preventDefault(); jump(n); }} className="h-soft12">
                <StepIcon n={n} />
                <span style={{ display: 'block', minWidth: 0 }}>
                  <span style={{ display: 'block', fontSize: '16px', fontWeight: 600, lineHeight: 1.25 }}>{mapName(n)}</span>
                  <span style={{ display: 'block', marginTop: '6px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>{mapFigure[n - 1]}</span>
                </span>
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div style={{ marginTop: '28px' }}>
        {step(1, (
          <>
            <div className="cap-cards">
              {CLASSES.map((c, i) => <ClassCard key={c} i={i} vcpu={inp.vcpu[i]} cpuRes={inp.cpuRes[i]} cpuOC={inp.cpuOC[i]} memOC={inp.memOC[i]} />)}
            </div>
            <div style={{ overflowX: 'auto', marginTop: '18px' }}>
              <div style={{ minWidth: '300px' }}>
                {classHead}
                {matrixRow(wording('tool-capacity-planner', 'row-vcpu'), undefined, (c) => wording('tool-capacity-planner', 'cell-vcpu', { class: c }), 'vcpu')}
                {matrixRow(wording('tool-capacity-planner', 'row-cpu-oc'), wording('tool-capacity-planner', 'row-cpu-oc-hint'), (c) => wording('tool-capacity-planner', 'cell-cpu-oc', { class: c }), 'cpuOC')}
                {matrixRow(wording('tool-capacity-planner', 'row-mem-oc'), wording('tool-capacity-planner', 'row-mem-oc-hint'), (c) => wording('tool-capacity-planner', 'cell-mem-oc', { class: c }), 'memOC', 0.1)}
                <details data-more-settings style={{ marginTop: '6px' }}>
                  <summary style={{ cursor: 'pointer', padding: '10px 0', fontSize: '14px', color: 'var(--ink3)' }}>{wording('tool-capacity-planner', 'more-settings')}</summary>
                  {matrixRow(wording('tool-capacity-planner', 'row-cpu-res'), wording('tool-capacity-planner', 'row-cpu-res-hint'), (c) => wording('tool-capacity-planner', 'cell-cpu-res', { class: c }), 'cpuRes', 0.025)}
                  {matrixRow(wording('tool-capacity-planner', 'row-mem-res'), wording('tool-capacity-planner', 'row-mem-res-hint'), (c) => wording('tool-capacity-planner', 'cell-mem-res', { class: c }), 'memRes', 0.05)}
                  {matrixRow(wording('tool-capacity-planner', 'row-cpu-peak'), wording('tool-capacity-planner', 'row-cpu-peak-hint'), (c) => wording('tool-capacity-planner', 'cell-cpu-peak', { class: c }), 'cpuPeak', 0.05)}
                  {matrixRow(wording('tool-capacity-planner', 'row-mem-peak'), wording('tool-capacity-planner', 'row-mem-peak-hint'), (c) => wording('tool-capacity-planner', 'cell-mem-peak', { class: c }), 'memPeak', 0.05)}
                </details>
                <NumberRow label={wording('tool-capacity-planner', 'ram-per-vcpu')} value={inp.ramPerVcpu} onChange={set('ramPerVcpu')} min={0} unit={wording('tool-capacity-planner', 'unit-gb')} />
              </div>
            </div>
          </>
        ))}
        <StepGap />
        {step(2, (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '8px 40px', alignItems: 'start' }}>
            <div data-step2-column="cpu">
              <NumberRow label={wording('tool-capacity-planner', 'cpu-cores')} value={inp.cores} onChange={set('cores')} min={0} unit={wording('tool-capacity-planner', 'unit-cores')} />
              <NumberRow label={wording('tool-capacity-planner', 'cpu-threads')} value={inp.threadsPerCore} onChange={set('threadsPerCore')} min={1} unit={wording('tool-capacity-planner', 'unit-per-core')} />
              <NumberRow label={wording('tool-capacity-planner', 'cpu-speed')} hint={wording('tool-capacity-planner', 'cpu-speed-hint')} value={inp.cpuSpeed} onChange={set('cpuSpeed')} min={0} step={0.1} unit={wording('tool-capacity-planner', 'unit-ghz')} />
            </div>
            <div data-step2-column="memory">
              <NumberRow label={wording('tool-capacity-planner', 'physical-memory')} value={inp.memoryGB} onChange={set('memoryGB')} min={0} unit={wording('tool-capacity-planner', 'unit-gb')} />
            </div>
          </div>
        ))}
        <StepGap />
        {step(3, (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: '8px 40px', alignItems: 'start' }}>
              <div>
                <NumberRow label={wording('tool-capacity-planner', 'hyp-cpu')} value={inp.hypCpu} onChange={set('hypCpu')} min={0} unit={wording('tool-capacity-planner', 'unit-threads')} />
                <NumberRow label={wording('tool-capacity-planner', 'sys-res')} value={inp.sysRes} onChange={set('sysRes')} min={0} unit={wording('tool-capacity-planner', 'unit-ghz')} />
                <NumberRow label={wording('tool-capacity-planner', 'hyp-mem')} value={inp.hypMem} onChange={set('hypMem')} min={0} unit={wording('tool-capacity-planner', 'unit-gb')} />
                <NumberRow label={wording('tool-capacity-planner', 'buffer-cpu')} hint={wording('tool-capacity-planner', 'buffer-hint')} value={inp.bufCpu} onChange={set('bufCpu')} min={0} max={100} unit="%" />
                <NumberRow label={wording('tool-capacity-planner', 'buffer-mem')} value={inp.bufMem} onChange={set('bufMem')} min={0} max={100} unit="%" />
              </div>
              <div style={{ display: 'grid', gap: '16px', paddingTop: '14px' }}>
                <UsableBar label={wording('tool-capacity-planner', 'bar-cpu')} total={m.threads} overhead={inp.hypCpu} buffer={m.threads * inp.bufCpu / 100} unit={wording('tool-capacity-planner', 'unit-threads')} />
                <UsableBar label={wording('tool-capacity-planner', 'bar-cpu-ghz')} total={inp.cores * inp.cpuSpeed} overhead={inp.sysRes} buffer={inp.cores * inp.cpuSpeed * inp.bufCpu / 100} unit={wording('tool-capacity-planner', 'unit-ghz')} />
                <UsableBar label={wording('tool-capacity-planner', 'bar-memory')} total={inp.memoryGB} overhead={inp.hypMem} buffer={inp.memoryGB * inp.bufMem / 100} unit={wording('tool-capacity-planner', 'unit-gb')} />
                <UsableLegend />
              </div>
            </div>
            <div data-models="usable" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: '14px', marginTop: '22px' }}>
              {MODEL_KEYS.map((mk, idx) => (
                <ModelColumn key={mk} title={rows[idx].label} desc={modelDescs[idx]} figures={figures[idx]} byClass={idx === 0} />
              ))}
            </div>
          </>
        ))}
        <StepGap />
        {step(4, (
          <>
            <div role="group" aria-label={wording('tool-capacity-planner', 'presets-label')} data-presets style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
              <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>{wording('tool-capacity-planner', 'presets-label')}</span>
              {PRESETS.map((pr) => (
                <button key={pr.key} type="button" data-preset={pr.key} onClick={() => setInp((st) => ({ ...st, counts: pr.counts }))} className="h-soft12" style={{ padding: '8px 14px', border: 0, borderRadius: '8px', background: 'rgba(var(--line-rgb),.07)', fontSize: '13.5px', fontWeight: 500 }}>{presetWords[pr.key]}</button>
              ))}
            </div>
            <div data-count-cards style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
              {CLASSES.map((c, i) => (
                <div key={c} data-count-card={c} style={{ flex: '1 1 260px', maxWidth: '340px', minWidth: 0, padding: '14px 16px', borderRadius: '14px', border: `1px solid ${classEdge(i)}`, background: classTint(i) }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Medal i={i} size={34} />
                    <span style={{ flex: 1, fontSize: '16px', fontWeight: 600 }}>{c}</span>
                    <div style={{ width: '96px' }}><CellInput big label={wording('tool-capacity-planner', 'cell-count', { class: c })} value={inp.counts[i]} onChange={setAt('counts', i)} /></div>
                  </div>
                  <div style={{ marginTop: '8px', fontSize: '14px', fontWeight: 600, color: 'var(--ink)' }}>{wording('tool-capacity-planner', 'mix-share', { share: fmt.pct(share(i)) })}</div>
                </div>
              ))}
            </div>
            <div data-mix style={{ marginTop: '22px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', fontSize: '14px', color: 'var(--ink3)' }}>
                <span>{wording('tool-capacity-planner', 'mix-bar-title')}</span>
                <span data-mix-total style={{ fontFamily: MONO, fontSize: '15px', fontWeight: 600, color: 'var(--ink)', fontVariantNumeric: 'tabular-nums' }}>{fmt.int(m.totalVMs)}<span style={{ fontSize: '11.5px', fontWeight: 400, color: 'var(--mute)' }}> {wording('tool-capacity-planner', 'unit-vms')}</span></span>
              </div>
              <div aria-hidden data-mix-bar style={{ display: 'flex', height: '14px', marginTop: '6px', borderRadius: '7px', overflow: 'hidden', background: 'rgba(var(--line-rgb),.08)' }}>
                {CLASSES.map((c, i) => <span key={c} style={{ width: pctOf(share(i), 1), background: CLASS_COLOR[i], transition: 'width .3s' }} />)}
              </div>
            </div>
            <div data-models="consumption" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,280px),1fr))', gap: '14px', marginTop: '28px' }}>
              {MODEL_KEYS.map((modKey, idx) => {
                const r = rows[idx];
                const cpuKey = `${modKey}Cpu` as ConsKey;
                const memKey = `${modKey}Mem` as ConsKey;
                const here = key === cpuKey ? wording('tool-capacity-planner', 'where-cpu') : key === memKey ? wording('tool-capacity-planner', 'where-memory') : null;
                return (
                  <div key={modKey} data-model-card={modKey} style={{ minWidth: 0, padding: '16px', borderRadius: '14px', border: '1px solid rgba(var(--line-rgb),.12)', background: 'var(--bg)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '6px 12px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 600 }}>{r.label}</span>
                      {here && <span style={{ padding: '3px 9px', borderRadius: '999px', border: `1px solid color-mix(in oklch, ${TONE[tone]} 50%, transparent)`, fontFamily: MONO, fontSize: '11px', color: TONE[tone] }}>{wording('tool-capacity-planner', 'binding-badge', { where: here })}</span>}
                    </div>
                    <div style={{ marginTop: '4px', minHeight: '38px', fontSize: '13px', lineHeight: 1.45, color: 'var(--mute)' }}>{modelDescs[idx]}</div>
                    <div style={{ display: 'grid', gap: '12px', marginTop: '14px' }}>
                      <ConsBar label={wording('tool-capacity-planner', 'cons-cpu')} value={r.cpu} binding={key === cpuKey} />
                      <ConsBar label={wording('tool-capacity-planner', 'cons-memory')} value={r.mem} binding={key === memKey} />
                    </div>
                  </div>
                );
              })}
            </div>
            <Note style={{ marginTop: '14px', fontSize: '13px' }}>{wording('tool-capacity-planner', 'cons-footnote')}</Note>
          </>
        ))}
        <StepGap />
        <div id="step-5" data-step={5} style={{ scrollMarginTop: '90px' }}>
          <Panel title={stepTitle(5)}>
            {lead(5)}
            <Instrument>
              <Kicker>{wording('tool-capacity-planner', 'fits-kicker')}</Kicker>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginTop: '14px' }}>
                <span data-fit-number style={{ fontSize: 'clamp(64px,8vw,104px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.9, fontVariantNumeric: 'tabular-nums' }}>{fmt.int(m.fitWhole)}</span>
                <span style={{ fontFamily: MONO, fontSize: '16px', color: 'var(--mute)' }}>{wording('tool-capacity-planner', 'unit-vms')}</span>
              </div>
              <div style={{ marginTop: '10px', fontSize: '15px', lineHeight: 1.5, color: 'var(--ink3)' }}>
                {key ? wording('tool-capacity-planner', 'fits-line', { limit, total: fmt.int(m.totalVMs) }) : wording('tool-capacity-planner', 'fits-none')}
              </div>
              <div style={{ marginTop: '22px' }}>
                <div style={{ marginBottom: '10px', fontFamily: MONO, fontSize: '11px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--dim)' }}>{key ? wording('tool-capacity-planner', 'by-class', { limit }) : wording('tool-capacity-planner', 'the-host')}</div>
                <HostBar parts={key ? m.parts[key] : null} total={m.binding} counts={inp.counts} />
              </div>
            </Instrument>
            <div style={{ marginTop: '16px' }}>
              <Verdict tone={tone} title={key ? <>{wording('tool-capacity-planner', 'verdict-title', { limit, percent: fmt.pct(m.binding), word })}</> : <>{wording('tool-capacity-planner', 'verdict-none')}</>}>
                {!key ? wording('tool-capacity-planner', 'verdict-none-detail')
                  : band === 'green' ? wording('tool-capacity-planner', 'verdict-green')
                  : band === 'amber' ? <>{wording('tool-capacity-planner', 'verdict-amber-before')}{' '}<b>{fmt.int(m.fitWhole)}</b>{' '}{wording('tool-capacity-planner', 'verdict-amber-after')}</>
                  : wording('tool-capacity-planner', 'verdict-red')}
              </Verdict>
            </div>
          </Panel>
        </div>
        <StepGap />
        {step(6, (
          <>
            <ClusterSum hosts={inp.hosts} ha={inp.haHosts} fit={clusterOk ? clusterFit : null} />
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,380px),1fr))', gap: '0 40px', marginTop: '16px' }}>
              <NumberRow label={wording('tool-capacity-planner', 'hosts-in-cluster')} value={inp.hosts} onChange={set('hosts')} min={1} unit={wording('tool-capacity-planner', 'unit-hosts')} />
              <NumberRow label={wording('tool-capacity-planner', 'hosts-ha')} value={inp.haHosts} onChange={set('haHosts')} min={0} unit={wording('tool-capacity-planner', 'unit-hosts')} />
            </div>
          </>
        ))}
      </div>

      <div style={{ marginTop: '16px' }}>
        <Panel title={wording('tool-capacity-planner', 'reference-title')}>
          <Note>{wording('tool-capacity-planner', 'reference-text')}</Note>
          <div style={{ marginTop: '16px' }}>
            <Link href={`/knowledge/${KNOWLEDGE.id}`} className="h-soft12" style={{ display: 'inline-flex', alignItems: 'center', padding: '12px 18px', borderRadius: '9px', fontSize: '14.5px', fontWeight: 500, background: 'rgba(var(--line-rgb),.07)' }}>{wording('tool-capacity-planner', 'open-knowledge')}</Link>
          </div>
          <div style={{ marginTop: '16px' }}><Cites links={reads} label={wording('tool-capacity-planner', 'cites-label')} /></div>
        </Panel>
      </div>
    </ToolScreen>
  );
}
