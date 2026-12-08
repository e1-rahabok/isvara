'use client';

import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  CLOUD_PRICES, PROVIDERS, computeTco, defaultInput, dec, int, pct1, show, tcoMarkdown, usable,
  type Formula, type Num, type ProviderId, type TcoInput,
} from '@/site-logic/calculators/tcoCalculator';
import { esc } from '@/site-logic/calculators/format';
import { useWording } from '@/site-logic/wording/WordingProvider';
import Link from '@/user-interface/frame/PageLink';
import { MONO } from '../frame/ui';
import { Actions, AskButton, CopyButton, Instrument, Kicker, Panel, PdfButton, Stack, ToolScreen } from './kit';
import {
  BudgetFlow, BudgetSplit, CapacityDrawings, FitBars, HostRow, PriceBars, ProviderBars, SidesDrawing, TotalBars,
} from './TcoDrawings';

// The TCO calculator (R-TOOL-011 to R-TOOL-014): six steps over the maths of site-logic/calculators/tcoCalculator.ts, which
// follows the author's workbook and no other source. Every word a visitor reads is an entry of wording/tool-tco-calculator.md;
// the code holds no typed text (R-WORDING-004). The page has no state outside the browser.

const UNIT = { usd: 'US$', gb: 'GB', tb: 'TB', pct: '%', cores: 'cores', years: 'years', threads: 'threads', vcpu: 'vCPU' };
const STEPS = [1, 2, 3, 4, 5, 6];
const hair = 'rgba(var(--line-rgb),.12)';
const anchor = (id: string) => `n-${id}`;
const TAKES: Record<number, string[]> = {
  1: [], 2: [], 3: ['sellable-threads', 'sellable-memory-tiered'], 4: ['standard-vm-year', 'fit'],
  5: ['invest-host', 'sellable-threads', 'sellable-memory', 'fit', 'standard-vm-year'], 6: ['standard-vm-year', 'fit', 'invest-host'],
};
const GIVES: Record<number, string[]> = {
  1: ['standard-vm-year', 'unit-cpu', 'unit-ram', 'unit-disk'], 2: ['sellable-threads', 'sellable-memory-tiered'], 3: ['fit'], 4: ['invest-host'],
  5: ['price-vm-gold', 'price-vm-silver', 'price-vm-bronze'], 6: ['saving-total', 'saving-year', 'saving-pct'],
};
const HEADLINE: Record<number, string> = { 1: 'standard-vm-year', 2: 'buffer-total', 3: 'fit', 4: 'invest-host', 5: 'price-vm-silver', 6: 'saving-year' };

