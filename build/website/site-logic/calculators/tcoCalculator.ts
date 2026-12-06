// TCO calculator: the pure maths behind /tools/tco-calculator (R-TOOL-011 to R-TOOL-014). It holds no ratio, overhead, limit,
// class price step or licence minimum of its own: they are rows of Agent E2's capacity catalog, read through catalog-numbers.json
// (scripts/gen-tool-numbers.mjs) or through the rows a caller hands in. The only values typed here are the example defaults, which
// sit in tco-examples.json with their source beside each (R-TOOL-012). Each number the module returns carries its formula as data:
// the name of a wording entry and the values to fill in, so the page can show the arithmetic with the visitor's own values.
import examples from './tco-examples.json';
import {
  CATALOG_COMMIT, CATALOG_ROWS, CLASSES, DEFAULTS, fitPerClass, type CapacityInput, type CatalogRows, type ConsKey,
} from './capacityPlanner';

export { CATALOG_COMMIT, CATALOG_ROWS, CLASSES };

/** The knowledge files the calculator rests on, linked from the page (R-TOOL-014). */
export const KNOWLEDGE = [
  { id: 'sp5-framework/concepts/class-of-service', title: 'Class of service (Agent E2)' },
  { id: 'sp5-framework/capacity/class-of-service-planning', title: 'Class of service planning (Agent E2)' },
  { id: 'sp5-framework/capacity/host-spec-from-class-of-service', title: 'Host specification from class of service (Agent E2)' },
  { id: 'sp5-framework/concepts/cost-and-price', title: 'Cost and price (Agent E2)' },
];

export type TcoInput = {
  // Step 1: the VMs
  vms: number; goldShare: number; silverShare: number; bronzeShare: number; vcpu: number; memoryGB: number; diskTB: number;
  // Step 2: the host
  cores: number; sockets: number; speedGHz: number; memoryHostGB: number; hostsPerCluster: number; spareHosts: number;
  /** Usable disk of a host in TB; 0 leaves the disk unchecked. */
  diskHostTB: number;
  // Step 3: the cost of a host
  years: number; licencePerCore: number; hardware: number; network: number; staffYear: number; supportInstall: number; facilityYear: number;
  // Step 6: the public cloud
  publicPrice: number; extrasPct: number; discountPct: number; spreadPct: number;
};

export type ExampleKey = keyof typeof examples.values;
/** The example defaults, each with the source that the page shows beside it. */
export const EXAMPLES = examples.values as Record<ExampleKey, { value: number; source: string }>;

/** The input as the example defaults give it. `diskHostTB` is empty (0): the disk is not checked unless the visitor sets it. */
export function exampleInput(): TcoInput {
  const v = (k: ExampleKey) => EXAMPLES[k].value;
  return {
    vms: v('vms'), goldShare: v('goldShare'), silverShare: v('silverShare'), bronzeShare: v('bronzeShare'),
    vcpu: v('vcpu'), memoryGB: v('memoryGB'), diskTB: v('diskTB'),
    cores: v('cores'), sockets: v('sockets'), speedGHz: v('speedGHz'), memoryHostGB: v('memoryHostGB'),
    hostsPerCluster: v('hostsPerCluster'), spareHosts: v('spareHosts'), diskHostTB: 0,
    years: v('years'), licencePerCore: v('licencePerCore'), hardware: v('hardware'), network: v('network'),
    staffYear: v('staffYear'), supportInstall: v('supportInstall'), facilityYear: v('facilityYear'),
    publicPrice: v('publicPrice'), extrasPct: v('extrasPct'), discountPct: v('discountPct'), spreadPct: v('spreadPct'),
  };
}

/** The rows of the catalog that the calculator reads besides the planner's own. */
export type TcoRows = { classPrice: [number, number, number]; minCoresPerCpu: number };
function row(rows: CatalogRows, id: string): number {
  const r = rows[id];
  if (!r || !Number.isFinite(r.value)) throw new Error(`the catalog has no row ${id}`);
  return r.value;
}
export function tcoRows(rows: CatalogRows): TcoRows {
  return {
    classPrice: [row(rows, 'class-price-gold'), row(rows, 'class-price-silver'), row(rows, 'class-price-bronze')],
    minCoresPerCpu: row(rows, 'vcf-minimum-cores-per-cpu'),
  };
}

