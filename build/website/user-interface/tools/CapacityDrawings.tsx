'use client';

import { fmt } from '@/site-logic/calculators/format';
import { CLASSES } from '@/site-logic/calculators/capacityPlanner';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { MONO } from '../frame/ui';

// The drawings of the capacity planner: the three classes in their real-world colours, the VM-and-host card of step 1,
// the row of hosts of step 2, the bars of usable capacity of step 3 and the three models side by side. They hold no
// number of their own: each one is handed the live figures by CapacityPlanner (R-TOOL-015).

/** Gold, silver and bronze as the metals look: the colours are set per theme in signal.css. */
export const CLASS_COLOR = ['var(--gold)', 'var(--silver)', 'var(--bronze)'];
/** A class's tinted card background and border: the metal's colour over the panel. */
export const classTint = (i: number, pct = 13) => `color-mix(in oklch, ${CLASS_COLOR[i]} ${pct}%, var(--panel))`;
export const classEdge = (i: number, pct = 55) => `color-mix(in oklch, ${CLASS_COLOR[i]} ${pct}%, transparent)`;
const EDGE = 'rgba(var(--line-rgb),.32)';
const HATCH = 'repeating-linear-gradient(135deg, rgba(var(--line-rgb),.42) 0 3px, transparent 3px 6px)';
const pctOf = (x: number, scale: number) => `${Number.isFinite(x) && scale > 0 ? Math.min(100, Math.max(0, (x / scale) * 100)) : 0}%`;
const dec = (x: number) => (Number.isFinite(x) ? x.toLocaleString('en-GB', { maximumFractionDigits: 2 }) : fmt.int(NaN));

/** A medal in the colour of its class. */
export function Medal({ i, size = 22 }: { i: number; size?: number }) {
  return (
    <svg aria-hidden width={size} height={size} viewBox="0 0 24 24" style={{ flex: 'none' }}>
      <path d="M7.5 14 5 22l7-3 7 3-2.5-8z" fill={CLASS_COLOR[i]} opacity=".55" />
      <circle cx="12" cy="9.5" r="7" fill={CLASS_COLOR[i]} stroke={EDGE} strokeWidth="1" />
      <circle cx="12" cy="9.5" r="4" fill="none" stroke="rgba(0,0,0,.28)" strokeWidth="1" />
    </svg>
  );
}

export function Swatch({ i }: { i: number }) {
  return <span aria-hidden style={{ width: '12px', height: '12px', flex: 'none', borderRadius: '50%', background: CLASS_COLOR[i], border: `1px solid ${EDGE}` }} />;
}

/** The small picture in each box of the map. */
export function StepIcon({ n }: { n: number }) {
  const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  if (n === 1) return <span style={{ display: 'inline-flex', gap: '2px' }}><Medal i={0} size={26} /><Medal i={1} size={26} /><Medal i={2} size={26} /></span>;
  return (
    <svg aria-hidden width="34" height="34" viewBox="0 0 32 32" style={{ color: 'var(--ink3)' }}>
      {n === 2 && <><rect x="4" y="5" width="24" height="9" rx="2" {...stroke} /><rect x="4" y="18" width="24" height="9" rx="2" {...stroke} /><circle cx="9" cy="9.5" r="1" fill="currentColor" /><circle cx="9" cy="22.5" r="1" fill="currentColor" /></>}
      {n === 3 && <><rect x="4" y="5" width="24" height="22" rx="3" {...stroke} strokeDasharray="3 3" /><rect x="8" y="9" width="16" height="14" rx="2" fill="var(--accent)" opacity=".75" /></>}
      {n === 4 && <><rect x="3" y="11" width="13" height="10" rx="2" fill="var(--gold)" /><rect x="16" y="11" width="8" height="10" fill="var(--silver)" /><rect x="24" y="11" width="5" height="10" rx="2" fill="var(--bronze)" /></>}
      {n === 6 && <><rect x="3" y="9" width="11" height="14" rx="2.5" fill="var(--capacity)" fillOpacity=".85" /><path d="M17 16h4M19 14v4" {...stroke} /><rect x="23" y="9" width="7" height="14" rx="2.5" {...stroke} stroke="var(--availability)" strokeDasharray="3 2" /></>}
      {n === 5 && <><circle cx="16" cy="16" r="12" {...stroke} /><circle cx="16" cy="16" r="6.5" {...stroke} /><circle cx="16" cy="16" r="1.6" fill="currentColor" /></>}
    </svg>
  );
}

