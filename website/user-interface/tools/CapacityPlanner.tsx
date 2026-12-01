'use client';

import { useMemo, useState } from 'react';
import { fmt } from '@/site-logic/calculators/format';
import {
  CLASSES, DEFAULTS, WORKSHEET, bindingLabel, capacitySeed, computeCapacity, consumptionBand, consumptionRows,
  type CapacityInput, type ConsKey,
} from '@/site-logic/calculators/capacityPlanner';
import { blobMeta } from '../frame/model';
import { MONO } from '../frame/ui';
import { Actions, AskIoButton, Cites, Columns, Instrument, Kicker, Note, NumberRow, OutRow, Panel, SliderRow, Stack, StatGrid, TONE, ToolScreen, Verdict, bandTone } from './kit';

// Tool 07 in the Signal design. Same maths as /tools/capacity-planner (site-logic/calculators/capacityPlanner, a
// port of the guide's Capacity Planning worksheet), laid out as the dial is: how many VMs fit is the
// instrument, the host and the three classes of service drive it.
const READS = [
  { label: 'Mixed workload: Gold, Silver, Bronze', href: '/read/part-1/capacity-management#capacity-model' },
  { label: 'The 4 dimensions of capacity', href: '/read/part-1/capacity-management#4-dimensions-of-capacity' },
  { label: 'Private cloud vs public cloud', href: '/read/part-1/value-management#private-cloud--public-cloud' },
];

/** One shade of the accent per class, densest last: the band colours stay reserved for the verdict.
 *  --accent, not --accent-fill, so the lighter shades still read on the light theme's cream. */
const CLASS_FILL = ['var(--accent)', 'color-mix(in oklch, var(--accent) 58%, transparent)', 'color-mix(in oklch, var(--accent) 28%, transparent)'];
const HATCH = 'repeating-linear-gradient(135deg, rgba(var(--line-rgb),.38) 0 3px, transparent 3px 6px)';
const WORD = { green: 'on target', amber: 'headroom', red: 'over capacity' } as const;

const MODELS: { key: 'alloc' | 'res' | 'util'; desc: string }[] = [
  { key: 'alloc', desc: 'Configured size divided by each class’s overcommit, against usable threads and memory.' },
  { key: 'res', desc: 'What each class reserves, against the max CPU reservation and usable memory.' },
  { key: 'util', desc: 'Expected use of the configured size, plus hypervisor overhead, against usable capacity.' },
];

/** Up to two decimals, the site's "no value" mark when undefined. */
const dec = (x: number) => (Number.isFinite(x) ? x.toLocaleString('en-GB', { maximumFractionDigits: 2 }) : fmt.int(NaN));
const pctOf = (x: number, scale: number) => `${Number.isFinite(x) ? Math.min(100, Math.max(0, (x / scale) * 100)) : 0}%`;

const meta = blobMeta(WORKSHEET.slug);
const fmtSize = (b: number) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB');
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const WORKSHEET_NOTE = [WORKSHEET.note, meta && fmtSize(meta.bytes), meta?.date && fmtDate(meta.date)].filter(Boolean).join(' · ');

const btn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 18px', borderRadius: '9px', fontSize: '14.5px', whiteSpace: 'nowrap' };

function Swatch({ i }: { i: number }) {
  return <span aria-hidden style={{ width: '10px', height: '10px', flex: 'none', borderRadius: '3px', background: CLASS_FILL[i], border: '1px solid rgba(var(--line-rgb),.18)' }} />;
}

/** The host as one bar: the binding model's load, split by class (and the hypervisor, where the model
 *  counts it), against the 90 to 110% target band and the 100% line. */