// ---- numbers and their formulas ------------------------------------------------------------------------------------------
export type Kind = 'int' | 'usd' | 'pct' | 'dec';
export type Formula = { entry: string; values: Record<string, string | number> };
export type Num = { id: string; step: number; value: number; kind: Kind; takes: string[]; formula: Formula };

const dec = (x: number) => (Number.isFinite(x) ? x.toLocaleString('en-GB', { maximumFractionDigits: 2 }) : '·');
const int = (x: number) => (Number.isFinite(x) ? Math.round(x).toLocaleString('en-GB') : '·');
const usd = (x: number) => (Number.isFinite(x) ? (x < 0 ? '-US$' : 'US$') + Math.abs(Math.round(x)).toLocaleString('en-GB') : '·');
const pct1 = (x: number) => (Number.isFinite(x) ? (x * 100).toLocaleString('en-GB', { maximumFractionDigits: 1 }) : '·');
/** A number as the page shows it. */
export function show(n: { value: number; kind: Kind }): string {
  return n.kind === 'usd' ? usd(n.value) : n.kind === 'pct' ? `${pct1(n.value)}%` : n.kind === 'dec' ? dec(n.value) : int(n.value);
}
/** US$ amount without the unit, for a formula that writes "US$" itself. */
const money = (x: number) => (Number.isFinite(x) ? (x < 0 ? '-' : '') + Math.abs(Math.round(x)).toLocaleString('en-GB') : '·');

/** The names of the six limits and the disk, as the formulas of step 2 are named. */
export const LIMIT_ENTRY: Record<ConsKey | 'disk', string> = {
  allocCpu: 'formula-fit-alloc-cpu', allocMem: 'formula-fit-alloc-mem', resCpu: 'formula-fit-res-cpu',
  resMem: 'formula-fit-res-mem', utilCpu: 'formula-fit-util-cpu', utilMem: 'formula-fit-util-mem', disk: 'formula-fit-disk',
};
/** The limit names as the sentence of step 2 gives them (wording entry `limit-<name>`). */
export const LIMIT_NAME: Record<ConsKey | 'disk', string> = {
  allocCpu: 'limit-alloc-cpu', allocMem: 'limit-alloc-mem', resCpu: 'limit-res-cpu', resMem: 'limit-res-mem',
  utilCpu: 'limit-util-cpu', utilMem: 'limit-util-mem', disk: 'limit-disk',
};

export type Problem = 'problem-vms' | 'problem-mix' | 'problem-vm-size' | 'problem-host' | 'problem-cluster' | 'problem-years' | 'problem-fit' | 'problem-price';

export type ClassRow = {
  name: string; share: number; count: number; fit: number; fitExact: number; limit: ConsKey | 'disk';
  costVM: number; costRatio: number; guideline: number; saving: number;
};

type Adjust = { fit: number; cost: number; publicPrice: number };
const NEUTRAL: Adjust = { fit: 1, cost: 1, publicPrice: 1 };

export type TcoResult = {
  problems: Problem[];
  nums: Record<string, Num>;
  classes: ClassRow[];
  /** The class with the most VMs (the standard class on a tie): the headline of step 2 and of step 4. */
  lead: number;
  licensedCores: number; hostCost: number; hostCostYear: number;
  loadHosts: number; clusters: number; spareHosts: number; hosts: number; total: number;
  publicNetYear: number; publicTotal: number; saving: number; savingYear: number; savingPct: number;
  /** The private cost as a share of the public cost, and half of the public cost, for the bar of step 6. */
  privateShare: number;
  range: { low: number; high: number; lowPct: number; highPct: number } | null;
  breakeven: number;
  /** A class that costs more for a VM than the class above it: the lower, the upper, the limit that sets the lower's fit. */
  orderNotes: { lower: number; upper: number; limit: ConsKey | 'disk'; peak: number | null }[];
  rows: TcoRows; catalogCommit: string;
};

