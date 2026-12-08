'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CATALOG_COMMIT, CATALOG_ROWS, EXAMPLES, LIMIT_NAME, PLANNER_BASE, computeTco, estateFromInventory, exampleInput, show, tcoMarkdown, usable,
  type ExampleKey, type Formula, type Num, type TcoInput, type TcoResult,
} from '@/site-logic/calculators/tcoCalculator';
import { esc } from '@/site-logic/calculators/format';
import { useWording, useWordingFiles } from '@/site-logic/wording/WordingProvider';
import Link from '@/user-interface/frame/PageLink';
import { MONO } from '../frame/ui';
import { Actions, AskButton, CopyButton, Instrument, Kicker, Note, Panel, PdfButton, Stack, ToolScreen } from './kit';

// The TCO calculator (R-TOOL-011 to R-TOOL-014): six steps over the maths of site-logic/calculators/tcoCalculator.ts. Every word a
// visitor reads is an entry of wording/tool-tco-calculator.md; the code holds no typed text (R-WORDING-004). The page has no
// state outside the browser: an RVTools export is read here and sends nothing anywhere.

type Origin = 'example' | 'read' | 'yours';
type Estates = Record<'gold' | 'silver' | 'bronze', ReturnType<typeof estateFromInventory>>;
const CLASS_KEYS = ['gold', 'silver', 'bronze'] as const;
const UNIT = { usd: 'US$', gb: 'GB', tb: 'TB', ghz: 'GHz', pct: '%', cores: 'cores', years: 'years', hosts: 'hosts' };
const STEPS = [1, 2, 3, 4, 5, 6];
const hair = 'rgba(var(--line-rgb),.12)';

/** The id of the element that shows a number: a "Takes from" link scrolls to it and marks it. */
const anchor = (id: string) => `n-${id}`;

