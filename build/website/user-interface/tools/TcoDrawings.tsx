import type { ReactNode } from 'react';
import type { Wording } from '@/site-logic/wording/WordingProvider';
import { compactUsd, dec, int, pct1, type ClassRow, type ProviderId, type TcoInput, type TcoResult } from '@/site-logic/calculators/tcoCalculator';
import { MONO } from '../frame/ui';

// The live drawings of the TCO calculator (R-TOOL-011): the drawings of the author's workbook with their numbers taken from the
// inputs. Every word is an entry of wording/tool-tco-calculator.md (R-WORDING-004).

const hair = 'rgba(var(--line-rgb),.14)';
const grey = 'rgba(var(--line-rgb),.08)';
const box: React.CSSProperties = { border: `1px solid ${hair}`, borderRadius: '10px', background: grey, textAlign: 'center', padding: '12px 10px' };
const big: React.CSSProperties = { fontSize: '26px', fontWeight: 600, letterSpacing: '-.02em', fontVariantNumeric: 'tabular-nums', lineHeight: 1.15 };
const unitLine: React.CSSProperties = { fontSize: '14px', color: 'var(--mute)' };
const cap: React.CSSProperties = { margin: '8px 0 0', fontSize: '13px', lineHeight: 1.5, color: 'var(--ink3)' };

export function DrawingTitle({ children }: { children: ReactNode }) {
  return <h3 style={{ margin: '0 0 10px', fontSize: '15px', fontWeight: 600 }}>{children}</h3>;
}

/** A horizontal bar of a value against a maximum. */
export function Bar({ name, value, max, label, tone = 'var(--accent)', mark }: { name: string; value: number; max: number; label: string; tone?: string; mark?: boolean }) {
  const w = max > 0 && Number.isFinite(value) ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(90px,150px) minmax(0,1fr) auto', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
      <span style={{ fontSize: '13.5px', color: 'var(--ink3)', fontWeight: mark ? 600 : 400 }}>{name}</span>
      <div aria-hidden style={{ position: 'relative', height: '14px', borderRadius: '999px', background: grey }}>
        <span style={{ position: 'absolute', inset: '0 auto 0 0', width: `${w}%`, borderRadius: '999px', background: tone, transition: 'width .3s' }} />
      </div>
      <span style={{ fontFamily: MONO, fontSize: '13px', fontVariantNumeric: 'tabular-nums', minWidth: '84px', textAlign: 'right' }}>{label}</span>
    </div>
  );
}

// ---- step 1: the price at each provider ----
export function ProviderBars({ wording, res }: { wording: Wording; res: TcoResult }) {
  const names: Record<ProviderId, string> = {
    aws: wording('tool-tco-calculator', 'provider-aws'), azure: wording('tool-tco-calculator', 'provider-azure'), google: wording('tool-tco-calculator', 'provider-google'),
  };
  const max = Math.max(res.providerYear.aws, res.providerYear.azure, res.providerYear.google, res.vmYearReference, 1);
  return (
    <div data-drawing="providers">
      <DrawingTitle>{wording('tool-tco-calculator', 's1-chart-title')}</DrawingTitle>
      {(['aws', 'azure', 'google'] as const).map((id) => <Bar key={id} name={names[id]} value={res.providerYear[id]} max={max} label={compactUsd(res.providerYear[id])} />)}
      <Bar name={wording('tool-tco-calculator', 's1-chart-average')} value={res.vmYearReference} max={max} label={compactUsd(res.vmYearReference)} tone="var(--green)" mark />
    </div>
  );
}

