'use client';

import { useMemo, useState } from 'react';
import { fmt } from '@/site-logic/calculators/format';
import { GROUPS } from '@/site-logic/common/downloads';
import { COST_DEFAULTS, computeCost, costSeed, type CostInput, type CostResult } from '@/site-logic/calculators/costCalculator';
import { blobMeta } from '../frame/model';
import { MONO } from '../frame/ui';
import { Actions, AskIoButton, Cites, Columns, Instrument, Kicker, Note, NumberRow, OutRow, Panel, SliderRow, Stack, TONE, ToolScreen, Verdict } from './kit';

// Tool 09 in the Signal design. Same maths as /tools/cost-calculator (site-logic/calculators/costCalculator, the
// port of the guide's Cost and Price workbook), laid out as the dial is: the saving at scale is the
// instrument, the spreadsheet's groups drive it.
const READS = [
  { label: 'Cost & Price Management', href: '/read/part-1/value-management#value-management' },
  { label: 'Cost versus price', href: '/read/part-1/value-management#cost-versus-price' },
  { label: 'Unit cost', href: '/read/part-1/value-management#unit-cost' },
  { label: 'Class of service', href: '/read/part-1/value-management#class-of-service' },
  { label: 'Private cloud versus public cloud', href: '/read/part-1/value-management#private-cloud--public-cloud' },
];

// The workbook itself, from the one downloads manifest (renaming it on /download renames it here).
const SHEET = GROUPS.find((g) => g.id === 'tools')?.files.find((f) => f.href.endsWith('/cost-calculator'));
const SHEET_META = blobMeta('cost-calculator');
const fmtSize = (b: number) => (b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.round(b / 1024) + ' KB');
const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

// The sheet's fractions (shares, buffers, discounts) are entered here as percentages. Each converts
// back exactly (34 / 100 === 0.34, 30.5 / 100 === 0.305), so the defaults feed the maths unchanged.
const PCT_KEYS = ['cpuShare', 'ramShare', 'haBuffer', 'planBuffer', 'otherCosts', 'elaDiscount', 'targetSavings', 'cpuRation', 'ramRation'] as const;
type PctKey = (typeof PCT_KEYS)[number];
const START: CostInput = { ...COST_DEFAULTS };
for (const k of PCT_KEYS) START[k] = Math.round(COST_DEFAULTS[k] * 1e6) / 1e4;

const hair = 'rgba(var(--line-rgb),.07)';
const share = (x: number, of: number) => (of > 0 && Number.isFinite(x) ? `${Math.min(100, Math.max(0, (x / of) * 100))}%` : '0%');
const hatch = (c: string) => `repeating-linear-gradient(135deg, color-mix(in oklch, ${c} 55%, transparent) 0 4px, transparent 4px 8px)`;
const track: React.CSSProperties = { position: 'relative', height: '12px', borderRadius: '999px', background: 'rgba(var(--line-rgb),.07)', overflow: 'hidden' };

/** A step number before a panel title: the spreadsheet reads as one chain, price to saving. */
function Step({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: '10px' }}>
      <span style={{ fontFamily: MONO, fontSize: '12px', fontWeight: 400, color: 'var(--accent)' }}>{n}</span>{children}
    </span>
  );
}

function SubHead({ children }: { children: React.ReactNode }) {
  return <div style={{ margin: '20px 0 2px', fontFamily: MONO, fontSize: '11px', letterSpacing: '.1em', textTransform: 'uppercase', color: 'var(--dim)' }}>{children}</div>;
}

function Legend({ items }: { items: { label: React.ReactNode; swatch: string }[] }) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', marginTop: '10px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
      {items.map((it, i) => (
        <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '7px' }}>
          <span style={{ width: '10px', height: '10px', flex: 'none', borderRadius: '2px', background: it.swatch }} />{it.label}
        </span>
      ))}
    </div>
  );
}