/** Small squares, up to a limit; the first `solid` are filled and the rest are outlines. */
function Squares({ count, solid, color, size = 9 }: { count: number; solid: number; color: string; size?: number }) {
  const n = Math.max(0, Math.min(24, Math.round(Number.isFinite(count) ? count : 0)));
  return (
    <span aria-hidden style={{ display: 'flex', flexWrap: 'wrap', gap: '3px', maxWidth: `${(size + 3) * 8}px` }}>
      {Array.from({ length: n }, (_, k) => (
        <span key={k} style={{ width: `${size}px`, height: `${size}px`, borderRadius: '2px', background: k < solid ? color : 'transparent', border: `1.5px solid ${color}` }} />
      ))}
    </span>
  );
}

/** A bar with a tick at 1x: the solid part is the host itself, the hatched part is what the overcommit adds. */
function StretchBar({ ratio, color, scale }: { ratio: number; color: string; scale: number }) {
  const r = Number.isFinite(ratio) ? ratio : 0;
  return (
    <span aria-hidden style={{ position: 'relative', display: 'block', height: '10px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
      <span style={{ position: 'absolute', inset: '0 auto 0 0', width: pctOf(Math.min(1, r), scale), background: color }} />
      {r > 1 && <span style={{ position: 'absolute', top: 0, bottom: 0, left: pctOf(1, scale), width: pctOf(r - 1, scale), background: `repeating-linear-gradient(135deg, ${color} 0 3px, transparent 3px 6px)` }} />}
    </span>
  );
}

/** Step 1: one class, drawn as the VM and the host it implies, side by side. */
export function ClassCard({ i, vcpu, cpuRes, cpuOC, memOC }: { i: number; vcpu: number; cpuRes: number; cpuOC: number; memOC: number }) {
  const wording = useWording();
  const color = CLASS_COLOR[i];
  const reserved = `${dec(cpuRes * 100)}%`;
  const label: React.CSSProperties = { fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' };
  const sub: React.CSSProperties = { fontFamily: MONO, fontSize: '12px', color: 'var(--ink3)' };
  return (
    <div data-class-card={CLASSES[i]} style={{ minWidth: 0, padding: '16px', borderRadius: '16px', border: `1px solid ${classEdge(i)}`, background: classTint(i) }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '18px', fontWeight: 600 }}><Medal i={i} size={26} />{CLASSES[i]}</div>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 28px minmax(0,1fr)', gap: '8px', alignItems: 'center', marginTop: '16px' }}>
        <div data-card-vm style={{ minWidth: 0, display: 'grid', gap: '8px', alignContent: 'start' }}>
          <span style={label}>{wording('tool-capacity-planner', 'card-vm')}</span>
          <Squares count={vcpu} solid={Math.round(Math.max(0, vcpu) * (Number.isFinite(cpuRes) ? cpuRes : 0))} color={color} />
          <span style={sub}>{wording('tool-capacity-planner', 'vm-size', { vcpu: fmt.int(vcpu) })}</span>
          <span style={{ ...sub, color: 'var(--mute)' }}>{wording('tool-capacity-planner', 'vm-reserved', { share: reserved })}</span>
        </div>
        <svg aria-hidden width="28" height="20" viewBox="0 0 28 20" style={{ color: 'var(--mute)' }}>
          <path d="M3 10h22M7 5l-5 5 5 5M21 5l5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <div data-card-host style={{ minWidth: 0, display: 'grid', gap: '8px', alignContent: 'start' }}>
          <span style={label}>{wording('tool-capacity-planner', 'card-host')}</span>
          <span style={{ display: 'block', padding: '6px', borderRadius: '8px', border: `1.5px solid ${EDGE}`, background: 'var(--panel)' }}>
            <Squares count={Math.max(1, cpuOC)} solid={Math.max(1, Math.round(cpuOC))} color={color} />
          </span>
          <span style={sub}>{wording('tool-capacity-planner', 'host-cpu-oc', { ratio: dec(cpuOC) })}</span>
          <StretchBar ratio={memOC} color={color} scale={Math.max(2, memOC)} />
          <span style={sub}>{wording('tool-capacity-planner', 'host-mem-oc', { ratio: dec(memOC) })}</span>
        </div>
      </div>
    </div>
  );
}

/** The two pillars of operations that step 6 adds together, each with a colour of its own. */
export const PILLAR_CAPACITY = 'var(--capacity)';
export const PILLAR_AVAILABILITY = 'var(--availability)';

/** A row of host icons: filled for hosts that run VMs, dashed for hosts kept for HA. */
export function HostIcons({ n, dashed, color }: { n: number; dashed: boolean; color: string }) {
  const count = Math.max(0, Math.min(16, Math.round(Number.isFinite(n) ? n : 0)));
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', minHeight: '36px' }}>
      {Array.from({ length: count }, (_, k) => (
        <svg key={k} aria-hidden data-host-icon={dashed ? 'ha' : 'run'} width="40" height="34" viewBox="0 0 44 36">
          {[3, 20].map((y) => <rect key={y} x="2" y={y} width="40" height="13" rx="3" fill={dashed ? 'none' : color} fillOpacity=".8" stroke={color} strokeWidth="2" strokeDasharray={dashed ? '4 3' : undefined} />)}
        </svg>
      ))}
    </div>
  );
}

/** Step 6: the cluster is capacity plus availability. */
export function ClusterSum({ hosts, ha, fit }: { hosts: number; ha: number; fit: string | null }) {
  const wording = useWording();
  const total = Math.max(1, Number.isFinite(hosts) ? hosts : 1);
  const kept = Math.max(0, Math.min(total, Number.isFinite(ha) ? ha : 0));
  const pillar = (key: string, color: string, name: string, sub: string, icons: React.ReactNode) => (
    <div data-pillar={key} style={{ flex: '1 1 200px', minWidth: 0, padding: '16px', borderRadius: '16px', border: `1.5px solid color-mix(in oklch, ${color} 60%, transparent)`, background: `color-mix(in oklch, ${color} 12%, var(--panel))` }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '9px', fontSize: '17px', fontWeight: 600 }}><span aria-hidden style={{ width: '12px', height: '12px', borderRadius: '3px', background: color }} />{name}</div>
      <div style={{ margin: '12px 0 8px' }}>{icons}</div>
      <div style={{ fontSize: '13px', color: 'var(--mute)' }}>{sub}</div>
    </div>
  );
  const sign = (c: string) => <span aria-hidden style={{ flex: 'none', alignSelf: 'center', fontSize: '32px', fontWeight: 300, color: 'var(--mute)' }}>{c}</span>;
  return (
    <div data-cluster-sum style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', alignItems: 'stretch' }}>
      {pillar('capacity', PILLAR_CAPACITY, wording('tool-capacity-planner', 'pillar-capacity'), wording('tool-capacity-planner', 'pillar-capacity-sub'), <HostIcons n={total - kept} dashed={false} color={PILLAR_CAPACITY} />)}
      {sign('+')}
      {pillar('availability', PILLAR_AVAILABILITY, wording('tool-capacity-planner', 'pillar-availability'), wording('tool-capacity-planner', 'pillar-availability-sub'), <HostIcons n={kept} dashed color={PILLAR_AVAILABILITY} />)}
      {sign('=')}
      <div data-pillar="cluster" style={{ flex: '1 1 220px', minWidth: 0, padding: '16px', borderRadius: '16px', border: '1px solid rgba(var(--line-rgb),.2)', background: 'linear-gradient(180deg,var(--card-a),var(--card-b))' }}>
        <div style={{ fontSize: '17px', fontWeight: 600 }}>{wording('tool-capacity-planner', 'pillar-cluster')}</div>
        {fit === null ? (
          <div data-cluster-none style={{ margin: '10px 0 6px', fontSize: '15px', lineHeight: 1.5, color: 'var(--ink3)' }}>{wording('tool-capacity-planner', 'pillar-cluster-none')}</div>
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', margin: '10px 0 6px' }}>
              <span data-cluster-fit style={{ fontSize: 'clamp(44px,5vw,64px)', fontWeight: 500, letterSpacing: '-.04em', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{fit}</span>
              <span style={{ fontFamily: MONO, fontSize: '14px', color: 'var(--mute)' }}>{wording('tool-capacity-planner', 'unit-vms')}</span>
            </div>
            <div style={{ fontSize: '13px', color: 'var(--mute)' }}>{wording('tool-capacity-planner', 'pillar-cluster-sub')}</div>
          </>
        )}
      </div>
    </div>
  );
}

/** Step 3: total capacity of one host in three regions: the hypervisor's share (hatched), the usable part (filled) and the buffer. */
export function UsableBar({ label, total, overhead, buffer, unit, color = 'var(--accent)' }: { label: string; total: number; overhead: number; buffer: number; unit: string; color?: string }) {
  const wording = useWording();
  const usable = total - overhead - buffer;
  return (
    <div data-usable-bar>
      <div style={{ fontSize: '14px', color: 'var(--ink3)' }}>{label}</div>
      <div style={{ display: 'flex', height: '14px', marginTop: '6px', borderRadius: '7px', overflow: 'hidden', border: '1px solid rgba(var(--line-rgb),.18)', background: 'var(--bg)' }}>
        <span data-bar-part="hypervisor" title={wording('tool-capacity-planner', 'bar-hypervisor')} style={{ width: pctOf(overhead, total), background: HATCH }} />
        <span data-bar-part="usable" title={wording('tool-capacity-planner', 'bar-usable')} style={{ flex: 1, background: color, opacity: 0.85 }} />
        <span data-bar-part="buffer" title={wording('tool-capacity-planner', 'bar-buffer')} style={{ width: pctOf(buffer, total), background: BUFFER_COLOR }} />
      </div>
      <ThreeNumbers hyp={overhead} usable={usable} buf={buffer} unit={unit} color={color} />
    </div>
  );
}
const BUFFER_COLOR = '#d4467d';
/** The three numbers under a bar: hypervisor, usable and buffer, each with its colour and unit. The bar is the total. */
function ThreeNumbers({ hyp, usable, buf, unit, color }: { hyp: number; usable: number; buf: number; unit: string; color: string }) {
  const wording = useWording();
  const num: React.CSSProperties = { display: 'inline-flex', alignItems: 'baseline', gap: '5px', fontFamily: MONO, fontSize: '12.5px', color: 'var(--ink)', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' };
  const dot = (bg: string): React.CSSProperties => ({ width: '10px', height: '8px', borderRadius: '2px', background: bg, alignSelf: 'center' });
  const small: React.CSSProperties = { fontSize: '10.5px', color: 'var(--mute)' };
  return (
    <span style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 14px', marginTop: '6px' }}>
      <span data-model-number="hypervisor" title={wording('tool-capacity-planner', 'bar-hypervisor')} style={num}><span aria-hidden style={dot(HATCH)} />{fmt.int(hyp)}<span style={small}>{unit}</span></span>
      <span data-model-number="usable" title={wording('tool-capacity-planner', 'bar-usable')} style={num}><span aria-hidden style={dot(color)} />{fmt.int(usable)}<span style={small}>{unit}</span></span>
      <span data-model-number="buffer" title={wording('tool-capacity-planner', 'bar-buffer')} style={num}><span aria-hidden style={dot(BUFFER_COLOR)} />{fmt.int(buf)}<span style={small}>{unit}</span></span>
    </span>
  );
}
export function UsableLegend() {
  const wording = useWording();
  return (
    <div style={{ display: 'flex', gap: '18px', marginTop: '10px', fontSize: '12.5px', color: 'var(--mute)' }}>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><span aria-hidden style={{ width: '14px', height: '10px', borderRadius: '3px', background: HATCH, border: '1px solid rgba(var(--line-rgb),.25)' }} />{wording('tool-capacity-planner', 'bar-hypervisor')}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><span aria-hidden style={{ width: '14px', height: '10px', borderRadius: '3px', background: 'var(--accent)', opacity: 0.85 }} />{wording('tool-capacity-planner', 'bar-usable')}</span>
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}><span aria-hidden style={{ width: '14px', height: '10px', borderRadius: '3px', background: BUFFER_COLOR }} />{wording('tool-capacity-planner', 'bar-buffer')}</span>
    </div>
  );
}

/** What one line of a model draws: the hypervisor's and the buffer's share of the host, in the unit of the host. */
export type ModelParts = { hyp: number; buf: number };

/** The total length of one line, in the unit of its figures: hypervisor + usable + buffer, each stretched by the line's overcommit. */
const lineTotal = (value: number, ratio: number, parts: ModelParts) => {
  const r = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  return value + (parts.hyp + parts.buf) * r;
};

/** One line of a model: a name, a bar that is the total of three regions (hypervisor, usable, buffer) with no empty part,
 *  and the three numbers under it. `den` is the length that fills the whole width. */
function ModelLine({ name, value, unit, ratio, den, color, parts }: { name: string; value: number; unit: string; ratio: number; den: number; color: string; parts: ModelParts }) {
  const r = Number.isFinite(ratio) && ratio > 0 ? ratio : 1;
  const hyp = parts.hyp * r, buf = parts.buf * r;
  const at = (x: number) => `${den > 0 ? Math.min(100, Math.max(0, (x / den) * 100)) : 0}%`;
  return (
    <div data-model-line style={{ display: 'grid', gridTemplateColumns: name ? '64px minmax(0,1fr)' : 'minmax(0,1fr)', gap: '4px 10px', alignItems: 'center' }}>
      {name && <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>{name}</span>}
      <div style={{ display: 'grid', gap: '6px', minWidth: 0 }}>
        <span aria-hidden data-line-bar style={{ display: 'flex', height: '10px', borderRadius: '999px', overflow: 'hidden', width: at(lineTotal(value, ratio, parts)) }}>
          <span data-bar-part="hypervisor" style={{ width: `${(hyp / lineTotal(value, ratio, parts)) * 100}%`, background: HATCH }} />
          <span data-bar-part="usable" style={{ width: `${(value / lineTotal(value, ratio, parts)) * 100}%`, background: color }} />
          <span data-bar-part="buffer" style={{ width: `${(buf / lineTotal(value, ratio, parts)) * 100}%`, background: BUFFER_COLOR }} />
        </span>
        <ThreeNumbers hyp={hyp} usable={value} buf={buf} unit={unit} color={color} />
      </div>
    </div>
  );
}

type ModelFigures = {
  /** Allocation: one figure per class, with the overcommit that stretches it. Reservation and utilisation: one figure. */
  cpu: { value: number; ratio: number }[]; mem: { value: number; ratio: number }[];
  cpuUnit: string; memUnit: string;
  cpuParts: ModelParts; memParts: ModelParts;
};

/** Step 3: the capacity of the host read under one model, as bars of hypervisor, usable and buffer. The allocation model is
 *  grouped by class, each class with its CPU line and its memory line; the three classes share one length for the CPU and one
 *  for the memory, so that the bars compare. The others are drawn once, filling the width. */
export function ModelColumn({ title, desc, figures, byClass }: { title: string; desc: string; figures: ModelFigures; byClass: boolean }) {
  const wording = useWording();
  const label: React.CSSProperties = { fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--dim)' };
  const cpuName = wording('tool-capacity-planner', 'cons-cpu'), memName = wording('tool-capacity-planner', 'cons-memory');
  // The lengths that fill the width. In the allocation card Gold, the first class, has one equal length for its CPU and its
  // memory bar; the other classes follow in proportion to Gold of the same resource. The longest bar fills the width.
  const cpuTotals = figures.cpu.map((f) => lineTotal(f.value, f.ratio, figures.cpuParts));
  const memTotals = figures.mem.map((f) => lineTotal(f.value, f.ratio, figures.memParts));
  const cpuSpan = Math.max(...cpuTotals) / (cpuTotals[0] || 1), memSpan = Math.max(...memTotals) / (memTotals[0] || 1);
  const goldShare = byClass ? 1 / Math.max(1, cpuSpan, memSpan) : 1;
  const cpuDen = byClass ? cpuTotals[0] / goldShare : Math.max(...cpuTotals);
  const memDen = byClass ? memTotals[0] / goldShare : Math.max(...memTotals);
  const cpuLine = (k: number, color: string, name = '') => <ModelLine name={name} value={figures.cpu[k].value} unit={figures.cpuUnit} ratio={figures.cpu[k].ratio} den={cpuDen} color={color} parts={figures.cpuParts} />;
  const memLine = (k: number, color: string, name = '') => <ModelLine name={name} value={figures.mem[k].value} unit={figures.memUnit} ratio={figures.mem[k].ratio} den={memDen} color={color} parts={figures.memParts} />;
  return (
    <div data-model-column={title} style={{ minWidth: 0, padding: '16px', borderRadius: '14px', border: '1px solid rgba(var(--line-rgb),.12)', background: 'var(--bg)' }}>
      <div style={{ fontSize: '16px', fontWeight: 600 }}>{title}</div>
      <div style={{ marginTop: '4px', minHeight: '38px', fontSize: '13px', lineHeight: 1.45, color: 'var(--mute)' }}>{desc}</div>
      <div style={{ display: 'grid', gap: '16px', marginTop: '14px' }}>
        {byClass ? CLASSES.map((c, k) => (
          <div key={c} data-model-class={c} style={{ display: 'grid', gap: '10px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '14px', fontWeight: 600 }}><Medal i={k} size={18} />{c}</span>
            {cpuLine(k, CLASS_COLOR[k], cpuName)}
            {memLine(k, CLASS_COLOR[k], memName)}
          </div>
        )) : (
          <>
            <div style={{ display: 'grid', gap: '9px' }}><span style={label}>{cpuName}</span>{cpuLine(0, 'var(--accent)')}</div>
            <div style={{ display: 'grid', gap: '9px' }}><span style={label}>{memName}</span>{memLine(0, 'var(--accent)')}</div>
          </>
        )}
      </div>
    </div>
  );
}

/** A short arrow between two steps. */
export function StepGap() {
  return (
    <div aria-hidden style={{ display: 'flex', justifyContent: 'center', height: '34px', alignItems: 'center', color: 'var(--mute)' }}>
      <svg width="20" height="26" viewBox="0 0 20 26"><path d="M10 2v20M4 16l6 7 6-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
    </div>
  );
}