function HostBar({ parts, total, counts }: { parts: { classes: number[]; overhead: number } | null; total: number; counts: number[] }) {
  const scale = Number.isFinite(total) ? Math.max(1.25, total * 1.06) : 1.25;
  const at = (x: number) => pctOf(x, scale);
  return (
    <div>
      <div style={{ position: 'relative', height: '34px', borderRadius: '9px', border: '1px solid rgba(var(--line-rgb),.14)', background: 'var(--bg)', overflow: 'hidden' }}>
        <span title="Target: 90 to 110%" style={{ position: 'absolute', top: 0, bottom: 0, left: at(0.9), width: at(0.2), background: 'color-mix(in oklch, var(--green) 16%, transparent)' }} />
        {parts && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex' }}>
            {parts.classes.map((p, i) => (
              <span key={CLASSES[i]} title={CLASSES[i]} style={{ flex: 'none', width: at(p), background: CLASS_FILL[i], boxShadow: p > 0 ? 'inset -1px 0 0 var(--bg)' : undefined, transition: 'width .3s' }} />
            ))}
            {parts.overhead > 0 && <span title="Hypervisor overhead" style={{ flex: 'none', width: at(parts.overhead), background: HATCH, transition: 'width .3s' }} />}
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
              <span>Hypervisor</span>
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

export default function CapacityPlanner() {
  const [inp, setInp] = useState<CapacityInput>(DEFAULTS);
  const set = <K extends keyof CapacityInput>(k: K) => (v: CapacityInput[K]) => setInp((s) => ({ ...s, [k]: v }));
  const setAt = (k: 'cpuOC' | 'memOC' | 'counts', i: number) => (v: number) => setInp((s) => ({ ...s, [k]: s[k].map((x, j) => (j === i ? v : x)) }));
  const m = useMemo(() => computeCapacity(inp), [inp]);

  const key = (m.bindingKey || null) as ConsKey | null;
  const band = consumptionBand(m.binding);
  const tone = bandTone(band);
  const word = key ? WORD[band] : 'no valid constraint';
  const limit = key ? bindingLabel(key) : '';
  const rows = consumptionRows(m);
  const pubMax = Math.max(m.pub5yr, inp.privateCost, 1);
  const savingsTone = m.savings > 0 ? 'green' : 'red';

  return (
    <ToolScreen
      no="07" name="Capacity Planner"
      title="How many VMs fit on a host?"
      lede="Set the host and the class mix, and aim for 90 to 110% on the binding model."
      aside={
        <Instrument>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px' }}>
            <Kicker>Fits on this host</Kicker>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12.5px', color: TONE[tone] }}>
              <span style={{ width: '9px', height: '9px', borderRadius: '2px', background: TONE[tone] }} />{fmt.pct(m.binding)} · {word}
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginTop: '18px' }}>
            <span style={{ fontSize: 'clamp(64px,8vw,104px)', fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.9, fontVariantNumeric: 'tabular-nums' }}>{fmt.num(m.fitMix, 1)}</span>
            <span style={{ fontFamily: MONO, fontSize: '15px', color: 'var(--mute)' }}>VMs</span>
          </div>
          <div style={{ marginTop: '10px', fontSize: '15px', lineHeight: 1.5, color: 'var(--ink3)' }}>
            {key ? <>of this mix fit before <b style={{ color: 'var(--ink)', fontWeight: 600 }}>{limit}</b>, the binding model, reaches 100%. You planned {fmt.int(m.totalVMs)}.</> : <>The inputs give no valid constraint: check for a zero capacity or overcommit.</>}
          </div>
          <div style={{ marginTop: '24px' }}>
            <div style={{ marginBottom: '10px', fontFamily: MONO, fontSize: '11px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--dim)' }}>{key ? `${limit} by class` : 'The host'}</div>
            <HostBar parts={key ? m.parts[key] : null} total={m.binding} counts={inp.counts} />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,minmax(0,1fr))', gap: '12px', marginTop: '22px', paddingTop: '18px', borderTop: '1px solid rgba(var(--line-rgb),.1)' }}>
            {([['Usable CPU', fmt.int(m.usableCpuUtil), 'threads'], ['Max reservation', fmt.int(m.maxCpuRes), 'GHz'], ['Usable memory', fmt.int(m.usableMem), 'GB']] as const).map(([l, v, u]) => (
              <div key={l} style={{ minWidth: 0 }}>
                <div style={{ fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.04em', textTransform: 'uppercase', color: 'var(--mute)' }}>{l}</div>
                <div style={{ marginTop: '4px', fontSize: '21px', fontWeight: 500, letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums' }}>{v}<span style={{ fontFamily: MONO, fontSize: '11px', fontWeight: 400, color: 'var(--mute)' }}> {u}</span></div>
              </div>
            ))}
          </div>
        </Instrument>
      }
    >
      <Columns min={420}>
        <Panel title="ESXi host capacity" note="the provider">
          <Note style={{ marginBottom: '6px', fontSize: '13.5px' }}>The physical host. Usable capacity removes hypervisor overhead; reservation is capped at base clock.</Note>
          <NumberRow label="CPU cores" value={inp.cores} onChange={set('cores')} min={0} unit="cores" />
          <NumberRow label="CPU speed" value={inp.cpuSpeed} onChange={set('cpuSpeed')} min={0} step={0.1} unit="GHz" />
          <NumberRow label="Physical memory" value={inp.memoryGB} onChange={set('memoryGB')} min={0} unit="GB" />
          <NumberRow label="Hypervisor CPU overhead" hint="ESXi + vSAN + NSX" value={inp.hypCpu} onChange={set('hypCpu')} min={0} unit="threads" />
          <NumberRow label="System CPU reservation" value={inp.sysRes} onChange={set('sysRes')} min={0} unit="GHz" />
          <NumberRow label="Hypervisor memory overhead" value={inp.hypMem} onChange={set('hypMem')} min={0} unit="GB" />
          <NumberRow label="Memory tiering" value={inp.memTier} onChange={set('memTier')} min={0} unit="GB" />
          <div style={{ marginTop: '18px' }}><Kicker>Usable after overhead</Kicker></div>
          <OutRow label="Threads (HT)" value={fmt.int(m.threads)} unit="threads" />
          <OutRow label="Usable CPU (utilisation)" value={fmt.int(m.usableCpuUtil)} unit="threads" strong />
          <OutRow label="Max CPU reservation" value={fmt.int(m.maxCpuRes)} unit="GHz" strong />
          <OutRow label="Usable memory" value={fmt.int(m.usableMem)} unit="GB" strong />
        </Panel>

        <Panel title="VM sizing" note="the consumer">
          <Note style={{ marginBottom: '6px', fontSize: '13.5px' }}>One representative VM per class. Gold is 4× Bronze, Silver 2×. Utilisation and reservation are set per class.</Note>
          <NumberRow label="GB RAM per vCPU" value={inp.ramPerVcpu} onChange={set('ramPerVcpu')} min={0} unit="GB" />
          <NumberRow label="Bronze vCPU (base size)" value={inp.bronzeCpu} onChange={set('bronzeCpu')} min={0} unit="vCPU" />
          <SliderRow label="CPU utilisation (together)" value={inp.cpuUtil * 100} display={fmt.num(inp.cpuUtil * 100, 0)} onChange={(v) => set('cpuUtil')(v / 100)} min={0} max={100} unit="%" />
          <SliderRow label="Memory utilisation (together)" value={inp.memUtil * 100} display={fmt.num(inp.memUtil * 100, 0)} onChange={(v) => set('memUtil')(v / 100)} min={0} max={100} unit="%" />
          <SliderRow label="Gold CPU reserved" value={inp.goldCpuRes * 100} display={fmt.num(inp.goldCpuRes * 100, 0)} onChange={(v) => set('goldCpuRes')(v / 100)} min={0} max={100} unit="%" />
          <SliderRow label="Gold memory reserved" value={inp.goldMemRes * 100} display={fmt.num(inp.goldMemRes * 100, 0)} onChange={(v) => set('goldMemRes')(v / 100)} min={0} max={100} unit="%" />
          <Note style={{ marginTop: '10px', fontSize: '12.5px', fontFamily: MONO, color: 'var(--dim)' }}>
            Silver and Bronze halve each step: CPU {dec(inp.goldCpuRes * 100)} / {dec(inp.goldCpuRes * 50)} / {dec(inp.goldCpuRes * 25)}%, memory {dec(inp.goldMemRes * 100)} / {dec(inp.goldMemRes * 50)} / {dec(inp.goldMemRes * 25)}%
          </Note>
          <div style={{ marginTop: '18px' }}><Kicker>One VM per class</Kicker></div>
          {CLASSES.map((c, i) => (
            <OutRow key={c} label={<span style={{ display: 'inline-flex', alignItems: 'center', gap: '9px' }}><Swatch i={i} />{c} VM</span>} value={`${fmt.int(m.configCpu[i])} vCPU · ${fmt.int(m.configMem[i])} GB`} />
          ))}
        </Panel>
      </Columns>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <Stack>
            <Panel title="Classes of service" note="Gold · Silver · Bronze">
              <Note style={{ marginBottom: '8px', fontSize: '13.5px' }}>Overcommit ratios per class. CPU and memory each have their own; Bronze is the densest. Set how many of each class run on this host.</Note>
              {/* Scrolls inside its own box if a phone is narrower than the matrix. */}
              <div style={{ overflowX: 'auto' }}>
                <div style={{ minWidth: '300px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: matrixCols, gap: '8px', padding: '10px 0', borderBottom: '1px solid rgba(var(--line-rgb),.1)' }}>
                    <span />
                    {CLASSES.map((c, i) => (
                      <span key={c} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'flex-end', gap: '6px', fontSize: '13.5px', fontWeight: 600 }}><Swatch i={i} />{c}</span>
                    ))}
                  </div>
                  <MatrixRow label="Number of VMs" hint="the mix">
                    {CLASSES.map((c, i) => <CellInput key={c} label={`${c} VMs`} value={inp.counts[i]} onChange={setAt('counts', i)} />)}
                  </MatrixRow>
                  <MatrixRow label="CPU overcommit" hint="vCPU : thread">
                    {CLASSES.map((c, i) => <CellInput key={c} label={`${c} CPU overcommit`} value={inp.cpuOC[i]} onChange={setAt('cpuOC', i)} />)}
                  </MatrixRow>
                  <MatrixRow label="Memory overcommit" hint="vs DRAM">
                    {CLASSES.map((c, i) => <CellInput key={c} label={`${c} memory overcommit`} step={0.1} value={inp.memOC[i]} onChange={setAt('memOC', i)} />)}
                  </MatrixRow>
                  <MatrixRow label="Allocation capacity" hint="vCPU · GB">
                    {CLASSES.map((c, i) => <Pair key={c} a={fmt.int(m.allocCpu[i])} au="vCPU" b={fmt.int(m.allocMem[i])} bu="GB" />)}
                  </MatrixRow>
                  <MatrixRow label="Reserved per VM" hint="GHz · GB">
                    {CLASSES.map((c, i) => <Pair key={c} a={dec(m.resCpu[i])} au="GHz" b={dec(m.resMem[i])} bu="GB" />)}
                  </MatrixRow>
                  <MatrixRow label="Expected use per VM" hint="vCPU · GB">
                    {CLASSES.map((c, i) => <Pair key={c} a={dec(m.utilCpuSz[i])} au="vCPU" b={dec(m.utilMemSz[i])} bu="GB" />)}
                  </MatrixRow>
                </div>
              </div>
            </Panel>
            <StatGrid items={[
              { label: 'VMs in this mix', value: fmt.int(m.totalVMs), unit: 'VMs', sub: `${fmt.int(m.totalVcpu)} vCPU · ${fmt.int(m.totalVram)} GB vRAM` },
              { label: 'Fits before 100%', value: fmt.num(m.fitMix, 1), unit: 'VMs', sub: 'this mix, scaled to full capacity' },
              { label: 'Binding constraint', value: fmt.pct(m.binding), tone, sub: key ? `${limit} is the limit` : 'inputs give no valid constraint' },
            ]} />
          </Stack>

          <Panel title="Planned consumption" note="aim for 90 to 110%">
            {MODELS.map((mod, idx) => {
              const r = rows[idx];
              const cpuKey = `${mod.key}Cpu` as ConsKey;
              const memKey = `${mod.key}Mem` as ConsKey;
              const here = key === cpuKey ? 'CPU' : key === memKey ? 'memory' : null;
              return (
                <div key={mod.key} style={{ padding: idx === 0 ? '0 0 16px' : '16px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '6px 12px' }}>
                    <span style={{ fontSize: '16px', fontWeight: 600 }}>{r.label}</span>
                    {here && <span style={{ padding: '3px 9px', borderRadius: '999px', border: `1px solid color-mix(in oklch, ${TONE[tone]} 50%, transparent)`, fontFamily: MONO, fontSize: '11px', color: TONE[tone] }}>binding · {here}</span>}
                  </div>
                  <div style={{ marginTop: '4px', fontSize: '13px', lineHeight: 1.5, color: 'var(--mute)' }}>{mod.desc}</div>
                  <div style={{ display: 'grid', gap: '12px', marginTop: '14px' }}>
                    <ConsBar label="CPU" value={r.cpu} binding={key === cpuKey} />
                    <ConsBar label="Memory" value={r.mem} binding={key === memKey} />
                  </div>
                </div>
              );
            })}
            <div style={{ marginTop: '18px' }}>
              <Verdict tone={tone} title={key ? <>{limit} is the limit at {fmt.pct(m.binding)}: {word}.</> : <>The inputs give no valid constraint.</>}>
                {!key ? 'A zero capacity or overcommit leaves a model undefined. Check the host and the class inputs.'
                  : band === 'green' ? 'The binding model sits inside 90 to 110%, the band the worksheet aims for.'
                  : band === 'amber' ? <>Every model is under 90%, so this host has room: about <b>{fmt.num(m.fitMix, 1)}</b> VMs of this mix fit before 100%.</>
                  : 'The binding model is past 110%, so this mix does not fit: reduce the VM count or resize the classes.'}
              </Verdict>
            </div>
            <Note style={{ marginTop: '12px', fontSize: '13px' }}>
              You run out of capacity when any number reaches 100%. Green is 90 to 110%; amber is headroom; red is over capacity.
            </Note>
            <div style={{ marginTop: '18px' }}>
              <Actions>
                <AskIoButton primary seed={capacitySeed(inp, m)} label="Ask iO about this plan" />
              </Actions>
            </div>
          </Panel>
        </Columns>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Panel title="Cost comparison" note="five years, per host">
          <Note style={{ fontSize: '13.5px' }}>Public cloud has no class of service: every VM is priced the same. Private cloud cost is per host over five years.</Note>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: '8px clamp(24px,4vw,48px)', marginTop: '8px', alignItems: 'start' }}>
            <div style={{ minWidth: 0 }}>
              <NumberRow label="Public CPU price" hint="per vCPU per year" value={inp.pubCpu} onChange={set('pubCpu')} min={0} unit="$" />
              <NumberRow label="Public RAM price" hint="per GB per year" value={inp.pubRam} onChange={set('pubRam')} min={0} unit="$" />
              <NumberRow label="Private cost / host (5 yr)" value={inp.privateCost} onChange={set('privateCost')} min={0} step={1000} unit="$" />
              <NumberRow label="Hosts per cluster" hint="including HA" value={inp.hosts} onChange={set('hosts')} min={0} unit="hosts" />
            </div>
            <div style={{ minWidth: 0, paddingTop: '12px' }}>
              <Kicker>5-yr savings vs public</Kicker>
              <div style={{ marginTop: '8px', fontSize: 'clamp(40px,4.4vw,56px)', fontWeight: 500, letterSpacing: '-.04em', lineHeight: 1, color: TONE[savingsTone], fontVariantNumeric: 'tabular-nums' }}>{fmt.money(m.savings)}</div>
              <div style={{ marginTop: '6px', fontSize: '13px', color: 'var(--dim)' }}>private cloud vs public, per host</div>
              <div style={{ display: 'grid', gap: '12px', marginTop: '20px' }}>
                {([['Public cloud over 5 years', m.pub5yr, 'rgba(var(--line-rgb),.32)'], ['Private cloud over 5 years / host', inp.privateCost, 'var(--accent-fill)']] as const).map(([l, v, c]) => (
                  <div key={l}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: '12px', fontSize: '13.5px', color: 'var(--ink3)' }}>
                      <span>{l}</span><span style={{ fontFamily: MONO, fontSize: '13.5px', color: 'var(--ink)', whiteSpace: 'nowrap' }}>{fmt.money(v)}</span>
                    </div>
                    <div style={{ marginTop: '6px', height: '10px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.07)' }}>
                      <div style={{ width: pctOf(v, pubMax), height: '100%', borderRadius: '999px', background: c, transition: 'width .3s' }} />
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '12px' }}>
                <OutRow label="Public cloud annual (this mix)" value={fmt.money(m.pubAnnual)} />
                <OutRow label="Capacity reserved for HA (1 of hosts)" value={fmt.pct(m.haFrac)} />
              </div>
            </div>
          </div>
        </Panel>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <Panel title="In the guide" note="the book on capacity">
            <Note>The book’s mixed-workload example puts utilisation, reservation, allocation and contention together across three classes of service, with a consistent 2x gap between Gold, Silver and Bronze. This planner is the spreadsheet that comes with it.</Note>
            <div style={{ marginTop: '16px' }}><Cites links={READS} label="Open the chapter" /></div>
          </Panel>
          <Panel title="The worksheet" note={WORKSHEET_NOTE}>
            <Note>Interactive version of the Capacity Planning worksheet from the guide. Defaults reproduce it; change any input to model your estate. As the book says, confirm the size of your ESXi host first.</Note>
            <div style={{ marginTop: '16px' }}>
              <Actions>
                <a href={WORKSHEET.href} className="h-fill" style={{ ...btn, border: 0, background: 'var(--accent-fill)', color: '#0e1014', fontWeight: 600 }}>Download the worksheet</a>
                <button type="button" onClick={() => setInp(DEFAULTS)} className="h-soft12" style={{ ...btn, border: 0, background: 'rgba(var(--line-rgb),.07)', fontWeight: 500 }}>Reset to the defaults</button>
              </Actions>
            </div>
          </Panel>
        </Columns>
      </div>
    </ToolScreen>
  );
}