/** The hero comparison: public cloud is the ceiling, private cloud sits under it, the gap is the saving. */
function Ceiling({ m, years }: { m: CostResult; years: number }) {
  const max = Math.max(m.pubTotal, m.privTotal, 1);
  const gain = m.privTotal <= m.pubTotal;
  const row = (label: React.ReactNode, value: number, bar: React.ReactNode) => (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
        <span style={{ fontSize: '14.5px', color: 'var(--ink3)' }}>{label}</span>
        <span style={{ fontFamily: MONO, fontSize: '14px', fontWeight: 500, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{fmt.money(value)}</span>
      </div>
      <div style={{ ...track, marginTop: '8px' }}>{bar}</div>
    </div>
  );
  return (
    <div style={{ display: 'grid', gap: '16px' }}>
      {row(<>Public cloud <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--dim)' }}>the ceiling</span></>, m.pubTotal,
        <span style={{ position: 'absolute', inset: '0 auto 0 0', width: share(m.pubTotal, max), borderRadius: '999px', background: 'rgba(var(--line-rgb),.32)' }} />)}
      {row('Private cloud', m.privTotal, <>
        <span style={{ position: 'absolute', inset: '0 auto 0 0', width: share(Math.min(m.privTotal, m.pubTotal), max), borderRadius: '999px', background: 'var(--accent-fill)' }} />
        {gain
          ? <span title="The saving" style={{ position: 'absolute', top: 0, bottom: 0, left: share(m.privTotal, max), width: share(m.pubTotal - m.privTotal, max), background: hatch('var(--green)') }} />
          : <span title="Above the public-cloud price" style={{ position: 'absolute', top: 0, bottom: 0, left: share(m.pubTotal, max), width: share(m.privTotal - m.pubTotal, max), background: hatch('var(--red)'), borderLeft: '2px solid var(--red)' }} />}
      </>)}
      <div style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
        total spend over {fmt.int(years)} year{years === 1 ? '' : 's'} · hatched: {gain ? 'the saving' : 'above public cloud'}
      </div>
    </div>
  );
}

/** Three hero figures in hairline-separated cells (the kit's StatGrid hairlines, at a size that keeps
 *  a money figure on one line inside the instrument card). */
function Figures({ items }: { items: { label: string; value: React.ReactNode; unit?: string; sub?: React.ReactNode }[] }) {
  const line = 'rgba(var(--line-rgb),.12)';
  return (
    <div style={{ borderRadius: '14px', overflow: 'hidden', border: `1px solid ${line}`, background: 'var(--panel)' }}>
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,140px),1fr))', margin: '0 -1px -1px 0' }}>
      {items.map((s) => (
        <div key={s.label} style={{ minWidth: 0, padding: '13px 15px', boxShadow: `inset -1px 0 0 ${line}, inset 0 -1px 0 ${line}` }}>
          <div style={{ fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--mute)' }}>{s.label}</div>
          <div style={{ marginTop: '4px', fontSize: '24px', fontWeight: 500, letterSpacing: '-.02em', lineHeight: 1.15, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>
            {s.value}{s.unit && <span style={{ fontFamily: MONO, fontSize: '11.5px', fontWeight: 400, color: 'var(--mute)' }}> {s.unit}</span>}
          </div>
          {s.sub && <div style={{ marginTop: '4px', fontSize: '12px', lineHeight: 1.4, color: 'var(--dim)' }}>{s.sub}</div>}
        </div>
      ))}
    </div>
    </div>
  );
}

/** Physical against sellable: the filled part can be sold, the hatched part is held back. */
function Capacity({ label, sold, of, unit, right }: { label: string; sold: number; of: number; unit: string; right: React.ReactNode }) {
  return (
    <div style={{ padding: '12px 0', borderBottom: `1px solid ${hair}` }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '4px 12px' }}>
        <span style={{ fontSize: '14.5px', color: 'var(--ink3)' }}>{label} <span style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{fmt.num(sold, unit === 'threads' ? 2 : 1)} of {fmt.int(of)} {unit} sellable</span></span>
        <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{right}</span>
      </div>
      <div style={{ ...track, marginTop: '9px', background: hatch('rgba(var(--line-rgb),.5)') }}>
        <span style={{ position: 'absolute', inset: '0 auto 0 0', width: share(sold, of), borderRadius: '999px', background: 'var(--accent-fill)' }} />
      </div>
    </div>
  );
}

