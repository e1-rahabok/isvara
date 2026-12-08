// TCO calculator: the pure maths behind /tools/tco-calculator (R-TOOL-011 to R-TOOL-014). The method, the figures and the
// defaults are those of the author's workbook `Cost and Price calculator.xlsx` and of no other source (the author, 2026-12-08).
// The only figures that come from outside are the public cloud prices of cloud-prices.json, which a monthly run refreshes
// (scripts/refresh-cloud-prices.mjs). Each number the module returns carries its formula as data: the name of a wording entry
// and the values to fill in, so the page can show the arithmetic with the visitor's own values.
import cloud from './cloud-prices.json';

/** The reference VM of the public cloud prices: the size of the VM that the price lists are read for. */
export const REFERENCE_VM = { vcpu: 4, memoryGB: 16, diskTB: 0.5 };

export type ProviderId = 'aws' | 'azure' | 'google';
export const PROVIDERS: ProviderId[] = ['aws', 'azure', 'google'];
export const CLOUD_PRICES = cloud;

export type TcoInput = {
  // Step 1: the public cloud price of the reference VM, for each provider, and the standard VM
  computeAws: number; computeAzure: number; computeGoogle: number;
  diskAws: number; diskAzure: number; diskGoogle: number;
  extrasAws: number; extrasAzure: number; extrasGoogle: number;
  servicePlanAws: number; servicePlanAzure: number; servicePlanGoogle: number;
  cpuShare: number; ramShare: number;
  vcpu: number; memoryGB: number; diskTB: number;
  // Step 2: one host
  cores: number; memoryHostGB: number; tiering: number; hypervisorThreads: number; hypervisorGB: number; haPct: number; bufferPct: number;
  // Step 3: VMs per host
  overcommit: number;
  // Step 4: the budget
  years: number; otherPct: number; discountPct: number; savingTargetPct: number;
  licencePaid: number; licenceList: number;
  server: number; network: number; admin: number; support: number; facility: number;
  // Step 5: cost into CPU, memory and disk
  costCpuShare: number; costRamShare: number;
  // Step 6: your estate
  vms: number;
};

/** The workbook's defaults, with the public cloud prices of the latest monthly update. */
export function defaultInput(): TcoInput {
  const p = cloud.providers;
  return {
    computeAws: p.aws.computeYear, computeAzure: p.azure.computeYear, computeGoogle: p.google.computeYear,
    diskAws: p.aws.diskMonth, diskAzure: p.azure.diskMonth, diskGoogle: p.google.diskMonth,
    extrasAws: 15, extrasAzure: 5, extrasGoogle: 5,
    servicePlanAws: 0, servicePlanAzure: 1000, servicePlanGoogle: 1200,
    cpuShare: 34, ramShare: 34,
    vcpu: 4, memoryGB: 16, diskTB: 0.5,
    cores: 64, memoryHostGB: 768, tiering: 2, hypervisorThreads: 12, hypervisorGB: 64, haPct: 10, bufferPct: 15,
    overcommit: 2,
    years: 5, otherPct: 10, discountPct: 30.5, savingTargetPct: 50,
    licencePaid: 250, licenceList: 350,
    server: 40000, network: 15000, admin: 15000, support: 5000, facility: 10000,
    costCpuShare: 23, costRamShare: 35,
    vms: 1000,
  };
}

// ---- numbers and their formulas ----
export type Kind = 'int' | 'usd' | 'pct' | 'dec';
export type Formula = { entry: string; values: Record<string, string | number> };
export type Num = { id: string; step: number; value: number; kind: Kind; takes: string[]; formula: Formula };