/** A class's VM count: Gold and Bronze are rounded from the shares, Silver is the rest, so the three add up to the VMs. */
function counts(input: TcoInput): [number, number, number] {
  const total = input.goldShare + input.silverShare + input.bronzeShare;
  if (!(total > 0)) return [0, Math.round(input.vms), 0];
  const gold = Math.round((input.vms * input.goldShare) / total);
  const bronze = Math.round((input.vms * input.bronzeShare) / total);
  return [gold, Math.max(0, Math.round(input.vms) - gold - bronze), bronze];
}

/** The planner's input for the host and the standard VM, with the catalog's rows for everything else. */
function plannerInput(input: TcoInput, base: CapacityInput): CapacityInput {
  return {
    ...base, cores: input.cores, cpuSpeed: input.speedGHz, memoryGB: input.memoryHostGB, hosts: input.hostsPerCluster, haHosts: input.spareHosts,
    vcpu: [input.vcpu, input.vcpu, input.vcpu], ramPerVcpu: input.memoryGB / input.vcpu,
  };
}

/** The base defaults of the planner from the catalog rows the caller hands in (the module has none of its own). */
export type Planning = (rows: CatalogRows) => CapacityInput;

/**
 * Works the six steps. `rows` is the catalog (the export's rows at the pinned commit by default); `adjust` moves the VMs per host,
 * the private costs and the public price for the range of R-TOOL-014.
 */