// ---- step 2: where the capacity of the host goes ----
export function CapacityDrawings({ wording, res, inp }: { wording: Wording; res: TcoResult; inp: TcoInput }) {
  const ok = Number.isFinite(res.sellableThreads) && res.threads > 0;
  const hypPct = ok ? (inp.hypervisorThreads / res.threads) * 100 : 0;
  const haPct = inp.haPct;
  const bufferPct = inp.bufferPct;
  // The picture is drawn in the same proportions as the percentages: HA is a column on the right, the buffer and the hypervisor are rows.
  const bufferRow = Math.min(40, Math.max(8, bufferPct * 1.6));
  const hypRow = Math.min(40, Math.max(8, hypPct * 1.6));
  const haCol = Math.min(40, Math.max(10, haPct * 2));
  const sellablePct = ok ? (res.sellableThreads / res.threads) * 100 : 0;
  const vcpuPct = ok ? ((res.sellableThreads * inp.overcommit) / res.threads) * 100 : 0;
  const cell: React.CSSProperties = { display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '6px', fontSize: '13px', lineHeight: 1.3 };
  return (
    <div data-drawing="capacity" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,300px),1fr))', gap: '24px' }}>
      <div>
        <DrawingTitle>{wording('tool-tco-calculator', 's2-draw-1-title')}</DrawingTitle>
        <div style={{ display: 'grid', gridTemplateColumns: `minmax(0,1fr) ${haCol}%`, gridTemplateRows: `${bufferRow}px 160px ${hypRow}px`, border: `1px solid ${hair}`, borderRadius: '8px', overflow: 'hidden', background: grey }}>
          <div style={{ ...cell, background: 'rgba(var(--line-rgb),.2)' }}>{wording('tool-tco-calculator', 's2-draw-buffer', { pct: dec(bufferPct) })}</div>
          <div style={{ ...cell, gridRow: '1 / span 3', gridColumn: 2, background: 'rgba(var(--line-rgb),.2)' }}>{wording('tool-tco-calculator', 's2-draw-ha', { pct: dec(haPct) })}</div>
          <div style={{ ...cell, background: 'var(--panel)', fontWeight: 600 }}>{wording('tool-tco-calculator', 's2-draw-sellable', { overcommit: dec(inp.overcommit) })}</div>
          <div style={{ ...cell, background: 'rgba(var(--line-rgb),.2)' }}>{wording('tool-tco-calculator', 's2-draw-hyp', { pct: dec(hypPct) })}</div>
        </div>
      </div>
      <div>
        <DrawingTitle>{wording('tool-tco-calculator', 's2-draw-2-title')}</DrawingTitle>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gridTemplateRows: '48px 150px', border: `1px solid ${hair}`, borderRadius: '8px', overflow: 'hidden', background: grey }}>
          <div style={{ ...cell, background: 'rgba(var(--line-rgb),.2)' }}>{wording('tool-tco-calculator', 's2-draw-headroom')}</div>
          <div style={{ ...cell, gridRow: '1 / span 2', gridColumn: 2, background: 'var(--panel)', flexDirection: 'column' }}>
            <b style={{ fontSize: '15px' }}>{wording('tool-tco-calculator', 's2-draw-actual')}</b>
            <span style={{ color: 'var(--mute)' }}>{wording('tool-tco-calculator', 's2-draw-actual-sub')}</span>
            <span style={{ fontFamily: MONO, marginTop: '6px' }}>{ok ? int(res.threads) : '·'}</span>
          </div>
          <div style={{ ...cell, background: 'var(--panel)', flexDirection: 'column' }}>
            <b style={{ fontSize: '15px' }}>{wording('tool-tco-calculator', 's2-draw-sellable-2')}</b>
            <span style={{ color: 'var(--mute)' }}>{wording('tool-tco-calculator', 's2-draw-sellable-2-sub')}</span>
            <span style={{ fontFamily: MONO, marginTop: '6px' }}>{ok ? `${int(res.vcpuCapacity)} (${dec(sellablePct)}% → ${dec(vcpuPct)}%)` : '·'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- step 3: VMs that fit ----
export function FitBars({ wording, res }: { wording: Wording; res: TcoResult }) {
  const max = Math.max(res.fitCpu, res.fitMemory, 1);
  return (
    <div data-drawing="fit">
      <DrawingTitle>{wording('tool-tco-calculator', 's3-draw-title')}</DrawingTitle>
      <Bar name={wording('tool-tco-calculator', 's3-draw-cpu')} value={res.fitCpu} max={max} label={int(res.fitCpu)} tone={res.limit === 'cpu' ? 'var(--accent)' : 'rgba(var(--line-rgb),.35)'} mark={res.limit === 'cpu'} />
      <Bar name={wording('tool-tco-calculator', 's3-draw-memory')} value={res.fitMemory} max={max} label={int(res.fitMemory)} tone={res.limit === 'memory' ? 'var(--accent)' : 'rgba(var(--line-rgb),.35)'} mark={res.limit === 'memory'} />
      <Bar name={wording('tool-tco-calculator', 's3-draw-fit')} value={res.fit} max={max} label={int(res.fit)} tone="var(--green)" mark />
    </div>
  );
}

// ---- step 4: the budget of one host, as the workbook draws it ----
export function BudgetFlow({ wording, res, inp }: { wording: Wording; res: TcoResult; inp: TcoInput }) {
  const years = int(inp.years);
  const op = (s: string) => <span aria-hidden style={{ alignSelf: 'start', marginTop: '10px', fontSize: '34px', fontWeight: 700, color: 'var(--mute)' }}>{s}</span>;
  const col = (key: string, head: ReactNode, unit: ReactNode, lines: ReactNode[], accent?: boolean) => (
    <div key={key} data-flow-box={key} style={{ flex: '1 1 190px', minWidth: 0 }}>
      <div style={{ ...box, borderColor: accent ? 'var(--accent)' : hair }}>
        <div style={big}>{head}</div>
        <div style={unitLine}>{unit}</div>
      </div>
      {lines.map((l, k) => <p key={k} style={cap}>{l}</p>)}
    </div>
  );
  return (
    <div data-drawing="budget">
      <DrawingTitle>{wording('tool-tco-calculator', 's4-draw-title')}</DrawingTitle>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px 10px', alignItems: 'flex-start' }}>
        {col('year', compactUsd(res.nums['standard-vm-year']?.value), wording('tool-tco-calculator', 's4-draw-box-1-unit'), [
          wording('tool-tco-calculator', 's4-draw-box-1', { vcpu: dec(inp.vcpu), memory: dec(inp.memoryGB), disk: dec(inp.diskTB) }),
          wording('tool-tco-calculator', 's4-draw-box-1b'),
          wording('tool-tco-calculator', 's4-draw-box-1c'),
        ])}
        {op('×')}
        {col('fit', int(res.fit), wording('tool-tco-calculator', 's4-draw-box-2-unit'), [
          wording('tool-tco-calculator', 's4-draw-box-2', { cores: int(inp.cores), memory: int(inp.memoryHostGB), tiered: int(inp.memoryHostGB * (inp.tiering - 1)) }),
          wording('tool-tco-calculator', 's4-draw-box-2b', { buffer: pct1(res.bufferTotal) }),
        ])}
        {op('×')}
        {col('years', years, wording('tool-tco-calculator', 's4-draw-box-3-unit'), [wording('tool-tco-calculator', 's4-draw-box-3', { years })])}
        {op('→')}
        {col('budget', compactUsd(res.budgetPerHost), wording('tool-tco-calculator', 's4-draw-box-4-unit', { years }), [wording('tool-tco-calculator', 's4-draw-box-4')])}
        {op('→')}
        {col('invest', compactUsd(res.investment), wording('tool-tco-calculator', 's4-draw-box-5-unit', { years }), [
          wording('tool-tco-calculator', 's4-draw-box-5', { target: dec(inp.savingTargetPct) }),
          wording('tool-tco-calculator', 's4-draw-box-5b', { years }),
          wording('tool-tco-calculator', 's4-draw-box-5c', { target: dec(inp.savingTargetPct) }),
        ], true)}
      </div>
    </div>
  );
}

/** The stacked bar of what the budget of one host pays for. */
export function BudgetSplit({ wording, res, inp }: { wording: Wording; res: TcoResult; inp: TcoInput }) {
  const parts = [
    { key: 'vcf', name: wording('tool-tco-calculator', 's4-bar-vcf'), value: res.vcfCost, color: 'var(--accent)' },
    { key: 'server', name: wording('tool-tco-calculator', 's4-bar-server'), value: inp.server, color: 'var(--green)' },
    { key: 'network', name: wording('tool-tco-calculator', 's4-bar-network'), value: inp.network, color: 'var(--yellow)' },
    { key: 'admin', name: wording('tool-tco-calculator', 's4-bar-admin'), value: inp.admin, color: 'var(--orange)' },
    { key: 'support', name: wording('tool-tco-calculator', 's4-bar-support'), value: inp.support, color: 'var(--mute)' },
    { key: 'facility', name: wording('tool-tco-calculator', 's4-bar-facility'), value: inp.facility, color: 'var(--dim)' },
    { key: 'balance', name: wording('tool-tco-calculator', 's4-bar-balance'), value: res.balance, color: 'rgba(var(--line-rgb),.25)' },
  ];
  const total = parts.reduce((a, p) => a + (Number.isFinite(p.value) ? Math.max(p.value, 0) : 0), 0) || 1;
  return (
    <div data-drawing="split" style={{ marginTop: '18px' }}>
      <DrawingTitle>{wording('tool-tco-calculator', 's4-bar-title')}</DrawingTitle>
      <div aria-hidden style={{ display: 'flex', height: '18px', borderRadius: '999px', overflow: 'hidden', background: grey }}>
        {parts.map((p) => <span key={p.key} style={{ width: `${(Math.max(p.value, 0) / total) * 100}%`, background: p.color, transition: 'width .3s' }} />)}
      </div>
      <ul style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 18px', listStyle: 'none', margin: '10px 0 0', padding: 0, fontSize: '13px', color: 'var(--ink3)' }}>
        {parts.map((p) => (
          <li key={p.key} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <span aria-hidden style={{ width: '10px', height: '10px', borderRadius: '3px', background: p.color }} />
            {p.name} <span style={{ fontFamily: MONO }}>{compactUsd(p.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ---- step 5: the price of the standard VM in each class ----
export function PriceBars({ wording, res }: { wording: Wording; res: TcoResult }) {
  const names = [wording('tool-tco-calculator', 's5-class-gold'), wording('tool-tco-calculator', 's5-class-silver'), wording('tool-tco-calculator', 's5-class-bronze')];
  const max = Math.max(res.standardVmYear, ...res.classes.map((c: ClassRow) => c.vmYear), 1);
  return (
    <div data-drawing="prices">
      <DrawingTitle>{wording('tool-tco-calculator', 's5-draw-title')}</DrawingTitle>
      {res.classes.map((c: ClassRow, k: number) => <Bar key={c.name} name={names[k]} value={c.vmYear} max={max} label={compactUsd(c.vmYear)} />)}
      <Bar name={wording('tool-tco-calculator', 's5-public-row')} value={res.standardVmYear} max={max} label={compactUsd(res.standardVmYear)} tone="var(--red)" mark />
    </div>
  );
}

// ---- step 6: who pays for what, the totals and the hosts ----
export function SidesDrawing({ wording, res }: { wording: Wording; res: TcoResult }) {
  const pct = Number.isFinite(res.savingPct) ? Math.max(0, Math.round(res.savingPct * 100)) : 0;
  const head: React.CSSProperties = { background: 'rgba(var(--line-rgb),.2)', textAlign: 'center', fontWeight: 600, padding: '10px', borderRadius: '6px' };
  const cell = (name: string, state: string, paid: boolean) => (
    <div style={{ ...box, background: grey }}>
      <div style={{ fontSize: '16px' }}>{name}</div>
      <div style={{ marginTop: '4px', fontSize: '20px', fontWeight: 700, color: paid ? 'var(--red)' : 'var(--green)' }}>{state}</div>
    </div>
  );
  const notFree = wording('tool-tco-calculator', 's6-draw-not-free');
  const free = wording('tool-tco-calculator', 's6-draw-free');
  return (
    <div data-drawing="sides">
      <DrawingTitle>{wording('tool-tco-calculator', 's6-draw-title')}</DrawingTitle>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 36px minmax(0,1fr)', gap: '10px', alignItems: 'stretch' }}>
        <div style={{ display: 'grid', gap: '10px' }}>
          <div style={head}>{wording('tool-tco-calculator', 's6-draw-public')}</div>
          {cell(wording('tool-tco-calculator', 's6-draw-workload'), notFree, true)}
          {cell(wording('tool-tco-calculator', 's6-draw-infra'), free, false)}
        </div>
        <span aria-hidden style={{ alignSelf: 'center', fontSize: '28px', color: 'var(--mute)', textAlign: 'center' }}>→</span>
        <div style={{ display: 'grid', gap: '10px' }}>
          <div style={head}>{wording('tool-tco-calculator', 's6-draw-private')}</div>
          {cell(wording('tool-tco-calculator', 's6-draw-workload'), free, false)}
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: '8px' }}>
            {cell(wording('tool-tco-calculator', 's6-draw-infra'), notFree, true)}
            <div data-save-box style={{ ...box, display: 'flex', alignItems: 'center', fontWeight: 700, background: 'rgba(var(--line-rgb),.22)' }}>
              {wording('tool-tco-calculator', 's6-draw-save', { pct: String(pct) })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function TotalBars({ wording, res }: { wording: Wording; res: TcoResult }) {
  const max = Math.max(res.publicTotal, res.privateTotal, 1);
  return (
    <div data-drawing="totals">
      <DrawingTitle>{wording('tool-tco-calculator', 's6-bars-title')}</DrawingTitle>
      <Bar name={wording('tool-tco-calculator', 's6-bar-public')} value={res.publicTotal} max={max} label={compactUsd(res.publicTotal)} tone="var(--red)" />
      <Bar name={wording('tool-tco-calculator', 's6-bar-private')} value={res.privateTotal} max={max} label={compactUsd(res.privateTotal)} tone="var(--green)" />
    </div>
  );
}

export function HostRow({ wording, res }: { wording: Wording; res: TcoResult }) {
  const shown = Number.isFinite(res.hosts) ? Math.min(res.hosts, 60) : 0;
  return (
    <div data-drawing="hosts">
      <DrawingTitle>{wording('tool-tco-calculator', 's6-hosts-title', { hosts: int(res.hosts) })}</DrawingTitle>
      <div aria-hidden style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
        {Array.from({ length: shown }, (_, k) => <span key={k} style={{ width: '16px', height: '22px', borderRadius: '3px', background: 'var(--accent)', opacity: 0.85 }} />)}
      </div>
    </div>
  );
}