const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** A bare number input that keeps what the visitor types until the field is left. */
function NumInput({ value, onChange, label, step = 1, min = 0, id, width = 120 }: { value: number; onChange: (n: number) => void; label?: string; step?: number; min?: number; id?: string; width?: number }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      id={id} type="number" inputMode="decimal" min={min} step={step} aria-label={label}
      value={draft ?? (Number.isFinite(value) ? String(value) : '')}
      onChange={(e) => { setDraft(e.target.value); onChange(e.target.value === '' ? NaN : Number(e.target.value)); }}
      onBlur={() => setDraft(null)}
      className="sig-num"
      style={{ width: `${width}px`, maxWidth: '100%', boxSizing: 'border-box', padding: '9px 11px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '14.5px', textAlign: 'right' }}
    />
  );
}

export default function TcoCalculator() {
  const wording = useWording();
  const [inp, setInp] = useState<TcoInput>(() => defaultInput());
  const [step, setStep] = useState(1);
  const [moved, setMoved] = useState<Set<string>>(new Set());
  const [lastStep, setLastStep] = useState<number | null>(null);
  const [mark, setMark] = useState<string | null>(null);
  const res = useMemo(() => computeTco(inp), [inp]);
  const ok = usable(res);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const first = useRef(true);
  const uid = useId();

  // Which numbers moved, and the last step that changed.
  const prev = useRef<Record<string, number> | null>(null);
  useEffect(() => {
    const now = Object.fromEntries(Object.values(res.nums).map((n) => [n.id, n.value]));
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (prev.current) {
      const changed = new Set<string>();
      let last = 0;
      for (const [id, v] of Object.entries(now)) if (!Object.is(prev.current[id], v)) { changed.add(id); last = Math.max(last, res.nums[id].step); }
      if (changed.size) {
        setMoved(changed); setLastStep(last);
        timer = setTimeout(() => setMoved(new Set()), 1800);
      }
    }
    prev.current = now;
    return () => { if (timer) clearTimeout(timer); };
  }, [res]);

  useEffect(() => {
    if (first.current) { first.current = false; return; }
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const set = (k: keyof TcoInput) => (v: number) => setInp((s) => ({ ...s, [k]: v }));
  const go = (n: number) => {
    setStep(Math.min(6, Math.max(1, n)));
    setTimeout(() => document.getElementById('tco-map')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };

  const label: Record<string, string> = {
    'price-aws': wording('tool-tco-calculator', 'num-price-aws'),
    'price-azure': wording('tool-tco-calculator', 'num-price-azure'),
    'price-google': wording('tool-tco-calculator', 'num-price-google'),
    'vm-year': wording('tool-tco-calculator', 'num-vm-year'),
    'unit-cpu': wording('tool-tco-calculator', 'num-unit-cpu'),
    'unit-ram': wording('tool-tco-calculator', 'num-unit-ram'),
    'unit-disk': wording('tool-tco-calculator', 'num-unit-disk'),
    'standard-vm-year': wording('tool-tco-calculator', 'num-standard-vm-year'),
    'threads': wording('tool-tco-calculator', 'num-threads'),
    'usable-threads': wording('tool-tco-calculator', 'num-usable-threads'),
    'sellable-threads': wording('tool-tco-calculator', 'num-sellable-threads'),
    'buffer-total': wording('tool-tco-calculator', 'num-buffer-total'),
    'sellable-memory': wording('tool-tco-calculator', 'num-sellable-memory'),
    'sellable-memory-tiered': wording('tool-tco-calculator', 'num-sellable-memory-tiered'),
    'vcpu-capacity': wording('tool-tco-calculator', 'num-vcpu-capacity'),
    'fit-cpu': wording('tool-tco-calculator', 'num-fit-cpu'),
    'fit-memory': wording('tool-tco-calculator', 'num-fit-memory'),
    'fit': wording('tool-tco-calculator', 'num-fit'),
    'overcommit-actual': wording('tool-tco-calculator', 'num-overcommit-actual'),
    'public-per-host': wording('tool-tco-calculator', 'num-public-per-host'),
    'budget-host': wording('tool-tco-calculator', 'num-budget-host'),
    'invest-host': wording('tool-tco-calculator', 'num-invest-host'),
    'vcf-cost': wording('tool-tco-calculator', 'num-vcf-cost'),
    'remaining': wording('tool-tco-calculator', 'num-remaining'),
    'balance': wording('tool-tco-calculator', 'num-balance'),
    'cost-year': wording('tool-tco-calculator', 'num-cost-year'),
    'cost-unit-cpu': wording('tool-tco-calculator', 'num-cost-unit-cpu'),
    'cost-unit-ram': wording('tool-tco-calculator', 'num-cost-unit-ram'),
    'cost-unit-disk': wording('tool-tco-calculator', 'num-cost-unit-disk'),
    'price-vm-gold': wording('tool-tco-calculator', 'num-price-vm-gold'),
    'price-vm-silver': wording('tool-tco-calculator', 'num-price-vm-silver'),
    'price-vm-bronze': wording('tool-tco-calculator', 'num-price-vm-bronze'),
    'cheaper-gold': wording('tool-tco-calculator', 'num-cheaper-gold'),
    'cheaper-silver': wording('tool-tco-calculator', 'num-cheaper-silver'),
    'cheaper-bronze': wording('tool-tco-calculator', 'num-cheaper-bronze'),
    'hosts': wording('tool-tco-calculator', 'num-hosts'),
    'public-total': wording('tool-tco-calculator', 'num-public-total'),
    'private-total': wording('tool-tco-calculator', 'num-private-total'),
    'saving-total': wording('tool-tco-calculator', 'num-saving-total'),
    'saving-year': wording('tool-tco-calculator', 'num-saving-year'),
    'saving-pct': wording('tool-tco-calculator', 'num-saving-pct'),
  };
  const problemText: Record<string, string> = {
    'problem-prices': wording('tool-tco-calculator', 'problem-prices'), 'problem-shares': wording('tool-tco-calculator', 'problem-shares'),
    'problem-vm-size': wording('tool-tco-calculator', 'problem-vm-size'), 'problem-host': wording('tool-tco-calculator', 'problem-host'),
    'problem-fit': wording('tool-tco-calculator', 'problem-fit'), 'problem-years': wording('tool-tco-calculator', 'problem-years'),
    'problem-vms': wording('tool-tco-calculator', 'problem-vms'), 'problem-saving-target': wording('tool-tco-calculator', 'problem-saving-target'),
  };
  const providerName: Record<ProviderId, string> = {
    aws: wording('tool-tco-calculator', 'provider-aws'), azure: wording('tool-tco-calculator', 'provider-azure'), google: wording('tool-tco-calculator', 'provider-google'),
  };

  /** A formula in words with the visitor's values filled in. */
  const formula = (f: Formula): string => {
    const v = f.values;
    switch (f.entry) {
      case 'formula-label': return wording('tool-tco-calculator', 'formula-label', {  });
      case 'formula-provider-year': return wording('tool-tco-calculator', 'formula-provider-year', { year: v.year, compute: v.compute, disk: v.disk, extras: v.extras, extrasAmount: v.extrasAmount, planShare: v.planShare, plan: v.plan });
      case 'formula-average': return wording('tool-tco-calculator', 'formula-average', { average: v.average, aws: v.aws, azure: v.azure, google: v.google });
      case 'formula-unit-cpu': return wording('tool-tco-calculator', 'formula-unit-cpu', { unit: v.unit, year: v.year, share: v.share, size: v.size });
      case 'formula-unit-ram': return wording('tool-tco-calculator', 'formula-unit-ram', { unit: v.unit, year: v.year, share: v.share, size: v.size });
      case 'formula-unit-disk': return wording('tool-tco-calculator', 'formula-unit-disk', { unit: v.unit, year: v.year, share: v.share, size: v.size });
      case 'formula-standard-vm': return wording('tool-tco-calculator', 'formula-standard-vm', { year: v.year, vcpu: v.vcpu, cpu: v.cpu, memory: v.memory, ram: v.ram, disk: v.disk, diskUnit: v.diskUnit });
      case 'formula-threads': return wording('tool-tco-calculator', 'formula-threads', { threads: v.threads, cores: v.cores });
      case 'formula-usable-threads': return wording('tool-tco-calculator', 'formula-usable-threads', { usable: v.usable, threads: v.threads, hypervisor: v.hypervisor, ha: v.ha });
      case 'formula-sellable-threads': return wording('tool-tco-calculator', 'formula-sellable-threads', { sellable: v.sellable, usable: v.usable, buffer: v.buffer });
      case 'formula-buffer-total': return wording('tool-tco-calculator', 'formula-buffer-total', { total: v.total, sellable: v.sellable, threads: v.threads });
      case 'formula-sellable-memory': return wording('tool-tco-calculator', 'formula-sellable-memory', { sellable: v.sellable, memory: v.memory, ha: v.ha, buffer: v.buffer, hypervisor: v.hypervisor });
      case 'formula-sellable-memory-tiered': return wording('tool-tco-calculator', 'formula-sellable-memory-tiered', { tiered: v.tiered, sellable: v.sellable, tiering: v.tiering });
      case 'formula-vcpu-capacity': return wording('tool-tco-calculator', 'formula-vcpu-capacity', { capacity: v.capacity, sellable: v.sellable, overcommit: v.overcommit });
      case 'formula-fit-cpu': return wording('tool-tco-calculator', 'formula-fit-cpu', { fit: v.fit, capacity: v.capacity, size: v.size });
      case 'formula-fit-memory': return wording('tool-tco-calculator', 'formula-fit-memory', { fit: v.fit, capacity: v.capacity, size: v.size });
      case 'formula-fit-min': return wording('tool-tco-calculator', 'formula-fit-min', { fit: v.fit, cpu: v.cpu, memory: v.memory });
      case 'formula-overcommit-actual': return wording('tool-tco-calculator', 'formula-overcommit-actual', { actual: v.actual, fit: v.fit, vcpu: v.vcpu, threads: v.threads, perCore: v.perCore });
      case 'formula-public-per-host': return wording('tool-tco-calculator', 'formula-public-per-host', { total: v.total, year: v.year, years: v.years, fit: v.fit });
      case 'formula-budget-host': return wording('tool-tco-calculator', 'formula-budget-host', { budget: v.budget, total: v.total, other: v.other, discount: v.discount });
      case 'formula-invest-host': return wording('tool-tco-calculator', 'formula-invest-host', { invest: v.invest, budget: v.budget, target: v.target });
      case 'formula-vcf-cost': return wording('tool-tco-calculator', 'formula-vcf-cost', { cost: v.cost, paid: v.paid, cores: v.cores, years: v.years });
      case 'formula-remaining': return wording('tool-tco-calculator', 'formula-remaining', { remaining: v.remaining, invest: v.invest, vcf: v.vcf });
      case 'formula-balance': return wording('tool-tco-calculator', 'formula-balance', { balance: v.balance, remaining: v.remaining, spent: v.spent });
      case 'formula-cost-year': return wording('tool-tco-calculator', 'formula-cost-year', { year: v.year, invest: v.invest, years: v.years });
      case 'formula-cost-unit-cpu': return wording('tool-tco-calculator', 'formula-cost-unit-cpu', { unit: v.unit, year: v.year, share: v.share, capacity: v.capacity });
      case 'formula-cost-unit-ram': return wording('tool-tco-calculator', 'formula-cost-unit-ram', { unit: v.unit, year: v.year, share: v.share, capacity: v.capacity });
      case 'formula-cost-unit-disk': return wording('tool-tco-calculator', 'formula-cost-unit-disk', { unit: v.unit, year: v.year, share: v.share, capacity: v.capacity });
      case 'formula-price-vm': return wording('tool-tco-calculator', 'formula-price-vm', { price: v.price, vcpu: v.vcpu, cpu: v.cpu, memory: v.memory, ram: v.ram, disk: v.disk, diskUnit: v.diskUnit });
      case 'formula-cheaper': return wording('tool-tco-calculator', 'formula-cheaper', { cheaper: v.cheaper, price: v.price, publicPrice: v.publicPrice });
      case 'formula-hosts': return wording('tool-tco-calculator', 'formula-hosts', { hosts: v.hosts, vms: v.vms, fit: v.fit });
      case 'formula-public-total': return wording('tool-tco-calculator', 'formula-public-total', { total: v.total, year: v.year, years: v.years, vms: v.vms, other: v.other, discount: v.discount });
      case 'formula-private-total': return wording('tool-tco-calculator', 'formula-private-total', { total: v.total, invest: v.invest, hosts: v.hosts });
      case 'formula-saving-total': return wording('tool-tco-calculator', 'formula-saving-total', { saving: v.saving, public: v.public, private: v.private });
      case 'formula-saving-year': return wording('tool-tco-calculator', 'formula-saving-year', { year: v.year, saving: v.saving, years: v.years });
      case 'formula-saving-pct': return wording('tool-tco-calculator', 'formula-saving-pct', { pct: v.pct, saving: v.saving, public: v.public });
      default: throw new Error(`no wording read for the formula ${f.entry}`);
    }
  };

  /** Open the step of a number, scroll to it and mark it for a moment. */
  const jump = (id: string) => {
    const n = res.nums[id];
    if (n) setStep(n.step);
    setMark(id);
    setTimeout(() => { document.getElementById(anchor(id))?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 60);
    setTimeout(() => setMark((m) => (m === id ? null : m)), 2600);
  };

  // ---- pieces (called as functions, so an input keeps its focus while the visitor types) ----
  const field = (p: { k: keyof TcoInput; id: string; text: string; hint?: string; unit?: string; min?: number; step?: number }) => (
    <label key={p.id} id={anchor(p.id)} data-number={p.id} className={mark === p.id ? 'tco-hl' : undefined} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 120px 52px', gap: '4px 12px', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: 'block', fontSize: '14.5px', color: 'var(--ink3)', lineHeight: 1.35 }}>{p.text}</span>
        {p.hint && <span style={{ display: 'block', marginTop: '3px', fontSize: '12.5px', color: 'var(--mute)', lineHeight: 1.45 }}>{p.hint}</span>}
      </span>
      <NumInput value={inp[p.k]} onChange={set(p.k)} step={p.step} min={p.min} />
      <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>{p.unit ?? ''}</span>
    </label>
  );

  /** A number the page computes: its name, its value, the mark when it moved, and its arithmetic with the values filled in. */
  const line = (id: string, opts: { big?: boolean } = {}) => {
    const n: Num | undefined = res.nums[id];
    if (!n) return null;
    const flash = moved.has(id);
    return (
      <div key={id} id={anchor(id)} data-number={id} className={`${mark === id ? 'tco-hl ' : ''}${flash ? 'tco-flash' : ''}`} style={{ padding: '10px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
          <span style={{ flex: 1, minWidth: 0, fontSize: '14.5px', color: 'var(--ink3)' }}>{label[id]}</span>
          <span style={{ fontFamily: MONO, fontSize: opts.big ? '20px' : '15px', fontWeight: opts.big ? 600 : 500, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
            {show(n)}
            {flash && <span data-moved style={{ marginLeft: '8px', fontSize: '10.5px', fontWeight: 400, color: 'var(--accent)' }}>{wording('tool-tco-calculator', 'moved-mark')}</span>}
          </span>
        </div>
        <div style={{ marginTop: '3px', fontSize: '12.5px', lineHeight: 1.5, color: 'var(--mute)' }}>
          <span className="sr-only" style={srOnly}>{wording('tool-tco-calculator', 'formula-label')}: </span>
          <span data-formula={id}>{formula(n.formula)}</span>
        </div>
      </div>
    );
  };

  const note = (text: string, key?: string) => <p key={key ?? text} style={{ margin: '10px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }}>{text}</p>;
  const guide = (texts: string[]) => <div style={{ display: 'grid', gap: '6px' }} data-guidance>{texts.map((t) => <p key={t} style={{ margin: 0, fontSize: '14.5px', lineHeight: 1.6, color: 'var(--ink3)' }}>{t}</p>)}</div>;
  const sub = (text: string) => <h3 style={h3}>{text}</h3>;
  const block = (children: React.ReactNode, key?: string) => <div key={key} style={{ marginTop: '18px' }}>{children}</div>;
  const row = (name: string, value: string) => <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}><span>{name}</span><span style={{ fontFamily: MONO }}>{value}</span></div>;

  const takes = (n: number) => (
    <p style={lineStyle} data-takes>
      <b style={lineLabel}>{wording('tool-tco-calculator', 'takes-from')}</b>{' '}
      {TAKES[n].length === 0 ? wording('tool-tco-calculator', 'takes-from-nothing') : TAKES[n].map((id, i) => (
        <span key={id}>
          {i > 0 && ' · '}
          <a href={`#${anchor(id)}`} onClick={(e) => { e.preventDefault(); jump(id); }} style={{ color: 'var(--accent)' }}>{label[id]}</a>
        </span>
      ))}
    </p>
  );
  const gives = (n: number) => (
    <p style={lineStyle} data-gives>
      <b style={lineLabel}>{wording('tool-tco-calculator', 'gives')}</b>{' '}
      {GIVES[n].map((id, i) => <span key={id}>{i > 0 && ' · '}{label[id]}: <span style={{ fontFamily: MONO, color: 'var(--ink)' }}>{res.nums[id] ? show(res.nums[id]) : '·'}</span></span>)}
    </p>
  );

  // ---- the step texts ----
  const short = [
    wording('tool-tco-calculator', 'step-1-short'), wording('tool-tco-calculator', 'step-2-short'), wording('tool-tco-calculator', 'step-3-short'),
    wording('tool-tco-calculator', 'step-4-short'), wording('tool-tco-calculator', 'step-5-short'), wording('tool-tco-calculator', 'step-6-short'),
  ];
  const title = [
    wording('tool-tco-calculator', 'step-1-title'), wording('tool-tco-calculator', 'step-2-title'), wording('tool-tco-calculator', 'step-3-title'),
    wording('tool-tco-calculator', 'step-4-title'), wording('tool-tco-calculator', 'step-5-title'), wording('tool-tco-calculator', 'step-6-title'),
  ];
  const blurb = [
    wording('tool-tco-calculator', 'step-1-blurb'), wording('tool-tco-calculator', 'step-2-blurb'), wording('tool-tco-calculator', 'step-3-blurb'),
    wording('tool-tco-calculator', 'step-4-blurb'), wording('tool-tco-calculator', 'step-5-blurb'), wording('tool-tco-calculator', 'step-6-blurb'),
  ];
  const headline = (n: number): string => (ok && res.nums[HEADLINE[n]] ? show(res.nums[HEADLINE[n]]) : '·');
  const updated = fmtDate(CLOUD_PRICES.updated);
  const nextUpdate = fmtDate(CLOUD_PRICES.next);
  const th: React.CSSProperties = { textAlign: 'left', padding: '8px 10px 8px 0', borderBottom: '1px solid rgba(var(--line-rgb),.14)', fontFamily: MONO, fontSize: '11px', fontWeight: 500, color: 'var(--mute)', verticalAlign: 'bottom' };
  const thr: React.CSSProperties = { ...th, textAlign: 'right' };
  const money = (value: number) => show({ value, kind: 'usd' });
  const num = (text: string) => <td style={{ ...td, textAlign: 'right', fontFamily: MONO }}>{text}</td>;

  const classNames = [wording('tool-tco-calculator', 's5-class-gold'), wording('tool-tco-calculator', 's5-class-silver'), wording('tool-tco-calculator', 's5-class-bronze')];
  const overcommitNames = [wording('tool-tco-calculator', 's5-overcommit-gold'), wording('tool-tco-calculator', 's5-overcommit-silver'), wording('tool-tco-calculator', 's5-overcommit-bronze')];
  const whyNames = [wording('tool-tco-calculator', 's5-why-gold'), wording('tool-tco-calculator', 's5-why-silver'), wording('tool-tco-calculator', 's5-why-bronze')];

  // Step 1: the prices of the three providers are editable cells of one table.
  const priceKeys: Record<ProviderId, { compute: keyof TcoInput; disk: keyof TcoInput; extras: keyof TcoInput; plan: keyof TcoInput }> = {
    aws: { compute: 'computeAws', disk: 'diskAws', extras: 'extrasAws', plan: 'servicePlanAws' },
    azure: { compute: 'computeAzure', disk: 'diskAzure', extras: 'extrasAzure', plan: 'servicePlanAzure' },
    google: { compute: 'computeGoogle', disk: 'diskGoogle', extras: 'extrasGoogle', plan: 'servicePlanGoogle' },
  };
  const step1 = (
    <>
      {guide([wording('tool-tco-calculator', 's1-q1'), wording('tool-tco-calculator', 's1-q2'), wording('tool-tco-calculator', 's1-q3')])}
      {block(<>
        {sub(wording('tool-tco-calculator', 's1-prices-title'))}
        <p style={lineStyle} data-price-date>{wording('tool-tco-calculator', 's1-prices-date', { date: updated, next: nextUpdate })}</p>
        <p style={{ ...lineStyle, marginTop: '4px' }}>{wording('tool-tco-calculator', 's1-prices-source')} {wording('tool-tco-calculator', 's1-prices-edit')}</p>
        <div style={{ overflowX: 'auto', marginTop: '8px' }}>
          <table style={tableStyle} data-provider-table>
            <thead><tr>
              <th scope="col" style={th}>{wording('tool-tco-calculator', 's1-col-provider')}</th>
              <th scope="col" style={th}>{wording('tool-tco-calculator', 's1-col-machine')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's1-col-compute')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's1-col-disk')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's1-col-extras')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's1-col-plan')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's1-col-total')}</th>
            </tr></thead>
            <tbody>
              {PROVIDERS.map((id) => {
                const c = CLOUD_PRICES.providers[id];
                const k = priceKeys[id];
                return (
                  <tr key={id}>
                    <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 500 }}>{providerName[id]}</th>
                    <td style={{ ...td, fontSize: '12.5px', color: 'var(--mute)' }}>{c.machine}, {c.disk}</td>
                    <td style={{ ...td, textAlign: 'right' }}><NumInput value={inp[k.compute]} onChange={set(k.compute)} label={`${providerName[id]}: ${wording('tool-tco-calculator', 's1-col-compute')}`} width={104} /></td>
                    <td style={{ ...td, textAlign: 'right' }}><NumInput value={inp[k.disk]} onChange={set(k.disk)} label={`${providerName[id]}: ${wording('tool-tco-calculator', 's1-col-disk')}`} step={0.01} width={92} /></td>
                    <td style={{ ...td, textAlign: 'right' }}><NumInput value={inp[k.extras]} onChange={set(k.extras)} label={`${providerName[id]}: ${wording('tool-tco-calculator', 's1-col-extras')}`} width={70} /></td>
                    <td style={{ ...td, textAlign: 'right' }}><NumInput value={inp[k.plan]} onChange={set(k.plan)} label={`${providerName[id]}: ${wording('tool-tco-calculator', 's1-col-plan')}`} width={92} /></td>
                    <td style={{ ...td, textAlign: 'right', fontFamily: MONO }} id={anchor(`price-${id}`)} data-number={`price-${id}`}>{res.nums[`price-${id}`] ? show(res.nums[`price-${id}`]) : '·'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {note(wording('tool-tco-calculator', 's1-extras-note'))}
        {note(wording('tool-tco-calculator', 's1-cpu-note'))}
      </>)}
      {block(<ProviderBars wording={wording} res={res} />)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's1-average-title'))}
        {line('vm-year', { big: true })}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's1-split-title'))}
        {note(wording('tool-tco-calculator', 's1-split-text', { vcpu: '4', memory: '16', disk: '0.5' }))}
        {field({ k: 'cpuShare', id: 'cpu-share', text: wording('tool-tco-calculator', 's1-split-cpu'), unit: UNIT.pct })}
        {field({ k: 'ramShare', id: 'ram-share', text: wording('tool-tco-calculator', 's1-split-ram'), unit: UNIT.pct })}
        <div style={lineStyle}>{row(wording('tool-tco-calculator', 's1-split-disk'), `${dec(100 - inp.cpuShare - inp.ramShare)}%`)}</div>
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's1-unit-title'))}
        {note(wording('tool-tco-calculator', 's1-unit-text'))}
        {line('unit-cpu')}{line('unit-ram')}{line('unit-disk')}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's1-vm-title'))}
        {note(wording('tool-tco-calculator', 's1-vm-text'))}
        {field({ k: 'vcpu', id: 'vcpu', text: wording('tool-tco-calculator', 's1-vcpu'), unit: UNIT.vcpu, min: 1 })}
        {field({ k: 'memoryGB', id: 'memory', text: wording('tool-tco-calculator', 's1-memory'), unit: UNIT.gb, min: 1 })}
        {field({ k: 'diskTB', id: 'disk', text: wording('tool-tco-calculator', 's1-disk'), unit: UNIT.tb, step: 0.1 })}
        {line('standard-vm-year', { big: true })}
      </>)}
    </>
  );

  const step2 = (
    <>
      {guide([wording('tool-tco-calculator', 's2-q1'), wording('tool-tco-calculator', 's2-q2'), wording('tool-tco-calculator', 's2-q3'), wording('tool-tco-calculator', 's2-q4'), wording('tool-tco-calculator', 's2-q5'), wording('tool-tco-calculator', 's2-q6')])}
      {block(<>
        {sub(wording('tool-tco-calculator', 's2-host-title'))}
        {note(wording('tool-tco-calculator', 's2-host-text'))}
        {field({ k: 'cores', id: 'cores', text: wording('tool-tco-calculator', 's2-cores'), hint: wording('tool-tco-calculator', 's2-cores-hint'), unit: UNIT.cores, min: 1 })}
        {line('threads')}
        {note(wording('tool-tco-calculator', 's2-threads-note'))}
        {field({ k: 'memoryHostGB', id: 'host-memory', text: wording('tool-tco-calculator', 's2-memory'), unit: UNIT.gb, min: 1 })}
        {field({ k: 'tiering', id: 'tiering', text: wording('tool-tco-calculator', 's2-tiering'), hint: wording('tool-tco-calculator', 's2-tiering-hint'), min: 1, step: 0.5 })}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's2-hyp-title'))}
        {note(wording('tool-tco-calculator', 's2-hyp-text'))}
        {field({ k: 'hypervisorThreads', id: 'hyp-threads', text: wording('tool-tco-calculator', 's2-hyp-threads'), unit: UNIT.threads })}
        {field({ k: 'hypervisorGB', id: 'hyp-memory', text: wording('tool-tco-calculator', 's2-hyp-memory'), unit: UNIT.gb })}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's2-buffers-title'))}
        {field({ k: 'haPct', id: 'ha', text: wording('tool-tco-calculator', 's2-ha'), hint: wording('tool-tco-calculator', 's2-ha-hint'), unit: UNIT.pct })}
        {line('usable-threads')}
        {field({ k: 'bufferPct', id: 'buffer', text: wording('tool-tco-calculator', 's2-buffer'), hint: wording('tool-tco-calculator', 's2-buffer-hint'), unit: UNIT.pct })}
        {line('sellable-threads', { big: true })}
        {line('buffer-total')}
        {note(wording('tool-tco-calculator', 's2-buffer-note'))}
        {line('sellable-memory')}
        {line('sellable-memory-tiered', { big: true })}
        {note(wording('tool-tco-calculator', 's2-tiered-note'))}
      </>)}
      {block(<CapacityDrawings wording={wording} res={res} inp={inp} />)}
    </>
  );

  const step3 = (
    <>
      {guide([wording('tool-tco-calculator', 's3-q1')])}
      {block(<>
        {sub(wording('tool-tco-calculator', 's3-vm-title'))}
        {field({ k: 'vcpu', id: 'vcpu-3', text: wording('tool-tco-calculator', 's1-vcpu'), unit: UNIT.vcpu, min: 1 })}
        {field({ k: 'memoryGB', id: 'memory-3', text: wording('tool-tco-calculator', 's1-memory'), unit: UNIT.gb, min: 1 })}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's3-cpu-title'))}
        {field({ k: 'overcommit', id: 'overcommit', text: wording('tool-tco-calculator', 's3-overcommit'), hint: wording('tool-tco-calculator', 's3-overcommit-hint'), step: 0.5, min: 0.5 })}
        {line('vcpu-capacity')}{line('fit-cpu')}{line('overcommit-actual')}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's3-memory-title'))}
        {line('fit-memory')}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's3-summary-title'))}
        {line('fit', { big: true })}
        <p style={lineStyle} data-binding>{res.limit === 'cpu' ? wording('tool-tco-calculator', 's3-binding-cpu') : wording('tool-tco-calculator', 's3-binding-memory')}</p>
        {note(wording('tool-tco-calculator', 's3-next'))}
      </>)}
      {block(<FitBars wording={wording} res={res} />)}
    </>
  );

  const balanceText = !ok ? '' : Math.abs(res.balance) < 1000 ? wording('tool-tco-calculator', 's4-balance-zero') : res.balance > 0 ? wording('tool-tco-calculator', 's4-balance-positive') : wording('tool-tco-calculator', 's4-balance-negative');
  const step4 = (
    <>
      {guide([wording('tool-tco-calculator', 's4-q1'), wording('tool-tco-calculator', 's4-q2'), wording('tool-tco-calculator', 's4-q3')])}
      {block(<>
        {field({ k: 'years', id: 'years', text: wording('tool-tco-calculator', 's4-years'), hint: wording('tool-tco-calculator', 's4-years-hint'), unit: UNIT.years, min: 1 })}
        {line('public-per-host')}
        {field({ k: 'otherPct', id: 'other', text: wording('tool-tco-calculator', 's4-other'), hint: wording('tool-tco-calculator', 's4-other-hint'), unit: UNIT.pct })}
        {field({ k: 'discountPct', id: 'discount', text: wording('tool-tco-calculator', 's4-discount'), hint: wording('tool-tco-calculator', 's4-discount-hint'), unit: UNIT.pct, step: 0.5 })}
        {line('budget-host')}
        {field({ k: 'savingTargetPct', id: 'target', text: wording('tool-tco-calculator', 's4-target'), hint: wording('tool-tco-calculator', 's4-target-hint'), unit: UNIT.pct })}
        {line('invest-host', { big: true })}
      </>)}
      {block(<BudgetFlow wording={wording} res={res} inp={inp} />)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's4-vcf-title'))}
        <div style={lineStyle}>{row(wording('tool-tco-calculator', 's4-vcf-cores'), int(inp.cores))}</div>
        {field({ k: 'licenceList', id: 'licence-list', text: wording('tool-tco-calculator', 's4-vcf-list'), unit: UNIT.usd })}
        {field({ k: 'licencePaid', id: 'licence', text: wording('tool-tco-calculator', 's4-vcf-paid'), hint: wording('tool-tco-calculator', 's4-vcf-paid-hint'), unit: UNIT.usd })}
        {line('vcf-cost')}{line('remaining')}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's4-split-title'))}
        {field({ k: 'server', id: 'server', text: wording('tool-tco-calculator', 's4-server'), hint: wording('tool-tco-calculator', 's4-server-hint'), unit: UNIT.usd })}
        {field({ k: 'network', id: 'network', text: wording('tool-tco-calculator', 's4-network'), unit: UNIT.usd })}
        {field({ k: 'admin', id: 'admin', text: wording('tool-tco-calculator', 's4-admin'), hint: wording('tool-tco-calculator', 's4-admin-hint'), unit: UNIT.usd })}
        {field({ k: 'support', id: 'support', text: wording('tool-tco-calculator', 's4-support'), hint: wording('tool-tco-calculator', 's4-support-hint'), unit: UNIT.usd })}
        {field({ k: 'facility', id: 'facility', text: wording('tool-tco-calculator', 's4-facility'), hint: wording('tool-tco-calculator', 's4-facility-hint'), unit: UNIT.usd })}
        {line('balance', { big: true })}
        <p style={lineStyle} data-balance>{balanceText}</p>
        {note(wording('tool-tco-calculator', 's4-balance-note'))}
      </>)}
      <BudgetSplit wording={wording} res={res} inp={inp} />
    </>
  );

  const step5 = (
    <>
      {guide([wording('tool-tco-calculator', 's5-q1'), wording('tool-tco-calculator', 's5-q2'), wording('tool-tco-calculator', 's5-q3'), wording('tool-tco-calculator', 's5-q4')])}
      {block(<>
        {line('cost-year', { big: true })}
        {sub(wording('tool-tco-calculator', 's5-capacity-title'))}
        <div style={{ ...lineStyle, display: 'grid', gap: '4px' }}>
          {row(wording('tool-tco-calculator', 's5-capacity-threads'), dec(res.sellableThreads))}
          {row(wording('tool-tco-calculator', 's5-capacity-memory'), dec(res.sellableMemory))}
          {row(wording('tool-tco-calculator', 's5-capacity-disk'), dec(inp.diskTB * res.fit))}
        </div>
        {note(wording('tool-tco-calculator', 's5-capacity-memory-note'))}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's5-share-title'))}
        {note(wording('tool-tco-calculator', 's5-share-text'))}
        {field({ k: 'costCpuShare', id: 'cost-cpu-share', text: wording('tool-tco-calculator', 's5-share-cpu'), unit: UNIT.pct })}
        {field({ k: 'costRamShare', id: 'cost-ram-share', text: wording('tool-tco-calculator', 's5-share-ram'), unit: UNIT.pct })}
        <div style={lineStyle}>{row(wording('tool-tco-calculator', 's5-share-disk'), `${dec(100 - inp.costCpuShare - inp.costRamShare)}%`)}</div>
        {note(wording('tool-tco-calculator', 's5-share-hint'))}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's5-unit-title'))}
        {note(wording('tool-tco-calculator', 's5-unit-text'))}
        {line('cost-unit-cpu')}{line('cost-unit-ram')}{line('cost-unit-disk')}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's5-price-title'))}
        {note(wording('tool-tco-calculator', 's5-price-text'))}
        <div style={{ overflowX: 'auto', marginTop: '8px' }}>
          <table style={tableStyle} data-class-table>
            <thead><tr>
              <th scope="col" style={th}>{wording('tool-tco-calculator', 's5-col-class')}</th>
              <th scope="col" style={th}>{wording('tool-tco-calculator', 's5-col-overcommit')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's5-col-cpu')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's5-col-memory')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's5-col-disk')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's5-col-vm')}</th>
              <th scope="col" style={thr}>{wording('tool-tco-calculator', 's5-col-cheaper')}</th>
            </tr></thead>
            <tbody>
              {res.classes.map((c, k) => (
                <tr key={c.name}>
                  <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 600 }}>{classNames[k]}</th>
                  <td style={td}>{overcommitNames[k]}</td>
                  {num(money(c.cpu))}{num(money(c.ram))}{num(money(c.disk))}{num(money(c.vmYear))}{num(show({ value: c.cheaper, kind: 'pct' }))}
                </tr>
              ))}
              <tr>
                <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 600 }}>{wording('tool-tco-calculator', 's5-public-row')}</th>
                <td style={td} />
                {num(money(res.unit.cpu))}{num(money(res.unit.ram))}{num(money(res.unit.disk))}{num(money(res.standardVmYear))}
                <td style={td} />
              </tr>
            </tbody>
          </table>
        </div>
        {note(wording('tool-tco-calculator', 's5-price-note-1'))}
        {note(wording('tool-tco-calculator', 's5-price-note-2'))}
        {note(wording('tool-tco-calculator', 's5-price-note-3'))}
        <ul style={{ margin: '10px 0 0', paddingLeft: '20px', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }}>{whyNames.map((w) => <li key={w}>{w}</li>)}</ul>
        {line('price-vm-gold')}{line('price-vm-silver')}{line('price-vm-bronze')}
        {line('cheaper-gold')}{line('cheaper-silver')}{line('cheaper-bronze')}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's5-compare-title'))}
        <table style={tableStyle} data-compare-table>
          <thead><tr>
            <th scope="col" style={th} />
            <th scope="col" style={thr}>{wording('tool-tco-calculator', 's5-compare-public')}</th>
            <th scope="col" style={thr}>{wording('tool-tco-calculator', 's5-compare-cost')}</th>
          </tr></thead>
          <tbody>
            <tr><th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 500 }}>{wording('tool-tco-calculator', 's5-compare-cpu')}</th>{num(money(res.unit.cpu))}{num(money(res.costUnit.cpu))}</tr>
            <tr><th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 500 }}>{wording('tool-tco-calculator', 's5-compare-memory')}</th>{num(money(res.unit.ram))}{num(money(res.costUnit.ram))}</tr>
            <tr><th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 500 }}>{wording('tool-tco-calculator', 's5-compare-disk')}</th>{num(money(res.unit.disk))}{num(money(res.costUnit.disk))}</tr>
          </tbody>
        </table>
      </>)}
      {block(<PriceBars wording={wording} res={res} />)}
    </>
  );

  const negative = ok && res.saving < 0;
  const step6 = (
    <>
      {guide([wording('tool-tco-calculator', 's6-q1'), wording('tool-tco-calculator', 's6-q2'), wording('tool-tco-calculator', 's6-q3'), wording('tool-tco-calculator', 's6-q4'), wording('tool-tco-calculator', 's6-q5')])}
      {block(<>
        {field({ k: 'vms', id: 'vms', text: wording('tool-tco-calculator', 's6-vms'), hint: wording('tool-tco-calculator', 's6-vms-hint'), min: 1 })}
        {note(wording('tool-tco-calculator', 's6-years-note', { years: int(inp.years) }))}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's6-public-title'))}
        {line('public-total')}
        {note(wording('tool-tco-calculator', 's6-public-note'))}
        {sub(wording('tool-tco-calculator', 's6-private-title'))}
        {line('hosts')}
        {note(wording('tool-tco-calculator', 's6-private-note'))}
        {line('private-total')}
      </>)}
      {block(<>
        {sub(wording('tool-tco-calculator', 's6-saving-title'))}
        {line('saving-total', { big: true })}{line('saving-year', { big: true })}{line('saving-pct', { big: true })}
        {note(wording('tool-tco-calculator', 's6-saving-note'))}
        <div style={{ marginTop: '14px' }} role="status" data-verdict={negative ? 'negative' : 'positive'}>
          <Instrument>
            {negative
              ? <b style={{ fontSize: '17px' }}>{wording('tool-tco-calculator', 's6-negative')}</b>
              : <span style={{ fontSize: '16px' }}>{ok ? wording('tool-tco-calculator', 's6-positive', { saving: int(res.saving), years: int(inp.years), pct: pct1(res.savingPct) }) : '·'}</span>}
          </Instrument>
        </div>
      </>)}
      {block(
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,340px),1fr))', gap: '28px' }}>
          <SidesDrawing wording={wording} res={res} />
          <div style={{ display: 'grid', gap: '22px', alignContent: 'start' }}><TotalBars wording={wording} res={res} /><HostRow wording={wording} res={res} /></div>
        </div>,
      )}
    </>
  );
  const stepBody = [step1, step2, step3, step4, step5, step6][step - 1];

  // ---- the exports of R-TOOL-009 ----
  const markdown = () => tcoMarkdown(
    wording('tool-tco-calculator', 'page-title'),
    STEPS.map((n) => ({ title: short[n - 1], headline: headline(n) })),
    wording('tool-tco-calculator', 'markdown-source', { date: updated }),
  );
  const leftOut = [
    wording('tool-tco-calculator', 'leaves-out-1'), wording('tool-tco-calculator', 'leaves-out-2'), wording('tool-tco-calculator', 'leaves-out-3'), wording('tool-tco-calculator', 'leaves-out-4'),
  ];
  const sources = [
    { href: '/read/part-1/your-private-cloud', text: wording('tool-tco-calculator', 'sources-book') },
    { href: '/tools/capacity-planner', text: wording('tool-tco-calculator', 'sources-planner') },
  ];
  const report = () => ({
    title: wording('tool-tco-calculator', 'page-title'),
    subtitle: wording('tool-tco-calculator', 'print-subtitle', { vms: int(inp.vms), years: int(inp.years) }),
    html: `<table><tbody>${Object.values(res.nums).map((n) => `<tr><td>${esc(label[n.id] ?? n.id)}</td><td>${esc(show(n))}</td></tr>`).join('')}</tbody></table>`
      + `<h2>${esc(wording('tool-tco-calculator', 'leaves-out-title'))}</h2><ul>${leftOut.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
      + `<p>${esc(wording('tool-tco-calculator', 'last-update', { date: updated, next: nextUpdate }))}</p>`
      + `<p>${esc(wording('tool-tco-calculator', 'not-official'))}</p>`,
  });
  const seed = wording('tool-tco-calculator', 'ask-seed', {
    vms: int(inp.vms), years: int(inp.years), fit: int(res.fit), hosts: int(res.hosts), saving: ok ? int(res.saving) : '·',
  });

  return (
    <ToolScreen
      no="08" name={wording('tool-tco-calculator', 'page-title')}
      title={wording('tool-tco-calculator', 'page-title')}
      lede={wording('tool-tco-calculator', 'page-intro')}
    >
      <div data-tco-flow>
        <section data-method aria-labelledby={`${uid}-method`} style={{ border: `1px solid ${hair}`, borderRadius: '18px', background: 'var(--panel)', padding: '20px 22px' }}>
          <h2 id={`${uid}-method`} style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{wording('tool-tco-calculator', 'method-title')}</h2>
          <ol style={{ margin: '10px 0 0', paddingLeft: '20px', display: 'grid', gap: '4px', fontSize: '14.5px', lineHeight: 1.6, color: 'var(--ink3)' }}>
            <li>{wording('tool-tco-calculator', 'method-1')}</li>
            <li>{wording('tool-tco-calculator', 'method-2')}</li>
            <li>{wording('tool-tco-calculator', 'method-3')}</li>
          </ol>
          <div style={{ marginTop: '18px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: '24px' }}>
            <div>
              <h3 style={h3}>{wording('tool-tco-calculator', 'method-fit-title')}</h3>
              <p style={{ ...lineStyle, color: 'var(--ink3)' }}>{wording('tool-tco-calculator', 'method-fit-lead')} {wording('tool-tco-calculator', 'method-fit-case')}</p>
              <dl style={{ margin: '8px 0 0', display: 'grid', gridTemplateColumns: 'auto auto 1fr', gap: '6px 14px', fontSize: '14px' }}>
                <dt style={{ fontWeight: 600 }}>{wording('tool-tco-calculator', 'method-fit-private-name')}</dt><dd style={{ margin: 0, fontFamily: MONO }}>{wording('tool-tco-calculator', 'method-fit-private-size')}</dd><dd style={{ margin: 0, color: 'var(--mute)' }}>{wording('tool-tco-calculator', 'method-fit-private-text')}</dd>
                <dt style={{ fontWeight: 600 }}>{wording('tool-tco-calculator', 'method-fit-public-name')}</dt><dd style={{ margin: 0, fontFamily: MONO }}>{wording('tool-tco-calculator', 'method-fit-public-size')}</dd><dd style={{ margin: 0, color: 'var(--mute)' }}>{wording('tool-tco-calculator', 'method-fit-public-text')}</dd>
              </dl>
            </div>
            <div>
              <h3 style={h3}>{wording('tool-tco-calculator', 'method-covers-title')}</h3>
              <ul style={{ margin: '8px 0 0', paddingLeft: '20px', fontSize: '14px', lineHeight: 1.6, color: 'var(--ink3)' }}>
                <li>{wording('tool-tco-calculator', 'method-covers-1')}</li>
                <li>{wording('tool-tco-calculator', 'method-covers-2')}</li>
                <li>{wording('tool-tco-calculator', 'method-covers-3')}</li>
              </ul>
            </div>
          </div>
        </section>

        {/* The map: six boxes joined by arrows, each with its main number; a box opens its step (R-TOOL-011). */}
        <nav id="tco-map" aria-label={wording('tool-tco-calculator', 'map-label')} data-map style={{ marginTop: '24px', scrollMarginTop: '80px' }}>
          <Kicker>{wording('tool-tco-calculator', 'map-label')}</Kicker>
          <ol style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', gap: '8px', listStyle: 'none', margin: '10px 0 0', padding: 0 }}>
            {STEPS.map((n) => (
              <li key={n} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 150px', minWidth: 0 }}>
                <button
                  type="button" data-map-box={n} aria-current={step === n ? 'step' : undefined} aria-label={`${short[n - 1]}: ${headline(n)}`}
                  onClick={() => go(n)}
                  className="h-soft12"
                  style={{ flex: 1, minWidth: 0, display: 'block', textAlign: 'left', color: 'inherit', cursor: 'pointer', padding: '12px 14px', border: `${step === n ? 2 : 1}px solid ${step === n || lastStep === n ? 'var(--accent)' : hair}`, borderRadius: '12px', background: 'var(--panel)' }}
                >
                  <span style={{ display: 'block', fontFamily: MONO, fontSize: '10.5px', color: 'var(--mute)' }}>{n} · {short[n - 1]}</span>
                  <span style={{ display: 'block', marginTop: '4px', fontSize: '19px', fontWeight: 500, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>{headline(n)}</span>
                  <span style={{ display: 'block', marginTop: '2px', fontSize: '11.5px', color: 'var(--mute)', lineHeight: 1.3 }}>{label[HEADLINE[n]]}</span>
                  {lastStep === n && <span data-last-changed style={{ display: 'block', marginTop: '4px', fontFamily: MONO, fontSize: '10.5px', color: 'var(--accent)' }}>↑ {wording('tool-tco-calculator', 'moved-mark')}</span>}
                </button>
                {n < 6 && <span aria-hidden data-map-arrow style={{ color: 'var(--mute)', fontFamily: MONO }}>→</span>}
              </li>
            ))}
          </ol>
          <p style={{ margin: '8px 0 0', fontSize: '12.5px', color: 'var(--mute)' }} aria-live="polite">
            {wording('tool-tco-calculator', 'map-hint')}{lastStep ? ` ${wording('tool-tco-calculator', 'moved-since', { n: lastStep })}` : ''}
          </p>
        </nav>

        {res.problems.length > 0 && (
          <div role="alert" style={{ marginTop: '16px', padding: '12px 16px', border: '1px solid color-mix(in oklch, var(--red) 45%, transparent)', borderRadius: '12px', fontSize: '14px' }}>
            {res.problems.map((p) => <div key={p}>{problemText[p]}</div>)}
          </div>
        )}

        <div style={{ marginTop: '20px' }}>
          <Stack gap={16}>
            <section id={`step-${step}`} data-step={step} aria-labelledby={`step-title-${step}`} style={{ border: `1px solid ${hair}`, borderRadius: '18px', background: 'var(--panel)', padding: '22px', scrollMarginTop: '90px' }}>
              <div style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--accent)' }}>{wording('tool-tco-calculator', 'step-number', { n: step })}</div>
              <h2 id={`step-title-${step}`} ref={headingRef} tabIndex={-1} style={{ margin: '4px 0 0', fontSize: '22px', fontWeight: 600, letterSpacing: '-.01em', outline: 'none' }}>{title[step - 1]}</h2>
              <p style={{ margin: '8px 0 0', fontSize: '14.5px', color: 'var(--mute)' }}>{blurb[step - 1]}</p>
              {takes(step)}
              <div style={{ marginTop: '14px' }}>{stepBody}</div>
              {gives(step)}
              <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                <button type="button" data-back onClick={() => go(step - 1)} disabled={step === 1} className="h-soft12" style={navButton(step === 1)}>{wording('tool-tco-calculator', 'back')}</button>
                <button type="button" data-next onClick={() => go(step + 1)} disabled={step === 6} className="h-soft12" style={navButton(step === 6, true)}>{wording('tool-tco-calculator', 'next')}</button>
              </div>
            </section>

            <Panel title={wording('tool-tco-calculator', 'leaves-out-title')}>
              <ul style={{ margin: 0, paddingLeft: '20px', fontSize: '14.5px', lineHeight: 1.6, color: 'var(--ink3)' }} data-leaves-out>
                {leftOut.map((l) => <li key={l}>{l}</li>)}
              </ul>
              <p style={{ ...lineStyle, marginTop: '14px' }} data-last-update>{wording('tool-tco-calculator', 'last-update', { date: updated, next: nextUpdate })}</p>
              <div style={{ marginTop: '12px' }}><Kicker>{wording('tool-tco-calculator', 'sources-title')}</Kicker></div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }} data-sources>
                {sources.map((s) => (
                  <Link key={s.href} href={s.href} className="h-accent" style={{ padding: '7px 12px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontSize: '13px', color: 'var(--ink3)' }}>{s.text}</Link>
                ))}
              </div>
              <div style={{ marginTop: '16px' }}>
                <Actions>
                  <AskButton primary seed={seed} label={wording('tool-tco-calculator', 'action-ask')} />
                  <CopyButton text={markdown()} label={wording('tool-tco-calculator', 'action-copy')} />
                  <PdfButton get={report} label={wording('tool-tco-calculator', 'action-print')} />
                  <button type="button" data-reset onClick={() => setInp(defaultInput())} className="h-soft12" style={{ display: 'inline-flex', padding: '12px 18px', border: 0, borderRadius: '9px', background: 'rgba(var(--line-rgb),.08)', color: 'inherit', fontSize: '14px', cursor: 'pointer' }}>
                    {wording('tool-tco-calculator', 'reset-label')}
                  </button>
                </Actions>
              </div>
              <p style={{ margin: '14px 0 0', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>{wording('tool-tco-calculator', 'not-official')}</p>
            </Panel>
          </Stack>
        </div>
      </div>
    </ToolScreen>
  );
}

// ---- small shared pieces ----
const srOnly: React.CSSProperties = { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 };
const lineStyle: React.CSSProperties = { margin: '10px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' };
const lineLabel: React.CSSProperties = { fontFamily: MONO, fontSize: '11px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 500 };
const tableStyle: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: '14px' };
const td: React.CSSProperties = { padding: '8px 10px 8px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)', verticalAlign: 'middle' };
const h3: React.CSSProperties = { margin: 0, fontSize: '16px', fontWeight: 600 };
const navButton = (disabled: boolean, primary = false): React.CSSProperties => ({
  padding: '11px 20px', border: 0, borderRadius: '9px', fontSize: '14.5px', cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.4 : 1,
  background: primary ? 'var(--accent)' : 'rgba(var(--line-rgb),.08)', color: primary ? 'var(--bg)' : 'inherit',
});