export default function CostCalculator() {
  const [v, setV] = useState<CostInput>(START);
  const set = (k: keyof CostInput) => (n: number) => setV((s) => ({ ...s, [k]: n }));
  const input = useMemo(() => {
    const i = { ...v };
    for (const k of PCT_KEYS) i[k as PctKey] = v[k] / 100;
    return i;
  }, [v]);
  const m = useMemo(() => computeCost(input), [input]);

  const years = v.tcoYears;
  const wins = m.savingsYear > 0;
  const tone = wins ? 'green' : 'red';
  const silver = m.classPrice.find((c) => c.name === 'Silver');
  const big = fmt.money(m.savingsYear);
  const bigSize = big.length > 10 ? 'clamp(36px,4.6vw,64px)' : big.length > 8 ? 'clamp(42px,5.4vw,78px)' : 'clamp(48px,6.4vw,92px)';
  const kept = Math.max(0, m.budgetPerBox - m.investPerEsxi);
  const ceiling = Math.max(m.avg, ...m.classPrice.map((c) => c.price), 1);
  const pctRow = (k: PctKey, label: string, step = 1, hint?: React.ReactNode) => (
    <NumberRow label={label} hint={hint} value={v[k]} onChange={set(k)} min={0} max={k === 'otherCosts' ? undefined : 100} step={step} unit="%" />
  );

  return (
    <ToolScreen
      no="09" name="Cost & Price Calculator"
      title="Undercut the public cloud."
      lede="Start from the public-cloud price and see the private-cloud cost and savings at scale."
      aside={
        <Instrument>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'baseline', gap: '6px 12px' }}>
            <Kicker>Savings per year · at scale</Kicker>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontFamily: MONO, fontSize: '12.5px', color: TONE[tone] }}>
              <span style={{ width: '9px', height: '9px', borderRadius: '2px', background: TONE[tone] }} />{fmt.int(v.numVMs)} VMs
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '18px' }}>
            <span style={{ fontSize: bigSize, fontWeight: 500, letterSpacing: '-.05em', lineHeight: 0.95, color: TONE[tone], fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{big}</span>
            <span style={{ fontFamily: MONO, fontSize: '15px', color: 'var(--mute)' }}>/yr</span>
          </div>
          <div style={{ marginTop: '12px', fontSize: '15px', lineHeight: 1.5, color: 'var(--ink3)' }}>
            {m.savingsPct > 0
              ? <><b style={{ color: TONE[tone], fontWeight: 600 }}>{fmt.pct(m.savingsPct, 1)}</b> cheaper than public cloud on total spend, with {fmt.int(v.numVMs)} VMs on {fmt.int(m.esxiNeeded)} hosts.</>
              : m.savingsPct < 0
                ? <>Public cloud is cheaper at these inputs: private costs <b style={{ color: 'var(--red)', fontWeight: 600 }}>{fmt.pct(Math.abs(m.savingsPct), 1)}</b> more on total spend.</>
                : <>No saving to show at these inputs.</>}
          </div>
          <div style={{ marginTop: '24px' }}><Ceiling m={m} years={years} /></div>
          <div style={{ marginTop: '24px' }}>
            <Figures items={[
              { label: 'Budget per host', value: fmt.money(m.investPerEsxi), sub: `${fmt.int(years)} years, incl. VCF` },
              { label: 'VMs per host', value: fmt.int(m.vmsPerBox), unit: 'VMs', sub: `${fmt.int(m.vmsPerBoxCpu)} by CPU · ${fmt.int(m.vmsPerBoxMem)} by memory` },
              { label: 'Silver VM price', value: fmt.money(silver?.price ?? NaN), unit: '/yr', sub: `public cloud ${fmt.money(m.avg)}` },
            ]} />
          </div>
        </Instrument>
      }
    >
      <Columns min={420}>
        <Panel title={<Step n="01">Public cloud price</Step>} note="the ceiling to beat">
          <Note>Annual price of one {fmt.num(v.vmVcpu, 0)} vCPU / {fmt.num(v.vmRam, 0)} GB / {v.vmDisk} TB VM, committed a year ahead, across the three hyperscalers.</Note>
          <div style={{ marginTop: '6px' }}>
            <NumberRow label="AWS" value={v.aws} onChange={set('aws')} min={0} step={10} unit="$/yr" />
            <NumberRow label="Azure" value={v.azure} onChange={set('azure')} min={0} step={10} unit="$/yr" />
            <NumberRow label="GCP" value={v.gcp} onChange={set('gcp')} min={0} step={10} unit="$/yr" />
          </div>
          <OutRow label="Average VM price" value={fmt.money(m.avg)} unit="/yr" strong />
          <SubHead>Normalise to unit price</SubHead>
          <NumberRow label="VM vCPU" value={v.vmVcpu} onChange={set('vmVcpu')} min={0} unit="vCPU" />
          <NumberRow label="VM RAM" value={v.vmRam} onChange={set('vmRam')} min={0} unit="GB" />
          <NumberRow label="VM disk" value={v.vmDisk} onChange={set('vmDisk')} min={0} step={0.1} unit="TB" />
          {pctRow('cpuShare', 'CPU share')}
          {pctRow('ramShare', 'RAM share', 1, `Disk share = ${fmt.pct(m.diskShare)}`)}
          <div aria-hidden style={{ display: 'flex', height: '12px', margin: '14px 0 0', borderRadius: '999px', overflow: 'hidden', background: 'rgba(var(--line-rgb),.07)' }}>
            <span style={{ width: share(input.cpuShare, 1), background: 'var(--accent-fill)' }} />
            <span style={{ width: share(input.ramShare, 1), background: 'color-mix(in oklch, var(--accent-fill) 55%, var(--bg))' }} />
            <span style={{ width: share(m.diskShare, 1), background: 'color-mix(in oklch, var(--accent-fill) 25%, var(--bg))' }} />
          </div>
          <Legend items={[
            { label: `CPU ${fmt.pct(input.cpuShare)}`, swatch: 'var(--accent-fill)' },
            { label: `RAM ${fmt.pct(input.ramShare)}`, swatch: 'color-mix(in oklch, var(--accent-fill) 55%, var(--bg))' },
            { label: `Disk ${fmt.pct(m.diskShare)}`, swatch: 'color-mix(in oklch, var(--accent-fill) 25%, var(--bg))' },
          ]} />
          <div style={{ marginTop: '8px' }}>
            <OutRow label="CPU" value={fmt.money(m.unitCpu)} unit="/vCPU/yr" />
            <OutRow label="RAM" value={fmt.money(m.unitRam)} unit="/GB/yr" />
            <OutRow label="Disk" value={fmt.money(m.unitDisk)} unit="/TB/yr" />
          </div>
        </Panel>

        <Panel title={<Step n="02">Private cloud host</Step>} note="the sellable hosts only">
          <Note>Sellable capacity is well below physical: it excludes HA, hypervisor overhead, and a planning buffer.</Note>
          <div style={{ marginTop: '6px' }}>
            <NumberRow label="CPU cores" value={v.cores} onChange={set('cores')} min={0} unit="cores" />
            <NumberRow label="Physical memory" value={v.memory} onChange={set('memory')} min={0} unit="GB" />
            <NumberRow label="Memory tiering" value={v.memTiering} onChange={set('memTiering')} min={0} step={0.5} unit="×DIMM" />
            <NumberRow label="Hypervisor CPU overhead" value={v.hypCpu} onChange={set('hypCpu')} min={0} unit="threads" />
            <NumberRow label="Hypervisor memory overhead" value={v.hypMem} onChange={set('hypMem')} min={0} unit="GB" />
            {pctRow('haBuffer', 'Cluster HA buffer', 5)}
            {pctRow('planBuffer', 'Planning buffer', 5)}
            <NumberRow label="CPU overcommit" value={v.cpuOC} onChange={set('cpuOC')} min={0} step={0.5} unit=":1" />
          </div>
          <div style={{ marginTop: '6px' }}>
            <Capacity label="CPU" sold={m.sellableThreads} of={m.threads} unit="threads" right={<>{fmt.pct(m.totalBuffer, 1)} held back</>} />
            <Capacity label="Memory" sold={m.sellableMem} of={v.memory} unit="GB" right={<>×{v.memTiering} tiered = {fmt.num(m.sellableMemTiered, 1)} GB</>} />
          </div>
          <OutRow label="Sellable CPU" value={fmt.num(m.sellableThreads, 2)} unit="threads" strong />
          <OutRow label="Sellable memory (tiered)" value={fmt.num(m.sellableMemTiered, 1)} unit="GB" />
          <OutRow
            label={<>VMs per host<span style={{ display: 'block', marginTop: '2px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{fmt.int(m.vmsPerBoxCpu)} by CPU · {fmt.int(m.vmsPerBoxMem)} by memory</span></>}
            value={fmt.int(m.vmsPerBox)} unit="VMs" strong
          />
        </Panel>
      </Columns>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <Panel title={<Step n="03">Budget per host</Step>} note={`${fmt.int(years)} years, incl. VCF`}>
            <Note>The budget is the public-cloud spend the host would replace, less your target saving of {fmt.pct(input.targetSavings)}. VCF comes out of it first; the rest pays for hardware, admin and the data centre.</Note>
            <div style={{ marginTop: '6px' }}>
              <NumberRow label="TCO time frame" value={v.tcoYears} onChange={set('tcoYears')} min={0} unit="years" />
              {pctRow('otherCosts', 'Other public-cloud costs', 5)}
              {pctRow('elaDiscount', 'ELA discount', 0.5)}
              <SliderRow label="Target savings" value={v.targetSavings} onChange={set('targetSavings')} min={0} max={100} step={1} display={fmt.num(v.targetSavings, v.targetSavings % 1 ? 1 : 0)} unit="%" />
              <NumberRow label="VCF price (per core/yr)" value={v.vcfPaid} onChange={set('vcfPaid')} min={0} step={10} unit="$" />
            </div>
            <div style={{ marginTop: '18px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: '4px 12px' }}>
                <span style={{ fontSize: '14.5px', color: 'var(--ink3)' }}>Public-cloud spend one host replaces</span>
                <span style={{ fontFamily: MONO, fontSize: '14px', fontWeight: 500, fontVariantNumeric: 'tabular-nums' }}>{fmt.money(m.budgetPerBox)}</span>
              </div>
              <div aria-hidden style={{ ...track, display: 'flex', marginTop: '9px' }}>
                <span style={{ width: share(Math.max(0, m.vcfCost), Math.max(0, m.vcfCost) + Math.max(0, m.remaining) + kept), background: 'var(--accent-fill)' }} />
                <span style={{ width: share(Math.max(0, m.remaining), Math.max(0, m.vcfCost) + Math.max(0, m.remaining) + kept), background: 'color-mix(in oklch, var(--accent-fill) 45%, var(--bg))' }} />
                <span style={{ width: share(kept, Math.max(0, m.vcfCost) + Math.max(0, m.remaining) + kept), background: hatch('var(--green)') }} />
              </div>
              <Legend items={[
                { label: `VCF ${fmt.money(m.vcfCost)}`, swatch: 'var(--accent-fill)' },
                { label: `everything else ${fmt.money(m.remaining)}`, swatch: 'color-mix(in oklch, var(--accent-fill) 45%, var(--bg))' },
                { label: 'the target saving', swatch: hatch('var(--green)') },
              ]} />
            </div>
            <div style={{ marginTop: '8px' }}>
              <OutRow label="Total budget per host" value={fmt.money(m.investPerEsxi)} unit={`/${fmt.int(years)} yr`} strong />
              <OutRow label="VCF cost" value={fmt.money(m.vcfCost)} />
              <OutRow label="Remaining (hardware, admin, DC…)" value={fmt.money(m.remaining)} tone={m.remaining < 0 ? 'red' : undefined} />
            </div>
            {m.remaining < 0 && (
              <Note style={{ marginTop: '12px', paddingLeft: '12px', borderLeft: '2px solid var(--red)', fontSize: '13.5px' }}>
                The VCF licence alone is more than the budget per host, so nothing is left for hardware, admin or the data centre.
              </Note>
            )}
          </Panel>

          <Panel title={<Step n="04">Savings at scale</Step>} note="the total spend, with no per-VM figure">
            <Note>Across your VM estate, the potential annual saving of private over public, on total spend rather than per VM, because both are committed a year ahead.</Note>
            <div style={{ marginTop: '6px' }}>
              <NumberRow label="Number of VMs" value={v.numVMs} onChange={set('numVMs')} min={0} step={100} unit="VMs" />
            </div>
            <OutRow label="Public cloud total" value={fmt.money(m.pubTotal)} unit={`/${v.tcoYears} yr`} />
            <OutRow label="Hosts needed (private)" value={fmt.int(m.esxiNeeded)} unit="ESXi" />
            <OutRow label="Private cloud total" value={fmt.money(m.privTotal)} unit={`/${v.tcoYears} yr`} />
            <OutRow label="Potential savings" value={fmt.money(m.savingsYear)} unit="/yr" strong tone={wins ? 'green' : 'red'} />
            <OutRow label="Savings" value={fmt.pct(m.savingsPct, 1)} strong tone={m.savingsPct > 0 ? 'green' : 'red'} />
            <div style={{ marginTop: '18px' }}>
              <Verdict tone={tone} title={wins ? <>Private cloud saves {fmt.money(m.savingsYear)} a year.</> : 'No saving at this scale.'}>
                {fmt.int(v.numVMs)} VMs on {fmt.int(m.esxiNeeded)} hosts come to <b>{fmt.money(m.privTotal)}</b> over {fmt.int(years)} years, against <b>{fmt.money(m.pubTotal)}</b> in public cloud: {m.savingsPct >= 0 ? <><b style={{ color: TONE[tone] }}>{fmt.pct(m.savingsPct, 1)}</b> less</> : <><b style={{ color: 'var(--red)' }}>{fmt.pct(Math.abs(m.savingsPct), 1)}</b> more</>} on total spend.
              </Verdict>
            </div>
            <div style={{ marginTop: '18px' }}>
              <Actions>
                <AskIoButton primary seed={costSeed(m, input)} label="Ask iO about this case" />
              </Actions>
            </div>
          </Panel>
        </Columns>
      </div>

      <div style={{ marginTop: '16px' }}>
        <Columns min={420}>
          <Panel title={<Step n="05">Price by class of service</Step>} note="the standard VM, per year">
            <Note>What you charge the business for the standard VM. Silver is the default; Gold is 2× compute, Bronze is half. Storage is the same for all. Each must beat public cloud.</Note>
            <div style={{ marginTop: '6px' }}>
              {pctRow('cpuRation', 'CPU cost share')}
              {pctRow('ramRation', 'RAM cost share', 1, `Disk cost share = ${fmt.pct(m.diskRation)}`)}
            </div>
            <SubHead>Unit cost, per year</SubHead>
            <OutRow label="CPU" value={fmt.money(m.ucCpu)} unit="/thread" />
            <OutRow label="RAM" value={fmt.money(m.ucRam)} unit="/GB" />
            <OutRow label="Disk" value={fmt.money(m.ucDisk)} unit="/TB" />

            <div style={{ marginTop: '18px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px', padding: '10px 16px', background: 'var(--bg)', fontFamily: MONO, fontSize: '10.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' }}>
                <span>Class</span><span>Annual price · vs public</span>
              </div>
              {m.classPrice.map((c) => {
                const ok = c.cheaper >= 0;
                return (
                  <div key={c.name} style={{ padding: '12px 16px', borderTop: `1px solid ${hair}` }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px' }}>
                      <span style={{ fontSize: '15px', fontWeight: 500 }}>
                        {c.name}{c.name === 'Silver' && <span style={{ marginLeft: '8px', fontFamily: MONO, fontSize: '11px', fontWeight: 400, color: 'var(--dim)' }}>standard</span>}
                      </span>
                      <span style={{ fontFamily: MONO, fontSize: '14px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                        {fmt.money(c.price)}
                        {/* −X% = X% cheaper than public; +X% in red = X% dearer (the sign is ours alone, fmt.pct gets |x|). */}
                        <span style={{ display: 'inline-block', minWidth: '56px', textAlign: 'right', color: ok ? 'var(--green)' : 'var(--red)' }}>{ok ? '−' : '+'}{fmt.pct(Math.abs(c.cheaper))}</span>
                      </span>
                    </div>
                    <div style={{ ...track, height: '8px', marginTop: '9px', overflow: 'visible' }}>
                      <span style={{ position: 'absolute', inset: '0 auto 0 0', width: share(c.price, ceiling), borderRadius: '999px', background: ok ? 'var(--accent-fill)' : 'var(--red)' }} />
                      <span title="Public cloud price" style={{ position: 'absolute', top: '-4px', bottom: '-4px', left: share(m.avg, ceiling), width: '2px', marginLeft: '-1px', background: 'var(--ink3)' }} />
                    </div>
                  </div>
                );
              })}
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: '12px', padding: '12px 16px', borderTop: `1px solid ${hair}`, color: 'var(--mute)' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontSize: '15px' }}>
                  <span aria-hidden style={{ width: '2px', height: '14px', background: 'var(--ink3)' }} />Public cloud
                </span>
                <span style={{ fontFamily: MONO, fontSize: '14px', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                  {fmt.money(m.avg)}<span style={{ display: 'inline-block', minWidth: '56px', textAlign: 'right' }}>·</span>
                </span>
              </div>
            </div>
          </Panel>

          <Stack>
            <Panel title="In the guide" note="Part 1 · Chapter 5">
              <Note>The guide keeps cost and price apart. The cost of a cluster is fixed, whatever runs on it; price is what the business pays, and because you compete with public cloud, your VM price is largely set. The chapter shows how to run the private cloud at half the cost of public cloud.</Note>
              <div style={{ marginTop: '16px' }}><Cites links={READS} label="Open the chapter" /></div>
            </Panel>
            {SHEET && (
              <Panel title="The spreadsheet" note={SHEET_META ? `XLSX · ${fmtSize(SHEET_META.bytes)} · ${fmtDate(SHEET_META.date)}` : 'XLSX'}>
                <Note>Interactive version of the Cost and Price calculator from the guide. Defaults reproduce it; the VKS/Kubernetes comparison sheet is not included.</Note>
                <div style={{ marginTop: '16px' }}>
                  <Actions>
                    <a href={SHEET.href} className="h-fill" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '8px', padding: '12px 18px', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '14.5px', fontWeight: 600, whiteSpace: 'nowrap' }}>
                      {SHEET.name} ↓
                    </a>
                  </Actions>
                </div>
              </Panel>
            )}
          </Stack>
        </Columns>
      </div>
    </ToolScreen>
  );
}