export default function TcoCalculator() {
  const wording = useWording();
  const words = useWordingFiles();
  const [inp, setInp] = useState<TcoInput>(() => exampleInput());
  const [origin, setOrigin] = useState<Partial<Record<keyof TcoInput, Origin>>>({});
  const [open, setOpen] = useState<boolean[]>(() => STEPS.map(() => true));
  const [moved, setMoved] = useState<Set<string>>(new Set());
  const [lastStep, setLastStep] = useState<number | null>(null);
  const [mark, setMark] = useState<string | null>(null);
  const [provider, setProvider] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [fallback, setFallback] = useState<(typeof CLASS_KEYS)[number]>('silver');
  const [estates, setEstates] = useState<Estates | null>(null);
  const res = useMemo(() => computeTco(inp), [inp]);
  const ok = usable(res);

  // Which numbers moved, and the last step that changed (R-TOOL-011).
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

  const years = int(inp.years);
  const set = (k: keyof TcoInput) => (v: number) => { setInp((s) => ({ ...s, [k]: v })); setOrigin((o) => ({ ...o, [k]: 'yours' })); };
  const originOf = (k: keyof TcoInput): Origin => origin[k] ?? (k in EXAMPLES ? 'example' : 'yours');
  const toggle = (i: number) => setOpen((o) => o.map((x, j) => (j === i ? !x : x)));

  // The wording of a number or an input, by its id: each read names its file and its entry as plain text (R-WORDING-003).
  const label: Record<string, string> = {
    vms: wording('tool-tco-calculator', 'step-1-vms'), vcpu: wording('tool-tco-calculator', 'step-1-vcpu'),
    memory: wording('tool-tco-calculator', 'step-1-memory'), disk: wording('tool-tco-calculator', 'step-1-disk'),
    cores: wording('tool-tco-calculator', 'step-2-cores'), sockets: wording('tool-tco-calculator', 'step-2-sockets'),
    cluster: wording('tool-tco-calculator', 'step-2-cluster'), spare: wording('tool-tco-calculator', 'step-2-spare'),
    years: wording('tool-tco-calculator', 'step-3-years'), spread: wording('tool-tco-calculator', 'step-6-range-spread'),
    'count-gold': wording('tool-tco-calculator', 'number-count-gold'), 'count-silver': wording('tool-tco-calculator', 'number-count-silver'),
    'count-bronze': wording('tool-tco-calculator', 'number-count-bronze'),
    'fit-gold': wording('tool-tco-calculator', 'number-fit-gold'), 'fit-silver': wording('tool-tco-calculator', 'number-fit-silver'),
    'fit-bronze': wording('tool-tco-calculator', 'number-fit-bronze'),
    'licensed-cores': wording('tool-tco-calculator', 'number-licensed-cores'), 'host-cost': wording('tool-tco-calculator', 'number-host-cost'),
    'host-cost-year': wording('tool-tco-calculator', 'number-host-cost-year'),
    'cost-vm-gold': wording('tool-tco-calculator', 'number-cost-vm-gold'), 'cost-vm-silver': wording('tool-tco-calculator', 'number-cost-vm-silver'),
    'cost-vm-bronze': wording('tool-tco-calculator', 'number-cost-vm-bronze'), breakeven: wording('tool-tco-calculator', 'number-breakeven'),
    'load-hosts': wording('tool-tco-calculator', 'step-5-load-hosts'), clusters: wording('tool-tco-calculator', 'number-clusters'),
    'spare-hosts': wording('tool-tco-calculator', 'step-5-spare-hosts'), hosts: wording('tool-tco-calculator', 'step-5-hosts'),
    total: wording('tool-tco-calculator', 'step-5-total', { years }),
    'public-year-vm': wording('tool-tco-calculator', 'number-public-year-vm'), 'public-total': wording('tool-tco-calculator', 'number-public-total'),
    'saving-total': wording('tool-tco-calculator', 'step-6-saving-total', { years }), 'saving-year': wording('tool-tco-calculator', 'step-6-saving-year'),
    'saving-pct': wording('tool-tco-calculator', 'number-saving-pct'), 'private-share': wording('tool-tco-calculator', 'number-private-share'),
  };
  const className = [wording('tool-tco-calculator', 'step-4-class-gold'), wording('tool-tco-calculator', 'step-4-class-silver'), wording('tool-tco-calculator', 'step-4-class-bronze')];
  const limitName: Record<string, string> = {
    allocCpu: wording('tool-tco-calculator', 'limit-alloc-cpu'), allocMem: wording('tool-tco-calculator', 'limit-alloc-mem'),
    resCpu: wording('tool-tco-calculator', 'limit-res-cpu'), resMem: wording('tool-tco-calculator', 'limit-res-mem'),
    utilCpu: wording('tool-tco-calculator', 'limit-util-cpu'), utilMem: wording('tool-tco-calculator', 'limit-util-mem'), disk: wording('tool-tco-calculator', 'limit-disk'),
  };
  const problemText: Record<string, string> = {
    'problem-vms': wording('tool-tco-calculator', 'problem-vms'), 'problem-mix': wording('tool-tco-calculator', 'problem-mix'),
    'problem-vm-size': wording('tool-tco-calculator', 'problem-vm-size'), 'problem-host': wording('tool-tco-calculator', 'problem-host'),
    'problem-cluster': wording('tool-tco-calculator', 'problem-cluster'), 'problem-years': wording('tool-tco-calculator', 'problem-years'),
    'problem-fit': wording('tool-tco-calculator', 'problem-fit'), 'problem-price': wording('tool-tco-calculator', 'problem-price'),
  };
  void LIMIT_NAME;

  /** A formula in words with the visitor's values filled in. */
  const formula = (f: Formula): string => {
    const v = f.values;
    switch (f.entry) {
      case 'formula-count-gold': return wording('tool-tco-calculator', 'formula-count-gold', { count: v.count, vms: v.vms, share: v.share, total: v.total });
      case 'formula-count-bronze': return wording('tool-tco-calculator', 'formula-count-bronze', { count: v.count, vms: v.vms, share: v.share, total: v.total });
      case 'formula-count-silver': return wording('tool-tco-calculator', 'formula-count-silver', { count: v.count, vms: v.vms, gold: v.gold, bronze: v.bronze });
      case 'formula-fit-alloc-cpu': return wording('tool-tco-calculator', 'formula-fit-alloc-cpu', { fit: v.fit, overcommit: v.overcommit, threads: v.threads, vcpu: v.vcpu });
      case 'formula-fit-alloc-mem': return wording('tool-tco-calculator', 'formula-fit-alloc-mem', { fit: v.fit, usable: v.usable, overcommit: v.overcommit, memory: v.memory });
      case 'formula-fit-res-cpu': return wording('tool-tco-calculator', 'formula-fit-res-cpu', { fit: v.fit, ghz: v.ghz, vcpu: v.vcpu, reserved: v.reserved, speed: v.speed });
      case 'formula-fit-res-mem': return wording('tool-tco-calculator', 'formula-fit-res-mem', { fit: v.fit, usable: v.usable, memory: v.memory, reserved: v.reserved });
      case 'formula-fit-util-cpu': return wording('tool-tco-calculator', 'formula-fit-util-cpu', { fit: v.fit, threads: v.threads, perVm: v.perVm, vcpu: v.vcpu, peak: v.peak });
      case 'formula-fit-util-mem': return wording('tool-tco-calculator', 'formula-fit-util-mem', { fit: v.fit, usable: v.usable, perVm: v.perVm, memory: v.memory, peak: v.peak });
      case 'formula-fit-disk': return wording('tool-tco-calculator', 'formula-fit-disk', { fit: v.fit, disk: v.disk, vmDisk: v.vmDisk });
      case 'step-3-licensed-cores': return wording('tool-tco-calculator', 'step-3-licensed-cores', { cores: v.cores, sockets: v.sockets, minimum: v.minimum });
      case 'formula-host-cost': return wording('tool-tco-calculator', 'formula-host-cost', { total: v.total, years: v.years, licence: v.licence, hardware: v.hardware, network: v.network, support: v.support, staff: v.staff, facility: v.facility });
      case 'formula-host-cost-year': return wording('tool-tco-calculator', 'formula-host-cost-year', { year: v.year, total: v.total, years: v.years });
      case 'formula-cost-vm': return wording('tool-tco-calculator', 'formula-cost-vm', { cost: v.cost, host: v.host, fit: v.fit });
      case 'formula-cost-ratio': return wording('tool-tco-calculator', 'formula-cost-ratio', { ratio: v.ratio, cost: v.cost, gold: v.gold });
      case 'formula-breakeven': return wording('tool-tco-calculator', 'formula-breakeven', { price: v.price, fleet: v.fleet, weighted: v.weighted, silverRatio: v.silverRatio, bronzeRatio: v.bronzeRatio });
      case 'formula-load-hosts': return wording('tool-tco-calculator', 'formula-load-hosts', { hosts: v.hosts, gold: v.gold, fitGold: v.fitGold, silver: v.silver, fitSilver: v.fitSilver, bronze: v.bronze, fitBronze: v.fitBronze, exact: v.exact });
      case 'formula-clusters': return wording('tool-tco-calculator', 'formula-clusters', { clusters: v.clusters, load: v.load, size: v.size, spare: v.spare, exact: v.exact });
      case 'formula-spare-hosts': return wording('tool-tco-calculator', 'formula-spare-hosts', { spareHosts: v.spareHosts, clusters: v.clusters, spare: v.spare });
      case 'formula-hosts': return wording('tool-tco-calculator', 'formula-hosts', { hosts: v.hosts, load: v.load, spareHosts: v.spareHosts });
      case 'formula-total': return wording('tool-tco-calculator', 'formula-total', { total: v.total, hosts: v.hosts, hostCost: v.hostCost, years: v.years });
      case 'formula-public-year': return wording('tool-tco-calculator', 'formula-public-year', { net: v.net, price: v.price, extras: v.extras, discount: v.discount });
      case 'formula-public-total': return wording('tool-tco-calculator', 'formula-public-total', { total: v.total, vms: v.vms, net: v.net, years: v.years });
      case 'formula-saving-total': return wording('tool-tco-calculator', 'formula-saving-total', { saving: v.saving, public: v.public, private: v.private });
      case 'formula-saving-year': return wording('tool-tco-calculator', 'formula-saving-year', { year: v.year, saving: v.saving, years: v.years });
      case 'formula-saving-pct': return wording('tool-tco-calculator', 'formula-saving-pct', { pct: v.pct, saving: v.saving, public: v.public });
      case 'formula-class-saving': return wording('tool-tco-calculator', 'formula-class-saving', { saving: v.saving, net: v.net, cost: v.cost });
      case 'formula-private-share': return wording('tool-tco-calculator', 'formula-private-share', { share: v.share, total: v.total, public: v.public });
      case 'formula-range-low': return wording('tool-tco-calculator', 'formula-range-low', { value: v.value, spread: v.spread, years: v.years });
      case 'formula-range-high': return wording('tool-tco-calculator', 'formula-range-high', { value: v.value, spread: v.spread, years: v.years });
      default: throw new Error(`no wording read for the formula ${f.entry}`);
    }
  };

  /** Scroll to a number, open its step and mark it for a moment. */
  const jump = (id: string) => {
    const el = document.getElementById(anchor(id));
    const step = Number(el?.closest('[data-step]')?.getAttribute('data-step') ?? 0);
    if (step) setOpen((o) => o.map((x, j) => (j === step - 1 ? true : x)));
    setMark(id);
    setTimeout(() => { document.getElementById(anchor(id))?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 30);
    setTimeout(() => setMark((m) => (m === id ? null : m)), 2600);
  };
  const jumpStep = (n: number) => {
    setOpen((o) => o.map((x, j) => (j === n - 1 ? true : x)));
    setTimeout(() => { document.getElementById(`step-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30);
  };

  // ---- an RVTools export, read in this browser (R-TOOL-013) ----
  const readExport = async (files: File[]) => {
    if (!files.length) return;
    setStatus(wording('tool-tco-calculator', 'drop-reading'));
    try {
      const [{ readFiles }, { classFromName }] = await Promise.all([import('@/user-interface/health-check/readFiles'), import('@/site-logic/health-check/analyse')]);
      const report = await readFiles(files, () => {}, words);
      const read = (fb: (typeof CLASS_KEYS)[number]) => estateFromInventory(report.inventory, classFromName, fb);
      const next: Estates = { gold: read('gold'), silver: read('silver'), bronze: read('bronze') };
      setEstates(next);
      applyEstate(next[fallback]);
    } catch (e) {
      setStatus(e instanceof Error ? e.message : String(e));
    }
  };
  const applyEstate = (est: ReturnType<typeof estateFromInventory>) => {
    if (!est) return;
    const [g, s, b] = est.counts;
    setInp((cur) => ({
      ...cur, vms: est.vms, goldShare: g, silverShare: s, bronzeShare: b, vcpu: est.vcpu, memoryGB: est.memoryGB, diskTB: est.diskTB,
      ...(est.host ? { cores: est.host.cores, sockets: est.host.sockets, memoryHostGB: est.host.memoryGB } : {}),
    }));
    const read: Origin = 'read';
    setOrigin((o) => ({
      ...o, vms: read, goldShare: read, silverShare: read, bronzeShare: read, vcpu: read, memoryGB: read, diskTB: read,
      ...(est.host ? { cores: read, sockets: read, memoryHostGB: read } : {}),
    }));
    setStatus(est.host
      ? wording('tool-tco-calculator', 'drop-done', { vms: int(est.vms), cores: int(est.host.cores) })
      : wording('tool-tco-calculator', 'drop-no-host'));
  };

  // ---- pieces ----
  const Field = ({ k, id, text, source, unit, min = 0, step = 1 }: { k: keyof TcoInput; id: string; text: string; source?: string; unit?: string; min?: number; step?: number }) => {
    const o = originOf(k);
    return (
      <label id={anchor(id)} data-number={id} className={mark === id ? 'tco-hl' : undefined} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 120px 52px', gap: '4px 12px', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
        <span style={{ minWidth: 0 }}>
          <span style={{ display: 'block', fontSize: '14.5px', color: 'var(--ink3)', lineHeight: 1.35 }}>{text}</span>
          {source && (
            <span style={{ display: 'block', marginTop: '3px', fontSize: '12px', color: 'var(--dim)', lineHeight: 1.4 }}>
              {wording('tool-tco-calculator', 'source-label')}: {o === 'read' ? wording('tool-tco-calculator', 'read-mark') : source}
              {o === 'example' && k in EXAMPLES && <span> · {EXAMPLES[k as ExampleKey].source}</span>}
            </span>
          )}
        </span>
        <input
          type="number" inputMode="decimal" min={min} step={step} value={Number.isFinite(inp[k]) ? inp[k] : ''}
          onChange={(e) => set(k)(e.target.value === '' ? NaN : Number(e.target.value))}
          className="sig-num"
          style={{ width: '100%', boxSizing: 'border-box', padding: '9px 11px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '8px', background: 'var(--bg)', fontFamily: MONO, fontSize: '14.5px', textAlign: 'right', opacity: o === 'example' ? 0.72 : 1, fontStyle: o === 'example' ? 'italic' : 'normal' }}
        />
        <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
          {unit ?? ''}
          {o !== 'yours' && <span style={{ display: 'block', fontSize: '10.5px', color: o === 'read' ? 'var(--accent)' : 'var(--dim)' }}>{o === 'read' ? wording('tool-tco-calculator', 'read-mark') : wording('tool-tco-calculator', 'example-mark')}</span>}
        </span>
      </label>
    );
  };

  /** A number the page computes: its name, its value, the mark when it moved, and its formula with the values filled in. */
  const NumberLine = ({ id, big, compact }: { id: string; big?: boolean; compact?: boolean }) => {
    const n: Num | undefined = res.nums[id];
    if (!n) return null;
    const flash = moved.has(id);
    return (
      <div id={anchor(id)} data-number={id} className={`${mark === id ? 'tco-hl ' : ''}${flash ? 'tco-flash' : ''}`} style={{ padding: compact ? '4px 0' : '10px 0', borderBottom: compact ? undefined : '1px solid rgba(var(--line-rgb),.07)' }}>
        {!compact && (
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px' }}>
            <span style={{ flex: 1, minWidth: 0, fontSize: '14.5px', color: 'var(--ink3)' }}>{label[id]}</span>
            <span style={{ fontFamily: MONO, fontSize: big ? '20px' : '15px', fontWeight: big ? 600 : 500, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
              {show(n)}
              {flash && <span data-moved style={{ marginLeft: '8px', fontSize: '10.5px', fontWeight: 400, color: 'var(--accent)' }}>{wording('tool-tco-calculator', 'moved-mark')}</span>}
            </span>
          </div>
        )}
        {compact && (
          <span style={{ fontFamily: MONO, fontSize: '14px', fontVariantNumeric: 'tabular-nums' }}>
            {show(n)}
            {flash && <span data-moved style={{ marginLeft: '6px', fontSize: '10.5px', color: 'var(--accent)' }}>{wording('tool-tco-calculator', 'moved-mark')}</span>}
          </span>
        )}
        <div style={{ marginTop: '3px', fontSize: '12.5px', lineHeight: 1.5, color: 'var(--dim)' }}>
          <span className="sr-only" style={srOnly}>{wording('tool-tco-calculator', 'formula-label')}: </span>
          <span data-formula={id}>{formula(n.formula)}</span>
        </div>
      </div>
    );
  };

  /** "Takes from": each number a step uses from an earlier step, as a link that marks it in its own step. */
  const Takes = ({ ids }: { ids: string[] }) => (
    <p style={lineStyle} data-takes>
      <b style={lineLabel}>{wording('tool-tco-calculator', 'takes-from')}</b>{' '}
      {ids.length === 0 ? wording('tool-tco-calculator', 'takes-from-nothing') : ids.map((id, i) => (
        <span key={id}>
          {i > 0 && ' · '}
          <a href={`#${anchor(id)}`} onClick={(e) => { e.preventDefault(); jump(id); }} style={{ color: 'var(--accent)' }}>{label[id]}</a>
        </span>
      ))}
    </p>
  );
  const Gives = ({ items }: { items: { id: string; value: string }[] }) => (
    <p style={lineStyle} data-gives>
      <b style={lineLabel}>{wording('tool-tco-calculator', 'gives')}</b>{' '}
      {items.map((g, i) => <span key={g.id}>{i > 0 && ' · '}{label[g.id]}: <span style={{ fontFamily: MONO, color: 'var(--ink)' }}>{g.value}</span></span>)}
    </p>
  );
  const WhereFrom = ({ text }: { text: string }) => (
    <p style={{ ...lineStyle, marginTop: '12px', fontSize: '12.5px', color: 'var(--dim)' }}>
      <b style={lineLabel}>{wording('tool-tco-calculator', 'where-from-label')}</b> {text}
    </p>
  );

  const Step = ({ n, title, short, children }: { n: number; title: string; short: string; children: React.ReactNode }) => (
    <section id={`step-${n}`} data-step={n} aria-labelledby={`step-title-${n}`} style={{ border: `1px solid ${hair}`, borderRadius: '18px', background: 'var(--panel)', overflow: 'hidden', scrollMarginTop: '90px' }}>
      <h2 id={`step-title-${n}`} style={{ margin: 0 }}>
        <button
          type="button" aria-expanded={open[n - 1]} aria-controls={`step-body-${n}`} onClick={() => toggle(n - 1)}
          style={{ display: 'flex', width: '100%', alignItems: 'baseline', gap: '14px', padding: '18px 22px', border: 0, background: 'none', color: 'inherit', textAlign: 'left', fontSize: '18px', fontWeight: 600, letterSpacing: '-.01em' }}
        >
          <span style={{ fontFamily: MONO, fontSize: '11.5px', fontWeight: 400, color: 'var(--accent)', whiteSpace: 'nowrap' }}>{wording('tool-tco-calculator', 'step-number', { n })}</span>
          <span style={{ flex: 1, minWidth: 0 }}>{title}</span>
          <span style={{ fontFamily: MONO, fontSize: '11.5px', fontWeight: 400, color: 'var(--mute)', whiteSpace: 'nowrap' }}>
            <span className="sr-only" style={srOnly}>{short}: </span>
            {open[n - 1] ? wording('tool-tco-calculator', 'step-close') : wording('tool-tco-calculator', 'step-open')}
          </span>
        </button>
      </h2>
      <div id={`step-body-${n}`} hidden={!open[n - 1]} style={{ padding: '0 22px 22px' }}>{children}</div>
    </section>
  );

  // ---- the headline numbers of the map ----
  const lead = res.lead;
  const leadKey = CLASS_KEYS[lead];
  const headline = (n: number): string => {
    if (!ok) return '·';
    switch (n) {
      case 1: return int(inp.vms);
      case 2: return show(res.nums[`fit-${leadKey}`]);
      case 3: return show(res.nums['host-cost']);
      case 4: return show(res.nums[`cost-vm-${leadKey}`]);
      case 5: return show(res.nums.total);
      default: return show(res.nums['saving-total']);
    }
  };
  const short = [
    wording('tool-tco-calculator', 'step-1-short'), wording('tool-tco-calculator', 'step-2-short'), wording('tool-tco-calculator', 'step-3-short'),
    wording('tool-tco-calculator', 'step-4-short'), wording('tool-tco-calculator', 'step-5-short'), wording('tool-tco-calculator', 'step-6-short'),
  ];
  const title = [
    wording('tool-tco-calculator', 'step-1-title'), wording('tool-tco-calculator', 'step-2-title'), wording('tool-tco-calculator', 'step-3-title'),
    wording('tool-tco-calculator', 'step-4-title'), wording('tool-tco-calculator', 'step-5-title'), wording('tool-tco-calculator', 'step-6-title'),
  ];

  // ---- the exports of R-TOOL-009 ----
  const markdown = () => tcoMarkdown(
    wording('tool-tco-calculator', 'page-title'),
    STEPS.map((n) => ({ title: short[n - 1], headline: headline(n) })),
    wording('tool-tco-calculator', 'markdown-source', { commit: commit7 }),
  );
  const leftOut = [
    wording('tool-tco-calculator', 'leaves-out-guest'), wording('tool-tco-calculator', 'leaves-out-egress'), wording('tool-tco-calculator', 'leaves-out-dr'),
    wording('tool-tco-calculator', 'leaves-out-flexibility'), wording('tool-tco-calculator', 'leaves-out-residual'), wording('tool-tco-calculator', 'leaves-out-kubernetes'),
    wording('tool-tco-calculator', 'leaves-out-tiering'), wording('tool-tco-calculator', 'leaves-out-people'),
  ];
  const sources = [
    { href: '/read/part-1/your-private-cloud', text: wording('tool-tco-calculator', 'sources-book') },
    { href: '/knowledge/sp5-framework/concepts/class-of-service', text: wording('tool-tco-calculator', 'sources-class-of-service') },
    { href: '/knowledge/sp5-framework/capacity/class-of-service-planning', text: wording('tool-tco-calculator', 'sources-planning') },
    { href: '/knowledge/sp5-framework/capacity/host-spec-from-class-of-service', text: wording('tool-tco-calculator', 'sources-host-spec') },
    { href: '/knowledge/sp5-framework/concepts/cost-and-price', text: wording('tool-tco-calculator', 'sources-cost-price') },
    { href: '/tools/capacity-planner', text: wording('tool-tco-calculator', 'sources-planner') },
  ];
  const report = () => ({
    title: wording('tool-tco-calculator', 'page-title'),
    subtitle: wording('tool-tco-calculator', 'print-subtitle', { vms: int(inp.vms), years }),
    html: `<table><tbody>${STEPS.map((n) => `<tr><td>${esc(short[n - 1])}</td><td>${esc(headline(n))}</td></tr>`).join('')}</tbody></table>`
      + `<h2>${esc(wording('tool-tco-calculator', 'leaves-out-title'))}</h2><ul>${leftOut.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>`
      + `<h2>${esc(wording('tool-tco-calculator', 'sources-title'))}</h2><ul>${sources.map((s) => `<li>${esc(s.text)}: ${esc(s.href)}</li>`).join('')}</ul>`
      + `<p>${esc(wording('tool-tco-calculator', 'not-official'))}</p>`,
  });
  const seed = wording('tool-tco-calculator', 'ask-seed', {
    vms: int(inp.vms), years, cores: int(inp.cores), memory: int(inp.memoryHostGB), hosts: int(res.hosts), total: ok ? int(res.total) : '·', saving: ok ? int(res.saving) : '·',
  });

  const negative = ok && res.saving < 0;
  const commit7 = CATALOG_COMMIT.slice(0, 7);
  const peakText = (x: number) => `${Math.round(x * 100)}%`;
  const exampleMark = wording('tool-tco-calculator', 'example-mark');

  return (
    <ToolScreen
      no="08" name={wording('tool-tco-calculator', 'page-title')}
      title={wording('tool-tco-calculator', 'page-title')}
      lede={<>{wording('tool-tco-calculator', 'page-intro')} <span style={{ display: 'block', marginTop: '10px', fontSize: '15px' }}>{wording('tool-tco-calculator', 'example-note')}</span></>}
    >
      <div data-tco-flow>
        {/* The map: six boxes joined by arrows, each with its main number; a box scrolls to its step (R-TOOL-011). */}
        <nav aria-label={wording('tool-tco-calculator', 'map-label')} data-map>
          <Kicker>{wording('tool-tco-calculator', 'map-label')}</Kicker>
          <ol style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'stretch', gap: '8px', listStyle: 'none', margin: '10px 0 0', padding: 0 }}>
            {STEPS.map((n) => (
              <li key={n} style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: '1 1 150px', minWidth: 0 }}>
                <a
                  href={`#step-${n}`} data-map-box={n} aria-label={`${short[n - 1]}: ${headline(n)}`}
                  onClick={(e) => { e.preventDefault(); jumpStep(n); }}
                  className="h-soft12"
                  style={{ flex: 1, minWidth: 0, display: 'block', padding: '12px 14px', border: `1px solid ${lastStep === n ? 'var(--accent)' : hair}`, borderRadius: '12px', background: 'var(--panel)' }}
                >
                  <span style={{ display: 'block', fontFamily: MONO, fontSize: '10.5px', color: 'var(--mute)' }}>{n} · {short[n - 1]}</span>
                  <span style={{ display: 'block', marginTop: '4px', fontSize: '19px', fontWeight: 500, fontVariantNumeric: 'tabular-nums', overflowWrap: 'anywhere' }}>{headline(n)}</span>
                  {lastStep === n && <span data-last-changed style={{ display: 'block', marginTop: '4px', fontFamily: MONO, fontSize: '10.5px', color: 'var(--accent)' }}>↑ {wording('tool-tco-calculator', 'moved-mark')}</span>}
                </a>
                {n < 6 && <span aria-hidden data-map-arrow style={{ color: 'var(--mute)', fontFamily: MONO }}>→</span>}
              </li>
            ))}
          </ol>
          <p style={{ margin: '8px 0 0', fontSize: '12.5px', color: 'var(--dim)' }} aria-live="polite">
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
            {/* Step 1 */}
            <Step n={1} title={title[0]} short={short[0]}>
              <Takes ids={[]} />
              <div style={{ marginTop: '10px' }}>
                <label
                  data-drop onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); void readExport(Array.from(e.dataTransfer.files)); }}
                  style={{ display: 'block', padding: '14px 16px', border: '1px dashed rgba(var(--line-rgb),.3)', borderRadius: '12px' }}
                >
                  <b style={{ display: 'block', fontSize: '15px' }}>{wording('tool-tco-calculator', 'drop-title')}</b>
                  <span style={{ display: 'block', marginTop: '4px', fontSize: '13.5px', color: 'var(--mute)' }}>{wording('tool-tco-calculator', 'drop-text')}</span>
                  <input
                    type="file" accept=".xlsx,.xls,.csv" multiple data-drop-input aria-label={wording('tool-tco-calculator', 'drop-button')}
                    onChange={(e) => { void readExport(Array.from(e.target.files ?? [])); e.target.value = ''; }}
                    style={{ display: 'block', marginTop: '10px', fontSize: '13.5px' }}
                  />
                </label>
                <label style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px', marginTop: '10px', fontSize: '13.5px', color: 'var(--ink3)' }}>
                  {wording('tool-tco-calculator', 'drop-class-picker')}
                  <select
                    value={fallback} data-drop-class
                    onChange={(e) => { const v = e.target.value as (typeof CLASS_KEYS)[number]; setFallback(v); if (estates) applyEstate(estates[v]); }}
                    style={{ padding: '6px 10px', border: '1px solid rgba(var(--line-rgb),.2)', borderRadius: '8px', background: 'var(--bg)', color: 'inherit' }}
                  >
                    {CLASS_KEYS.map((k, i) => <option key={k} value={k}>{className[i]}</option>)}
                  </select>
                </label>
                {status && <p role="status" data-drop-status style={{ margin: '10px 0 0', fontSize: '13.5px', color: 'var(--ink3)' }}>{status}</p>}
              </div>
              <div style={{ marginTop: '8px' }}>
                <Field k="vms" id="vms" text={label.vms} source={wording('tool-tco-calculator', 'step-1-vms-source')} min={1} />
                <Field k="goldShare" id="share-gold" text={`${wording('tool-tco-calculator', 'step-1-mix')}: ${className[0]}`} source={wording('tool-tco-calculator', 'step-1-mix-source')} unit={UNIT.pct} />
                <Field k="silverShare" id="share-silver" text={`${wording('tool-tco-calculator', 'step-1-mix')}: ${className[1]}`} unit={UNIT.pct} />
                <Field k="bronzeShare" id="share-bronze" text={`${wording('tool-tco-calculator', 'step-1-mix')}: ${className[2]}`} unit={UNIT.pct} />
                <Field k="vcpu" id="vcpu" text={label.vcpu} source={wording('tool-tco-calculator', 'step-1-vm-source')} min={1} />
                <Field k="memoryGB" id="memory" text={label.memory} unit={UNIT.gb} min={1} />
                <Field k="diskTB" id="disk" text={label.disk} unit={UNIT.tb} step={0.1} />
              </div>
              <div style={{ marginTop: '10px' }}>
                {['count-gold', 'count-silver', 'count-bronze'].map((id) => <NumberLine key={id} id={id} />)}
              </div>
              <Gives items={[...['count-gold', 'count-silver', 'count-bronze'].map((id) => ({ id, value: show(res.nums[id]) })), { id: 'vcpu', value: int(inp.vcpu) }, { id: 'memory', value: `${int(inp.memoryGB)} ${UNIT.gb}` }]} />
              <WhereFrom text={wording('tool-tco-calculator', 'step-1-rows')} />
            </Step>

            {/* Step 2 */}
            <Step n={2} title={title[1]} short={short[1]}>
              <Takes ids={inp.diskHostTB > 0 ? ['vcpu', 'memory', 'disk'] : ['vcpu', 'memory']} />
              <div style={{ marginTop: '8px' }}>
                <Field k="cores" id="cores" text={label.cores} source={wording('tool-tco-calculator', 'step-2-source')} unit={UNIT.cores} min={1} />
                <Field k="sockets" id="sockets" text={label.sockets} min={1} />
                <Field k="speedGHz" id="speed" text={wording('tool-tco-calculator', 'step-2-speed')} unit={UNIT.ghz} step={0.1} />
                <Field k="memoryHostGB" id="host-memory" text={wording('tool-tco-calculator', 'step-2-memory')} unit={UNIT.gb} min={1} />
                <Field k="hostsPerCluster" id="cluster" text={label.cluster} unit={UNIT.hosts} min={1} />
                <Field k="spareHosts" id="spare" text={label.spare} unit={UNIT.hosts} />
                <Field k="diskHostTB" id="host-disk" text={wording('tool-tco-calculator', 'step-2-disk')} unit={UNIT.tb} step={0.5} />
                <Note style={{ marginTop: '6px', fontSize: '12.5px' }}>{wording('tool-tco-calculator', 'step-2-disk-hint')}</Note>
              </div>
              <div style={{ marginTop: '12px', overflowX: 'auto' }}>
                <table style={tableStyle} data-fit-table>
                  <thead><tr>
                    <th scope="col" style={th}>{wording('tool-tco-calculator', 'step-2-column-class')}</th>
                    <th scope="col" style={{ ...th, textAlign: 'right' }}>{wording('tool-tco-calculator', 'step-2-column-fit')}</th>
                    <th scope="col" style={th}>{wording('tool-tco-calculator', 'step-2-column-limit')}</th>
                  </tr></thead>
                  <tbody>
                    {res.classes.map((c, k) => (
                      <tr key={c.name}>
                        <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 500 }}>{className[k]}</th>
                        <td style={{ ...td, textAlign: 'right', fontFamily: MONO }}>{ok ? int(c.fit) : '·'}</td>
                        <td style={td}>{limitName[c.limit]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={{ ...lineStyle, marginTop: '8px' }} data-binding>{wording('tool-tco-calculator', 'step-2-binding', { limit: limitName[res.classes[lead].limit] })}</p>
              <div style={{ marginTop: '6px' }}>
                {['fit-gold', 'fit-silver', 'fit-bronze'].map((id) => <NumberLine key={id} id={id} />)}
              </div>
              <Link href="/tools/capacity-planner" className="h-text-accent" style={{ display: 'inline-block', marginTop: '10px', fontSize: '14.5px', color: 'var(--accent)' }}>{wording('tool-tco-calculator', 'step-2-open-planner')}</Link>
              <Gives items={['fit-gold', 'fit-silver', 'fit-bronze'].map((id) => ({ id, value: show(res.nums[id]) }))} />
              <WhereFrom text={wording('tool-tco-calculator', 'step-2-rows', { threads: int(PLANNER_BASE.hypCpu), memory: int(PLANNER_BASE.hypMem), commit: commit7 })} />
            </Step>

            {/* Step 3 */}
            <Step n={3} title={title[2]} short={short[2]}>
              <Takes ids={['cores', 'sockets']} />
              <div style={{ marginTop: '8px' }}>
                <Field k="years" id="years" text={label.years} source={wording('tool-tco-calculator', 'step-3-years-source')} unit={UNIT.years} min={1} />
                <Field k="licencePerCore" id="licence" text={wording('tool-tco-calculator', 'step-3-licence')} source={wording('tool-tco-calculator', 'step-3-licence-source')} />
                <Field k="hardware" id="hardware" text={wording('tool-tco-calculator', 'step-3-hardware')} source={wording('tool-tco-calculator', 'step-3-hardware-source')} />
                <Field k="network" id="network" text={wording('tool-tco-calculator', 'step-3-network')} source={wording('tool-tco-calculator', 'step-3-network-source')} />
                <Field k="supportInstall" id="support" text={wording('tool-tco-calculator', 'step-3-support')} source={wording('tool-tco-calculator', 'step-3-support-source')} />
                <Field k="staffYear" id="staff" text={wording('tool-tco-calculator', 'step-3-staff')} source={wording('tool-tco-calculator', 'step-3-staff-source')} />
                <Field k="facilityYear" id="facility" text={wording('tool-tco-calculator', 'step-3-facility')} source={wording('tool-tco-calculator', 'step-3-facility-source')} />
              </div>
              <div style={{ marginTop: '10px' }}>
                {['licensed-cores', 'host-cost', 'host-cost-year'].map((id) => <NumberLine key={id} id={id} big={id === 'host-cost'} />)}
              </div>
              <Gives items={['licensed-cores', 'host-cost', 'host-cost-year'].map((id) => ({ id, value: show(res.nums[id]) }))} />
              <WhereFrom text={wording('tool-tco-calculator', 'step-3-rows', { minimum: int(res.rows.minCoresPerCpu) })} />
            </Step>

            {/* Step 4 */}
            <Step n={4} title={title[3]} short={short[3]}>
              <Takes ids={['host-cost-year', 'fit-gold', 'fit-silver', 'fit-bronze']} />
              <div style={{ marginTop: '10px', overflowX: 'auto' }}>
                <table style={tableStyle} data-cost-table>
                  <thead><tr>
                    <th scope="col" style={th}>{wording('tool-tco-calculator', 'step-2-column-class')}</th>
                    <th scope="col" style={{ ...th, textAlign: 'right' }}>{wording('tool-tco-calculator', 'step-4-column-cost')}</th>
                    <th scope="col" style={{ ...th, textAlign: 'right' }}>{wording('tool-tco-calculator', 'step-4-column-cost-ratio')}</th>
                    <th scope="col" style={{ ...th, textAlign: 'right' }}>{wording('tool-tco-calculator', 'step-4-column-guideline')}</th>
                  </tr></thead>
                  <tbody>
                    {res.classes.map((c, k) => (
                      <tr key={c.name}>
                        <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 500 }}>{className[k]}</th>
                        <td style={{ ...td, textAlign: 'right' }}><NumberLine id={`cost-vm-${CLASS_KEYS[k]}`} compact /></td>
                        <td style={{ ...td, textAlign: 'right' }}><NumberLine id={`cost-ratio-${CLASS_KEYS[k]}`} compact /></td>
                        <td style={{ ...td, textAlign: 'right', fontFamily: MONO }}>{Number.isFinite(c.guideline) ? c.guideline.toLocaleString('en-GB', { maximumFractionDigits: 2 }) : '·'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p style={lineStyle}>{wording('tool-tco-calculator', 'step-4-guideline-source')}</p>
              {res.orderNotes.map((o) => (
                <p key={o.lower} data-order-note style={{ ...lineStyle, color: 'var(--ink)' }}>
                  {o.peak !== null
                    ? wording('tool-tco-calculator', 'step-4-order-note', { lower: className[o.lower], upper: className[o.upper], peak: peakText(o.peak) })
                    : wording('tool-tco-calculator', 'step-4-order-note-other', { lower: className[o.lower], upper: className[o.upper], limit: limitName[o.limit] })}{' '}
                  <Link href="/tools/capacity-planner" style={{ color: 'var(--accent)' }}>{wording('tool-tco-calculator', 'step-2-open-planner')}</Link>
                </p>
              ))}
              <div style={{ marginTop: '10px' }}><NumberLine id="breakeven" /></div>
              <p style={lineStyle} data-breakeven>{wording('tool-tco-calculator', 'step-4-breakeven', { price: int(res.nums.breakeven.value) })}</p>
              <Gives items={[...['cost-vm-gold', 'cost-vm-silver', 'cost-vm-bronze'].map((id) => ({ id, value: show(res.nums[id]) })), { id: 'breakeven', value: show(res.nums.breakeven) }]} />
              <WhereFrom text={wording('tool-tco-calculator', 'step-4-rows', { gold: res.rows.classPrice[0], silver: res.rows.classPrice[1], bronze: res.rows.classPrice[2] })} />
            </Step>

            {/* Step 5 */}
            <Step n={5} title={title[4]} short={short[4]}>
              <Takes ids={['count-gold', 'count-silver', 'count-bronze', 'fit-gold', 'fit-silver', 'fit-bronze', 'cluster', 'spare', 'host-cost']} />
              <div style={{ marginTop: '10px' }}>
                {['load-hosts', 'clusters', 'spare-hosts', 'hosts', 'total'].map((id) => <NumberLine key={id} id={id} big={id === 'hosts' || id === 'total'} />)}
              </div>
              <Gives items={['load-hosts', 'clusters', 'spare-hosts', 'hosts', 'total'].map((id) => ({ id, value: show(res.nums[id]) }))} />
              <WhereFrom text={wording('tool-tco-calculator', 'step-5-rows')} />
            </Step>

            {/* Step 6 */}
            <Step n={6} title={title[5]} short={short[5]}>
              <Takes ids={['total', 'vms', 'years']} />
              <div style={{ marginTop: '8px' }}>
                <Field k="publicPrice" id="public-price" text={wording('tool-tco-calculator', 'step-6-public-price')} source={wording('tool-tco-calculator', 'step-6-public-source')} />
                <Field k="extrasPct" id="extras" text={wording('tool-tco-calculator', 'step-6-extras')} source={wording('tool-tco-calculator', 'step-6-extras-source')} unit={UNIT.pct} />
                <Field k="discountPct" id="discount" text={wording('tool-tco-calculator', 'step-6-discount')} source={wording('tool-tco-calculator', 'step-6-discount-source')} unit={UNIT.pct} step={0.5} />
                <label style={{ display: 'block', padding: '10px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)' }}>
                  <span style={{ display: 'block', fontSize: '14.5px', color: 'var(--ink3)' }}>{wording('tool-tco-calculator', 'step-6-provider')}</span>
                  <input
                    type="text" value={provider} onChange={(e) => setProvider(e.target.value)} data-provider
                    style={{ width: '100%', boxSizing: 'border-box', marginTop: '6px', padding: '9px 11px', border: '1px solid rgba(var(--line-rgb),.16)', borderRadius: '8px', background: 'var(--bg)', fontSize: '14.5px', color: 'inherit' }}
                  />
                </label>
              </div>
              <div style={{ marginTop: '10px' }}>
                {['public-year-vm', 'public-total', 'saving-total', 'saving-year', 'saving-pct'].map((id) => <NumberLine key={id} id={id} big={id === 'saving-total'} />)}
              </div>

              <div style={{ marginTop: '14px' }} role="status" data-verdict={negative ? 'negative' : 'positive'}>
                <Instrument>
                  {negative
                    ? <b style={{ fontSize: '17px' }}>{wording('tool-tco-calculator', 'step-6-negative')}</b>
                    : <span style={{ fontSize: '16px' }}>{ok ? wording('tool-tco-calculator', 'step-6-positive', { saving: int(res.saving), years, pct: pct1(res.savingPct) }) : '·'}</span>}
                  <p style={{ margin: '8px 0 0', fontSize: '13px', color: 'var(--mute)' }}>{wording('tool-tco-calculator', 'step-6-saving-note')}</p>
                  {/* The bar: private cost against the public cost, with half of the public cost marked (R-TOOL-014). */}
                  <div style={{ marginTop: '16px' }} data-bar>
                    <Bar name={wording('tool-tco-calculator', 'step-6-bar-private')} share={ok ? res.privateShare : 0} target={wording('tool-tco-calculator', 'step-6-target-mark')} />
                    <Bar name={wording('tool-tco-calculator', 'step-6-bar-public')} share={ok ? 1 : 0} />
                    <p style={{ margin: '8px 0 0', fontSize: '13px', color: 'var(--mute)' }}>{wording('tool-tco-calculator', 'step-6-target')}</p>
                  </div>
                </Instrument>
              </div>

              <div style={{ marginTop: '16px' }} data-range>
                <h3 style={h3}>{wording('tool-tco-calculator', 'step-6-range-title')}</h3>
                <Field k="spreadPct" id="spread" text={label.spread} source={wording('tool-tco-calculator', 'step-6-spread-source')} unit={UNIT.pct} />
                <div style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: '12px' }}>
                  <div><Kicker>{wording('tool-tco-calculator', 'step-6-range-low')}</Kicker><NumberLine id="range-low" big /></div>
                  <div><Kicker>{wording('tool-tco-calculator', 'step-6-range-high')}</Kicker><NumberLine id="range-high" big /></div>
                </div>
                <Note style={{ marginTop: '8px' }}>{wording('tool-tco-calculator', 'step-6-range-note', { spread: dec(inp.spreadPct) })}</Note>
              </div>

              <div style={{ marginTop: '16px', overflowX: 'auto' }}>
                <h3 style={h3}>{wording('tool-tco-calculator', 'step-6-classes-title')}</h3>
                <table style={tableStyle} data-class-table>
                  <thead><tr>
                    <th scope="col" style={th}>{wording('tool-tco-calculator', 'step-6-classes-column-class')}</th>
                    <th scope="col" style={{ ...th, textAlign: 'right' }}>{wording('tool-tco-calculator', 'step-6-classes-column-saving')}</th>
                  </tr></thead>
                  <tbody>
                    {res.classes.map((c, k) => (
                      <tr key={c.name}>
                        <th scope="row" style={{ ...td, textAlign: 'left', fontWeight: 500 }}>{className[k]}</th>
                        <td style={{ ...td, textAlign: 'right' }}><NumberLine id={`class-saving-${CLASS_KEYS[k]}`} compact /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ marginTop: '16px' }} data-leaves-out>
                <h3 style={h3}>{wording('tool-tco-calculator', 'leaves-out-title')}</h3>
                <ul style={{ margin: '6px 0 0', paddingLeft: '20px', fontSize: '14.5px', lineHeight: 1.6, color: 'var(--ink3)' }}>
                  {leftOut.map((l) => <li key={l}>{l}</li>)}
                </ul>
              </div>

              <Gives items={['saving-total', 'saving-year', 'saving-pct'].map((id) => ({ id, value: show(res.nums[id]) }))} />
              <WhereFrom text={wording('tool-tco-calculator', 'step-6-rows')} />
            </Step>

            <Panel title={wording('tool-tco-calculator', 'sources-title')}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }} data-sources>
                {sources.map((s) => (
                  <Link key={s.href} href={s.href} className="h-accent" style={{ padding: '7px 12px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontSize: '13px', color: 'var(--ink3)' }}>{s.text}</Link>
                ))}
              </div>
              <Note style={{ marginTop: '12px', fontSize: '13px' }} >{wording('tool-tco-calculator', 'example-differs', { threads: int(PLANNER_BASE.hypCpu), hostCost: int(workedExample.hostCost), hosts: int(workedExample.hosts), total: int(workedExample.total), fit: int(workedExample.classes[1].fit) })}</Note>
              <div style={{ marginTop: '16px' }}>
                <Actions>
                  <AskButton primary seed={seed} label={wording('tool-tco-calculator', 'action-ask')} />
                  <CopyButton text={markdown()} label={wording('tool-tco-calculator', 'action-copy')} />
                  <PdfButton get={report} label={wording('tool-tco-calculator', 'action-print')} />
                  <button type="button" data-reset onClick={() => { setInp(exampleInput()); setOrigin({}); setStatus(null); setEstates(null); }} className="h-soft12" style={{ display: 'inline-flex', padding: '12px 18px', border: 0, borderRadius: '9px', background: 'rgba(var(--line-rgb),.07)', fontSize: '14.5px', fontWeight: 500, color: 'inherit' }}>
                    {wording('tool-tco-calculator', 'reset-label')}
                  </button>
                </Actions>
              </div>
              <p style={{ margin: '14px 0 0', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{wording('tool-tco-calculator', 'not-official')}</p>
            </Panel>
          </Stack>
        </div>
      </div>
      <span hidden data-example-word>{exampleMark}</span>
      <span hidden data-catalog-rows>{Object.keys(CATALOG_ROWS).length}</span>
    </ToolScreen>
  );
}

// ---- small shared pieces ----
const workedExample = computeTco(exampleInput());
const int = (x: number) => (Number.isFinite(x) ? Math.round(x).toLocaleString('en-GB') : '·');
const dec = (x: number) => (Number.isFinite(x) ? x.toLocaleString('en-GB', { maximumFractionDigits: 2 }) : '·');
const pct1 = (x: number) => (Number.isFinite(x) ? (x * 100).toLocaleString('en-GB', { maximumFractionDigits: 1 }) : '·');
const srOnly: React.CSSProperties = { position: 'absolute', width: 1, height: 1, margin: -1, padding: 0, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 };
const lineStyle: React.CSSProperties = { margin: '10px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' };
const lineLabel: React.CSSProperties = { fontFamily: MONO, fontSize: '11px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: 500 };
const tableStyle: React.CSSProperties = { width: '100%', borderCollapse: 'collapse', fontSize: '14px' };
const th: React.CSSProperties = { textAlign: 'left', padding: '8px 10px 8px 0', borderBottom: '1px solid rgba(var(--line-rgb),.14)', fontFamily: MONO, fontSize: '11px', fontWeight: 500, color: 'var(--mute)' };
const td: React.CSSProperties = { padding: '8px 10px 8px 0', borderBottom: '1px solid rgba(var(--line-rgb),.07)', verticalAlign: 'top' };
const h3: React.CSSProperties = { margin: 0, fontSize: '16px', fontWeight: 600 };

/** A bar of a cost against the public cost, with an optional mark at half. */
function Bar({ name, share, target }: { name: string; share: number; target?: string }) {
  const w = `${Math.min(100, Math.max(0, share * 100))}%`;
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '120px minmax(0,1fr)', alignItems: 'center', gap: '12px', marginTop: '8px' }}>
      <span style={{ fontSize: '13.5px', color: 'var(--ink3)' }}>{name}</span>
      <div style={{ position: 'relative', height: '14px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.08)' }}>
        <span style={{ position: 'absolute', inset: '0 auto 0 0', width: w, borderRadius: '999px', background: 'var(--accent)', transition: 'width .3s' }} />
        {target && <span data-target-mark title={target} role="img" aria-label={target} style={{ position: 'absolute', top: '-4px', bottom: '-4px', left: '50%', width: '2px', background: 'var(--ink)' }} />}
      </div>
    </div>
  );
}

export type { TcoResult };