export const dec = (x: number) => (Number.isFinite(x) ? x.toLocaleString('en-GB', { maximumFractionDigits: 2 }) : '·');
export const int = (x: number) => (Number.isFinite(x) ? Math.round(x).toLocaleString('en-GB') : '·');
export const usd = (x: number) => (Number.isFinite(x) ? (x < 0 ? '-US$' : 'US$') + Math.abs(Math.round(x)).toLocaleString('en-GB') : '·');
export const pct1 = (x: number) => (Number.isFinite(x) ? (x * 100).toLocaleString('en-GB', { maximumFractionDigits: 1 }) : '·');
/** A number as the page shows it. */
export function show(n: { value: number; kind: Kind }): string {
  return n.kind === 'usd' ? usd(n.value) : n.kind === 'pct' ? `${pct1(n.value)}%` : n.kind === 'dec' ? dec(n.value) : int(n.value);
}
/** An amount as the drawings show it: US$ 2K, US$ 330K, US$ 3.9M. */
export function compactUsd(x: number): string {
  if (!Number.isFinite(x)) return '·';
  const a = Math.abs(x);
  const sign = x < 0 ? '-' : '';
  if (a >= 1e6) return `${sign}US$ ${(a / 1e6).toLocaleString('en-GB', { maximumFractionDigits: 1 })}M`;
  if (a >= 1e3) return `${sign}US$ ${(a / 1e3).toLocaleString('en-GB', { maximumFractionDigits: a >= 1e5 ? 0 : 1 })}K`;
  return `${sign}US$ ${Math.round(a).toLocaleString('en-GB')}`;
}

export type Problem =
  | 'problem-prices' | 'problem-shares' | 'problem-vm-size' | 'problem-host' | 'problem-fit' | 'problem-years'
  | 'problem-vms' | 'problem-saving-target';

export type ClassRow = { name: 'gold' | 'silver' | 'bronze'; cpu: number; ram: number; disk: number; vmYear: number; cheaper: number; overcommit: number };

export type TcoResult = {
  problems: Problem[];
  nums: Record<string, Num>;
  /** The annual price of the reference VM at each provider, and their average. */
  providerYear: Record<ProviderId, number>;
  vmYearReference: number;
  unit: { cpu: number; ram: number; disk: number };
  standardVmYear: number;
  threads: number; usableThreads: number; sellableThreads: number; bufferTotal: number;
  sellableMemory: number; sellableMemoryTiered: number;
  vcpuCapacity: number; fitCpu: number; fitMemory: number; fit: number; limit: 'cpu' | 'memory'; overcommitThread: number; overcommitCore: number;
  publicPerHost: number; budgetPerHost: number; investment: number; vcfCost: number; remaining: number; balance: number; spent: number;
  costYear: number; costUnit: { cpu: number; ram: number; disk: number };
  classes: ClassRow[];
  hosts: number; publicTotal: number; privateTotal: number; saving: number; savingYear: number; savingPct: number;
};

const f = (entry: string, values: Record<string, string | number>): Formula => ({ entry, values });