export function computeTco(input: TcoInput, rows: CatalogRows = CATALOG_ROWS, adjust: Adjust = NEUTRAL, planning?: CapacityInput, withRange = true): TcoResult {
  const r = tcoRows(rows);
  const base = planning ?? DEFAULTS;
  const problems: Problem[] = [];
  if (!(input.vms >= 1) || !Number.isFinite(input.vms)) problems.push('problem-vms');
  if (!(input.goldShare >= 0 && input.silverShare >= 0 && input.bronzeShare >= 0)) problems.push('problem-mix');
  if (!(input.vcpu >= 1 && input.memoryGB > 0 && input.diskTB >= 0)) problems.push('problem-vm-size');
  if (!(input.cores >= 1 && input.sockets >= 1 && input.cores >= input.sockets && input.speedGHz > 0 && input.memoryHostGB > 0)) problems.push('problem-host');
  if (!(input.hostsPerCluster >= 1 && input.spareHosts >= 0 && input.hostsPerCluster - input.spareHosts >= 1)) problems.push('problem-cluster');
  if (!(input.years >= 1)) problems.push('problem-years');
  if (!(input.publicPrice >= 0)) problems.push('problem-price');

  const nums: Record<string, Num> = {};
  const put = (id: string, step: number, value: number, kind: Kind, takes: string[], entry: string, values: Record<string, string | number>) => {
    nums[id] = { id, step, value, kind, takes, formula: { entry, values } };
    return value;
  };

  const [gold, silver, bronze] = counts(input);
  const shareTotal = input.goldShare + input.silverShare + input.bronzeShare;
  const cnt = [gold, silver, bronze];
  const countId = ['count-gold', 'count-silver', 'count-bronze'];
  put('count-gold', 1, gold, 'int', [], 'formula-count-gold', { count: int(gold), vms: int(input.vms), share: dec(input.goldShare), total: dec(shareTotal) });
  put('count-bronze', 1, bronze, 'int', [], 'formula-count-bronze', { count: int(bronze), vms: int(input.vms), share: dec(input.bronzeShare), total: dec(shareTotal) });
  put('count-silver', 1, silver, 'int', ['count-gold', 'count-bronze'], 'formula-count-silver', { count: int(silver), vms: int(input.vms), gold: int(gold), bronze: int(bronze) });

  // Step 2: how many VMs of each class fit on one host, and which limit binds.
  const planner = plannerInput(input, base);
  const fits = problems.length ? [] : fitPerClass(planner);
  const peakCpu = base.cpuPeak, peakMem = base.memPeak;
  const supplyTh = input.cores * 2 - base.hypCpu;
  const usableMem = input.memoryHostGB - base.hypMem;
  const reservable = input.cores * input.speedGHz - base.sysRes;
  const classRows: ClassRow[] = CLASSES.map((name, k) => {
    const f = fits[k];
    let exact = f ? f.exact : NaN;
    let limit: ConsKey | 'disk' = f ? f.key : 'utilMem';
    if (f && input.diskHostTB > 0 && input.diskTB > 0) {
      const d = input.diskHostTB / input.diskTB;
      if (d < exact) { exact = d; limit = 'disk'; }
    }
    exact *= adjust.fit;
    const fit = Number.isFinite(exact) ? Math.floor(exact + 1e-9) : NaN;
    return { name, share: [input.goldShare, input.silverShare, input.bronzeShare][k], count: cnt[k], fit, fitExact: exact, limit, costVM: NaN, costRatio: NaN, guideline: r.classPrice[k] / r.classPrice[0], saving: NaN };
  });
  if (!problems.length && classRows.some((c) => c.count > 0 && !(c.fit >= 1))) problems.push('problem-fit');
  const fmem = input.memoryGB;
  const ocCpu = base.cpuOC, ocMem = base.memOC, resC = base.cpuRes, resM = base.memRes;
  classRows.forEach((c, k) => {
    const id = `fit-${['gold', 'silver', 'bronze'][k]}`;
    const takes = ['vcpu', 'memory'];
    const common = { fit: int(c.fit) };
    let values: Record<string, string | number>;
    switch (c.limit) {
      case 'allocCpu': values = { ...common, overcommit: dec(ocCpu[k]), threads: int(supplyTh), vcpu: dec(input.vcpu) }; break;
      case 'allocMem': values = { ...common, usable: int(usableMem), overcommit: dec(ocMem[k]), memory: dec(fmem) }; break;
      case 'resCpu': values = { ...common, ghz: dec(reservable), vcpu: dec(input.vcpu), reserved: pct1(resC[k]), speed: dec(input.speedGHz) }; break;
      case 'resMem': values = { ...common, usable: int(usableMem), memory: dec(fmem), reserved: pct1(resM[k]) }; break;
      case 'utilCpu': values = { ...common, threads: int(supplyTh), perVm: dec(input.vcpu * peakCpu[k]), vcpu: dec(input.vcpu), peak: pct1(peakCpu[k]) }; break;
      case 'utilMem': values = { ...common, usable: int(usableMem), perVm: dec(fmem * peakMem[k]), memory: dec(fmem), peak: pct1(peakMem[k]) }; break;
      default: values = { ...common, disk: dec(input.diskHostTB), vmDisk: dec(input.diskTB) }; takes.push('disk');
    }
    put(id, 2, c.fit, 'int', takes, LIMIT_ENTRY[c.limit], values);
  });

  // Step 3: the cost of one host over the years.
  const perSocket = input.cores / input.sockets;
  const licensedCores = input.sockets * Math.max(perSocket, r.minCoresPerCpu);
  put('licensed-cores', 3, licensedCores, 'int', ['cores', 'sockets'], 'step-3-licensed-cores', { cores: int(licensedCores), sockets: int(input.sockets), minimum: int(r.minCoresPerCpu) });
  const licence = licensedCores * input.licencePerCore * input.years;
  const staff = input.staffYear * input.years;
  const facility = input.facilityYear * input.years;
  const hostCost = (licence + input.hardware + input.network + input.supportInstall + staff + facility) * adjust.cost;
  const hostCostYear = input.years > 0 ? hostCost / input.years : NaN;
  put('host-cost', 3, hostCost, 'usd', ['licensed-cores'], 'formula-host-cost', {
    total: money(hostCost), years: int(input.years), licence: money(licence), hardware: money(input.hardware), network: money(input.network),
    support: money(input.supportInstall), staff: money(staff), facility: money(facility),
  });
  put('host-cost-year', 3, hostCostYear, 'usd', ['host-cost'], 'formula-host-cost-year', { year: money(hostCostYear), total: money(hostCost), years: int(input.years) });

  // Step 4: the cost of one VM in each class.
  const goldCost = hostCostYear / (classRows[0].fit || NaN);
  classRows.forEach((c, k) => {
    c.costVM = hostCostYear / c.fit;
    c.costRatio = c.costVM / goldCost;
    put(`cost-vm-${['gold', 'silver', 'bronze'][k]}`, 4, c.costVM, 'usd', ['host-cost-year', `fit-${['gold', 'silver', 'bronze'][k]}`], 'formula-cost-vm', { cost: money(c.costVM), host: money(hostCostYear), fit: int(c.fit) });
    put(`cost-ratio-${['gold', 'silver', 'bronze'][k]}`, 4, c.costRatio, 'dec', [`cost-vm-${['gold', 'silver', 'bronze'][k]}`, 'cost-vm-gold'], 'formula-cost-ratio', { ratio: dec(c.costRatio), cost: money(c.costVM), gold: money(goldCost) });
  });
  const orderNotes: TcoResult['orderNotes'] = [];
  for (const k of [1, 2]) {
    if (classRows[k].costVM > classRows[k - 1].costVM + 1e-9) {
      const lim = classRows[k].limit;
      orderNotes.push({ lower: k, upper: k - 1, limit: lim, peak: lim === 'utilCpu' ? peakCpu[k] : lim === 'utilMem' ? peakMem[k] : null });
    }
  }

  // Step 5: the hosts to buy and the total.
  const exactLoad = classRows.reduce((a, c) => a + (c.count > 0 ? c.count / c.fit : 0), 0);
  const loadHosts = Number.isFinite(exactLoad) ? Math.ceil(exactLoad - 1e-9) : NaN;
  const carrying = input.hostsPerCluster - input.spareHosts;
  const exactClusters = loadHosts / carrying;
  const clusters = Number.isFinite(exactClusters) ? Math.ceil(exactClusters - 1e-9) : NaN;
  const spareHosts = clusters * input.spareHosts;
  const hosts = loadHosts + spareHosts;
  const total = hosts * hostCost;
  const fitIds = ['fit-gold', 'fit-silver', 'fit-bronze'];
  put('load-hosts', 5, loadHosts, 'int', [...countId, ...fitIds], 'formula-load-hosts', {
    hosts: int(loadHosts), gold: int(gold), fitGold: int(classRows[0].fit), silver: int(silver), fitSilver: int(classRows[1].fit),
    bronze: int(bronze), fitBronze: int(classRows[2].fit), exact: dec(exactLoad),
  });
  put('clusters', 5, clusters, 'int', ['load-hosts', 'cluster', 'spare'], 'formula-clusters', { clusters: int(clusters), load: int(loadHosts), size: int(input.hostsPerCluster), spare: int(input.spareHosts), exact: dec(exactClusters) });
  put('spare-hosts', 5, spareHosts, 'int', ['clusters', 'spare'], 'formula-spare-hosts', { spareHosts: int(spareHosts), clusters: int(clusters), spare: int(input.spareHosts) });
  put('hosts', 5, hosts, 'int', ['load-hosts', 'spare-hosts'], 'formula-hosts', { hosts: int(hosts), load: int(loadHosts), spareHosts: int(spareHosts) });
  put('total', 5, total, 'usd', ['hosts', 'host-cost'], 'formula-total', { total: money(total), hosts: int(hosts), hostCost: money(hostCost), years: int(input.years) });

  // Step 4 again, now that the fleet is known: the Gold price that covers the cost of the mix at the guideline ratios.
  const weighted = classRows.reduce((a, c) => a + c.count * c.guideline, 0);
  const fleetYear = hosts * hostCostYear;
  const breakeven = fleetYear / weighted;
  put('breakeven', 4, breakeven, 'usd', ['hosts', 'host-cost-year'], 'formula-breakeven', { price: money(breakeven), fleet: money(fleetYear), weighted: dec(weighted), silverRatio: dec(classRows[1].guideline), bronzeRatio: dec(classRows[2].guideline) });

  // Step 6: the public cloud and the saving.
  const publicNetYear = input.publicPrice * (1 + input.extrasPct / 100) * (1 - input.discountPct / 100) * adjust.publicPrice;
  const publicTotal = input.vms * publicNetYear * input.years;
  const saving = publicTotal - total;
  const savingYear = saving / input.years;
  const savingPct = publicTotal > 0 ? saving / publicTotal : NaN;
  put('public-year-vm', 6, publicNetYear, 'usd', [], 'formula-public-year', { net: money(publicNetYear), price: money(input.publicPrice * adjust.publicPrice), extras: dec(input.extrasPct), discount: dec(input.discountPct) });
  put('public-total', 6, publicTotal, 'usd', ['public-year-vm', 'vms', 'years'], 'formula-public-total', { total: money(publicTotal), vms: int(input.vms), net: money(publicNetYear), years: int(input.years) });
  put('saving-total', 6, saving, 'usd', ['public-total', 'total'], 'formula-saving-total', { saving: money(saving), public: money(publicTotal), private: money(total) });
  put('saving-year', 6, savingYear, 'usd', ['saving-total', 'years'], 'formula-saving-year', { year: money(savingYear), saving: money(saving), years: int(input.years) });
  put('saving-pct', 6, savingPct, 'pct', ['saving-total', 'public-total'], 'formula-saving-pct', { pct: pct1(savingPct), saving: money(saving), public: money(publicTotal) });
  classRows.forEach((c, k) => {
    c.saving = publicNetYear - c.costVM;
    put(`class-saving-${['gold', 'silver', 'bronze'][k]}`, 6, c.saving, 'usd', ['public-year-vm', `cost-vm-${['gold', 'silver', 'bronze'][k]}`], 'formula-class-saving', { saving: money(c.saving), net: money(publicNetYear), cost: money(c.costVM) });
  });
  const privateShare = publicTotal > 0 ? total / publicTotal : NaN;
  put('private-share', 6, privateShare, 'pct', ['total', 'public-total'], 'formula-private-share', { share: pct1(privateShare), total: money(total), public: money(publicTotal) });

  // The range of R-TOOL-014: the saving with each of the three inputs moved the bad way, and the good way.
  let range: TcoResult['range'] = null;
  if (withRange && !problems.length && input.spreadPct >= 0) {
    const s = input.spreadPct / 100;
    const low = computeTco(input, rows, { fit: 1 - s, cost: 1 + s, publicPrice: 1 - s }, planning, false);
    const high = computeTco(input, rows, { fit: 1 + s, cost: 1 - s, publicPrice: 1 + s }, planning, false);
    range = { low: low.saving, high: high.saving, lowPct: low.savingPct, highPct: high.savingPct };
    put('range-low', 6, low.saving, 'usd', ['saving-total', 'spread'], 'formula-range-low', { value: money(low.saving), spread: dec(input.spreadPct), years: int(input.years) });
    put('range-high', 6, high.saving, 'usd', ['saving-total', 'spread'], 'formula-range-high', { value: money(high.saving), spread: dec(input.spreadPct), years: int(input.years) });
  }

  return {
    problems, nums, classes: classRows, lead: leadClass(cnt), licensedCores, hostCost, hostCostYear,
    loadHosts, clusters, spareHosts, hosts, total, publicNetYear, publicTotal, saving, savingYear, savingPct, privateShare,
    range, breakeven, orderNotes, rows: r, catalogCommit: CATALOG_COMMIT,
  };
}

function leadClass(c: number[]): number {
  let best = 1;
  for (const k of [0, 2]) if (c[k] > c[best]) best = k;
  return best;
}

/** The result of the whole page as Markdown, for "Copy as Markdown" (R-TOOL-009): the headline number of each step. */
export function tcoMarkdown(title: string, steps: { title: string; headline: string }[], source: string): string {
  return `# ${title}\n\n${steps.map((s, i) => `${i + 1}. ${s.title}: ${s.headline}`).join('\n')}\n\n${source}\n`;
}

/** True when no problem stops the arithmetic and every number is finite. */
export function usable(res: TcoResult): boolean {
  if (res.problems.length) return false;
  return Object.values(res.nums).every((n) => Number.isFinite(n.value) || n.id === 'saving-pct' || n.id === 'private-share');
}

export const PLANNER_BASE = DEFAULTS;
export type { CapacityInput };

export { estateFromInventory, type Estate, type EstateHost, type EstateVm } from './tcoEstate';