/** The whole calculation, step by step, as the workbook does it. */
export function computeTco(i: TcoInput): TcoResult {
  const nums: Record<string, Num> = {};
  const put = (id: string, step: number, value: number, kind: Kind, takes: string[], formula: Formula) => { nums[id] = { id, step, value, kind, takes, formula }; return value; };
  const problems: Problem[] = [];
  const bad = (p: Problem, cond: boolean) => { if (cond && !problems.includes(p)) problems.push(p); };
  const ok = (...xs: number[]) => xs.every((x) => Number.isFinite(x));

  // ---- Step 1: the public cloud price of the standard VM ----
  const prices: Record<ProviderId, { compute: number; disk: number; extras: number; plan: number }> = {
    aws: { compute: i.computeAws, disk: i.diskAws, extras: i.extrasAws, plan: i.servicePlanAws },
    azure: { compute: i.computeAzure, disk: i.diskAzure, extras: i.extrasAzure, plan: i.servicePlanAzure },
    google: { compute: i.computeGoogle, disk: i.diskGoogle, extras: i.extrasGoogle, plan: i.servicePlanGoogle },
  };
  const providerYear = {} as Record<ProviderId, number>;
  for (const id of PROVIDERS) {
    const p = prices[id];
    bad('problem-prices', !ok(p.compute, p.disk, p.extras, p.plan) || p.compute <= 0 || p.disk <= 0 || p.extras < 0 || p.plan < 0);
    const base = p.compute + p.disk * 12;
    providerYear[id] = base * (1 + p.extras / 100) + 0.1 * p.plan;
    put(`price-${id}`, 1, providerYear[id], 'usd', [], f('formula-provider-year', {
      year: usd(providerYear[id]), compute: usd(p.compute), disk: usd(p.disk), extras: dec(p.extras), plan: usd(p.plan), extrasAmount: usd(base * p.extras / 100), planShare: usd(0.1 * p.plan),
    }));
  }
  const vmYearReference = (providerYear.aws + providerYear.azure + providerYear.google) / 3;
  put('vm-year', 1, vmYearReference, 'usd', ['price-aws', 'price-azure', 'price-google'], f('formula-average', {
    average: usd(vmYearReference), aws: usd(providerYear.aws), azure: usd(providerYear.azure), google: usd(providerYear.google),
  }));
  const diskShare = 100 - i.cpuShare - i.ramShare;
  bad('problem-shares', !ok(i.cpuShare, i.ramShare) || i.cpuShare < 0 || i.ramShare < 0 || diskShare < 0);
  bad('problem-vm-size', !ok(i.vcpu, i.memoryGB, i.diskTB) || i.vcpu <= 0 || i.memoryGB <= 0 || i.diskTB <= 0);
  const unit = {
    cpu: vmYearReference * (i.cpuShare / 100) / REFERENCE_VM.vcpu,
    ram: vmYearReference * (i.ramShare / 100) / REFERENCE_VM.memoryGB,
    disk: vmYearReference * (diskShare / 100) / REFERENCE_VM.diskTB,
  };
  put('unit-cpu', 1, unit.cpu, 'usd', ['vm-year'], f('formula-unit-cpu', { unit: usd(unit.cpu), year: usd(vmYearReference), share: dec(i.cpuShare), size: REFERENCE_VM.vcpu }));
  put('unit-ram', 1, unit.ram, 'usd', ['vm-year'], f('formula-unit-ram', { unit: usd(unit.ram), year: usd(vmYearReference), share: dec(i.ramShare), size: REFERENCE_VM.memoryGB }));
  put('unit-disk', 1, unit.disk, 'usd', ['vm-year'], f('formula-unit-disk', { unit: usd(unit.disk), year: usd(vmYearReference), share: dec(diskShare), size: REFERENCE_VM.diskTB }));
  const standardVmYear = i.vcpu * unit.cpu + i.memoryGB * unit.ram + i.diskTB * unit.disk;
  put('standard-vm-year', 1, standardVmYear, 'usd', ['unit-cpu', 'unit-ram', 'unit-disk'], f('formula-standard-vm', {
    year: usd(standardVmYear), vcpu: dec(i.vcpu), cpu: usd(unit.cpu), memory: dec(i.memoryGB), ram: usd(unit.ram), disk: dec(i.diskTB), diskUnit: usd(unit.disk),
  }));

  // ---- Step 2: the sellable capacity of one host ----
  bad('problem-host', !ok(i.cores, i.memoryHostGB, i.tiering, i.hypervisorThreads, i.hypervisorGB, i.haPct, i.bufferPct) || i.cores <= 0 || i.memoryHostGB <= 0 || i.tiering < 1
    || i.hypervisorThreads < 0 || i.hypervisorGB < 0 || i.haPct < 0 || i.haPct >= 100 || i.bufferPct < 0 || i.bufferPct >= 100);
  const threads = i.cores * 2;
  put('threads', 2, threads, 'int', [], f('formula-threads', { threads: int(threads), cores: int(i.cores) }));
  const usableThreads = (threads - i.hypervisorThreads) * (1 - i.haPct / 100);
  put('usable-threads', 2, usableThreads, 'dec', ['threads'], f('formula-usable-threads', { usable: dec(usableThreads), threads: int(threads), hypervisor: int(i.hypervisorThreads), ha: dec(i.haPct) }));
  const sellableThreads = usableThreads * (1 - i.bufferPct / 100);
  put('sellable-threads', 2, sellableThreads, 'dec', ['usable-threads'], f('formula-sellable-threads', { sellable: dec(sellableThreads), usable: dec(usableThreads), buffer: dec(i.bufferPct) }));
  const bufferTotal = 1 - sellableThreads / threads;
  put('buffer-total', 2, bufferTotal, 'pct', ['sellable-threads', 'threads'], f('formula-buffer-total', { total: pct1(bufferTotal), sellable: dec(sellableThreads), threads: int(threads) }));
  const sellableMemory = i.memoryHostGB * (1 - i.haPct / 100) * (1 - i.bufferPct / 100) - i.hypervisorGB;
  put('sellable-memory', 2, sellableMemory, 'dec', [], f('formula-sellable-memory', { sellable: dec(sellableMemory), memory: int(i.memoryHostGB), ha: dec(i.haPct), buffer: dec(i.bufferPct), hypervisor: int(i.hypervisorGB) }));
  const sellableMemoryTiered = sellableMemory * i.tiering;
  put('sellable-memory-tiered', 2, sellableMemoryTiered, 'dec', ['sellable-memory'], f('formula-sellable-memory-tiered', { tiered: dec(sellableMemoryTiered), sellable: dec(sellableMemory), tiering: dec(i.tiering) }));

  // ---- Step 3: VMs per host ----
  bad('problem-host', !ok(i.overcommit) || i.overcommit <= 0);
  const vcpuCapacity = sellableThreads * i.overcommit;
  put('vcpu-capacity', 3, vcpuCapacity, 'dec', ['sellable-threads'], f('formula-vcpu-capacity', { capacity: dec(vcpuCapacity), sellable: dec(sellableThreads), overcommit: dec(i.overcommit) }));
  const fitCpu = Math.floor(vcpuCapacity / i.vcpu);
  put('fit-cpu', 3, fitCpu, 'int', ['vcpu-capacity'], f('formula-fit-cpu', { fit: int(fitCpu), capacity: dec(vcpuCapacity), size: dec(i.vcpu) }));
  const fitMemory = Math.floor(sellableMemoryTiered / i.memoryGB);
  put('fit-memory', 3, fitMemory, 'int', ['sellable-memory-tiered'], f('formula-fit-memory', { fit: int(fitMemory), capacity: dec(sellableMemoryTiered), size: dec(i.memoryGB) }));
  const fit = Math.min(fitCpu, fitMemory);
  const limit: 'cpu' | 'memory' = fitCpu <= fitMemory ? 'cpu' : 'memory';
  bad('problem-fit', !(fit >= 1));
  put('fit', 3, fit, 'int', ['fit-cpu', 'fit-memory'], f('formula-fit-min', { fit: int(fit), cpu: int(fitCpu), memory: int(fitMemory) }));
  const overcommitThread = fit * i.vcpu / (threads - i.hypervisorThreads);
  put('overcommit-actual', 3, overcommitThread, 'dec', ['fit'], f('formula-overcommit-actual', { actual: dec(overcommitThread), fit: int(fit), vcpu: dec(i.vcpu), threads: int(threads - i.hypervisorThreads), perCore: dec(overcommitThread * 2) }));

  // ---- Step 4: the budget of one host ----
  bad('problem-years', !ok(i.years) || i.years < 1);
  bad('problem-saving-target', !ok(i.savingTargetPct, i.otherPct, i.discountPct) || i.savingTargetPct < 0 || i.savingTargetPct >= 100 || i.otherPct < 0 || i.discountPct < 0 || i.discountPct >= 100);
  const publicPerHost = standardVmYear * i.years * fit;
  put('public-per-host', 4, publicPerHost, 'usd', ['standard-vm-year', 'fit'], f('formula-public-per-host', { total: usd(publicPerHost), year: usd(standardVmYear), years: int(i.years), fit: int(fit) }));
  const budgetPerHost = publicPerHost * (1 + i.otherPct / 100) * (1 - i.discountPct / 100);
  put('budget-host', 4, budgetPerHost, 'usd', ['public-per-host'], f('formula-budget-host', { budget: usd(budgetPerHost), total: usd(publicPerHost), other: dec(i.otherPct), discount: dec(i.discountPct) }));
  const investment = Math.round(budgetPerHost * (1 - i.savingTargetPct / 100) / 1000) * 1000;
  put('invest-host', 4, investment, 'usd', ['budget-host'], f('formula-invest-host', { invest: usd(investment), budget: usd(budgetPerHost), target: dec(i.savingTargetPct) }));
  const vcfCost = i.licencePaid * i.cores * i.years;
  put('vcf-cost', 4, vcfCost, 'usd', [], f('formula-vcf-cost', { cost: usd(vcfCost), paid: usd(i.licencePaid), cores: int(i.cores), years: int(i.years) }));
  const remaining = investment - vcfCost;
  put('remaining', 4, remaining, 'usd', ['invest-host', 'vcf-cost'], f('formula-remaining', { remaining: usd(remaining), invest: usd(investment), vcf: usd(vcfCost) }));
  const spent = i.server + i.network + i.admin + i.support + i.facility;
  bad('problem-prices', !ok(spent, i.licencePaid, i.licenceList) || i.server < 0 || i.network < 0 || i.admin < 0 || i.support < 0 || i.facility < 0 || i.licencePaid < 0);
  const balance = remaining - spent;
  put('balance', 4, balance, 'usd', ['remaining'], f('formula-balance', { balance: usd(balance), remaining: usd(remaining), spent: usd(spent) }));

  // ---- Step 5: unit cost and VM price ----
  const costDiskShare = 100 - i.costCpuShare - i.costRamShare;
  bad('problem-shares', !ok(i.costCpuShare, i.costRamShare) || i.costCpuShare < 0 || i.costRamShare < 0 || costDiskShare < 0);
  const costYear = investment / i.years;
  put('cost-year', 5, costYear, 'usd', ['invest-host'], f('formula-cost-year', { year: usd(costYear), invest: usd(investment), years: int(i.years) }));
  const costUnit = {
    cpu: costYear * (i.costCpuShare / 100) / sellableThreads,
    ram: costYear * (i.costRamShare / 100) / sellableMemory,
    disk: costYear * (costDiskShare / 100) / (i.diskTB * fit),
  };
  put('cost-unit-cpu', 5, costUnit.cpu, 'usd', ['cost-year', 'sellable-threads'], f('formula-cost-unit-cpu', { unit: usd(costUnit.cpu), year: usd(costYear), share: dec(i.costCpuShare), capacity: dec(sellableThreads) }));
  put('cost-unit-ram', 5, costUnit.ram, 'usd', ['cost-year', 'sellable-memory'], f('formula-cost-unit-ram', { unit: usd(costUnit.ram), year: usd(costYear), share: dec(i.costRamShare), capacity: dec(sellableMemory) }));
  put('cost-unit-disk', 5, costUnit.disk, 'usd', ['cost-year', 'fit'], f('formula-cost-unit-disk', { unit: usd(costUnit.disk), year: usd(costYear), share: dec(costDiskShare), capacity: dec(i.diskTB * fit) }));
  const mult = { gold: 2, silver: 1, bronze: 0.5 } as const;
  const overcommits = { gold: 1, silver: 2, bronze: 4 } as const;
  const classes: ClassRow[] = (['gold', 'silver', 'bronze'] as const).map((name) => {
    const cpu = costUnit.cpu * mult[name];
    const ram = costUnit.ram * mult[name];
    const disk = costUnit.disk;
    const vmYear = i.vcpu * cpu + i.memoryGB * ram + i.diskTB * disk;
    const cheaper = 1 - vmYear / standardVmYear;
    put(`price-vm-${name}`, 5, vmYear, 'usd', ['cost-unit-cpu', 'cost-unit-ram', 'cost-unit-disk'], f('formula-price-vm', { price: usd(vmYear), vcpu: dec(i.vcpu), cpu: usd(cpu), memory: dec(i.memoryGB), ram: usd(ram), disk: dec(i.diskTB), diskUnit: usd(disk) }));
    put(`cheaper-${name}`, 5, cheaper, 'pct', [`price-vm-${name}`, 'standard-vm-year'], f('formula-cheaper', { cheaper: pct1(cheaper), price: usd(vmYear), publicPrice: usd(standardVmYear) }));
    return { name, cpu, ram, disk, vmYear, cheaper, overcommit: overcommits[name] };
  });

  // ---- Step 6: your estate ----
  bad('problem-vms', !ok(i.vms) || i.vms < 1);
  const hosts = Math.ceil(i.vms / Math.max(fit, 1));
  put('hosts', 6, hosts, 'int', ['fit'], f('formula-hosts', { hosts: int(hosts), vms: int(i.vms), fit: int(fit) }));
  const publicTotal = standardVmYear * i.years * i.vms * (1 + i.otherPct / 100) * (1 - i.discountPct / 100);
  put('public-total', 6, publicTotal, 'usd', ['standard-vm-year'], f('formula-public-total', { total: usd(publicTotal), year: usd(standardVmYear), years: int(i.years), vms: int(i.vms), other: dec(i.otherPct), discount: dec(i.discountPct) }));
  const privateTotal = investment * hosts;
  put('private-total', 6, privateTotal, 'usd', ['invest-host', 'hosts'], f('formula-private-total', { total: usd(privateTotal), invest: usd(investment), hosts: int(hosts) }));
  const saving = publicTotal - privateTotal;
  put('saving-total', 6, saving, 'usd', ['public-total', 'private-total'], f('formula-saving-total', { saving: usd(saving), public: usd(publicTotal), private: usd(privateTotal) }));
  const savingYear = Math.trunc(saving / i.years / 1000) * 1000;
  put('saving-year', 6, savingYear, 'usd', ['saving-total'], f('formula-saving-year', { year: usd(savingYear), saving: usd(saving), years: int(i.years) }));
  const savingPct = saving / publicTotal;
  put('saving-pct', 6, savingPct, 'pct', ['saving-total', 'public-total'], f('formula-saving-pct', { pct: pct1(savingPct), saving: usd(saving), public: usd(publicTotal) }));

  return {
    problems, nums, providerYear, vmYearReference, unit, standardVmYear,
    threads, usableThreads, sellableThreads, bufferTotal, sellableMemory, sellableMemoryTiered,
    vcpuCapacity, fitCpu, fitMemory, fit, limit, overcommitThread, overcommitCore: overcommitThread * 2,
    publicPerHost, budgetPerHost, investment, vcfCost, remaining, balance, spent,
    costYear, costUnit, classes, hosts, publicTotal, privateTotal, saving, savingYear, savingPct,
  };
}

/** True when every number can be shown: no problem and every figure is finite. */
export const usable = (r: TcoResult): boolean => r.problems.length === 0 && Object.values(r.nums).every((n) => Number.isFinite(n.value));

/** The result as Markdown, for the copy button. */
export function tcoMarkdown(title: string, rows: { title: string; headline: string }[], source: string): string {
  return [`# ${title}`, '', ...rows.map((r) => `- ${r.title}: ${r.headline}`), '', source].join('\n');
}
