// Capacity Planner: the pure maths behind /tools/capacity-planner. Kept apart from the layout
// (user-interface/tools) and free of React, so the maths can be reused (an MCP tool, a test) without
// dragging the UI along. A faithful port of the guide's "Capacity Planning worksheet.xlsx": the
// defaults reproduce the workbook's cached values, so do not change a formula without re-checking
// it against the spreadsheet.

export const CLASSES = ['Gold', 'Silver', 'Bronze'];

/** The worksheet itself, offered as a download (served by app/api/download/[slug]). */
export const WORKSHEET = { slug: 'capacity-planner', href: '/api/download/capacity-planner', name: 'Capacity Planning worksheet', note: 'XLSX' };

/** Planned consumption in the worksheet's three-way band: 90 to 110% is the target. */
export function consumptionBand(c: number): 'green' | 'amber' | 'red' {
  if (!Number.isFinite(c)) return 'red'; // NaN/Infinity (e.g. a zero overcommit) is never healthy
  if (c > 1.1) return 'red';
  if (c < 0.9) return 'amber';
  return 'green';
}

export type CapacityInput = {
  // Provider: the ESXi host
  cores: number; cpuSpeed: number; memoryGB: number; hypCpu: number; sysRes: number; hypMem: number; memTier: number;
  /** Per class, Gold / Silver / Bronze. */
  cpuOC: number[]; memOC: number[];
  // Consumer: VM sizing
  ramPerVcpu: number; bronzeCpu: number; cpuUtil: number; memUtil: number; goldCpuRes: number; goldMemRes: number;
  /** VM mix: how many of each class on this host. */
  counts: number[];
  // Cost
  pubCpu: number; pubRam: number; privateCost: number; hosts: number;
};

/** The worksheet's default values. */
export const DEFAULTS: CapacityInput = {
  cores: 64, cpuSpeed: 2.5, memoryGB: 768, hypCpu: 14, sysRes: 10, hypMem: 64, memTier: 0,
  cpuOC: [1, 2, 3], memOC: [1, 1.2, 1.4],
  ramPerVcpu: 4, bronzeCpu: 4, cpuUtil: 0.5, memUtil: 0.85, goldCpuRes: 0.5, goldMemRes: 1,
  counts: [6, 4, 2],
  pubCpu: 171, pubRam: 43, privateCost: 165000, hosts: 10,
};

export type ConsKey = 'allocCpu' | 'allocMem' | 'resCpu' | 'resMem' | 'utilCpu' | 'utilMem';

export function computeCapacity({
  cores, cpuSpeed, memoryGB, hypCpu, sysRes, hypMem, memTier, cpuOC, memOC,
  ramPerVcpu, bronzeCpu, cpuUtil, memUtil, goldCpuRes, goldMemRes, counts, pubCpu, pubRam, privateCost, hosts,
}: CapacityInput) {
  const threads = cores * 2;
  const usableCpuUtil = threads - hypCpu; // 114
  const maxCpuRes = cpuSpeed * cores - sysRes; // 150
  const dram = memoryGB - hypMem; // 704
  const usableMem = dram + memTier; // 704
  const bronzeCpuOC = cpuOC[2];
  const bronzeMemOC = memOC[2];
  const allocCpu = cpuOC.map((o) => o * usableCpuUtil); // [114,228,342]
  const allocMem = memOC.map((o) => dram * o + memTier); // [704,844.8,985.6]
  const cpuMult = cpuOC.map((o) => bronzeCpuOC / o); // [3,1.5,1]
  const memMult = memOC.map((o) => bronzeMemOC / o); // [1.4,1.167,1]

  const configCpu = [bronzeCpu * 4, bronzeCpu * 2, bronzeCpu]; // [16,8,4]
  const configMem = configCpu.map((c) => c * ramPerVcpu); // [64,32,16]
  const cpuResPct = [goldCpuRes, goldCpuRes / 2, goldCpuRes / 4]; // [.5,.25,.125]
  const memResPct = [goldMemRes, goldMemRes / 2, goldMemRes / 4]; // [1,.5,.25]
  const resCpu = configCpu.map((c, i) => c * cpuResPct[i] * cpuSpeed); // [20,5,1.25]
  const resMem = configMem.map((c, i) => c * memResPct[i]); // [64,16,4]
  const utilCpuSz = configCpu.map((c) => c * cpuUtil);
  const utilMemSz = configMem.map((c) => c * memUtil);

  const totalVMs = counts.reduce((a, b) => a + b, 0);
  const totalVcpu = counts.reduce((a, c, i) => a + c * configCpu[i], 0);
  const totalVram = counts.reduce((a, c, i) => a + c * configMem[i], 0);

  const sum = (f: (i: number) => number) => counts.reduce((a, _c, i) => a + f(i), 0);
  // Each model's per-class term and its capacity. `cons` sums the terms exactly as the worksheet
  // does; `parts` splits the same terms by class for the stacked bars.
  const term: Record<ConsKey, (i: number) => number> = {
    allocCpu: (i) => counts[i] * configCpu[i] * cpuMult[i],
    allocMem: (i) => counts[i] * configMem[i] * memMult[i],
    resCpu: (i) => counts[i] * resCpu[i],
    resMem: (i) => counts[i] * resMem[i],
    utilCpu: (i) => counts[i] * configCpu[i] * cpuUtil,
    utilMem: (i) => counts[i] * configMem[i] * memUtil,
  };
  const capacity: Record<ConsKey, number> = {
    allocCpu: usableCpuUtil * bronzeCpuOC,
    allocMem: dram * bronzeMemOC + memTier,
    resCpu: maxCpuRes,
    resMem: usableMem,
    utilCpu: usableCpuUtil,
    utilMem: usableMem,
  };
  /** The fixed load each model adds on top of the VMs (the utilisation model counts the hypervisor). */
  const overhead: Record<ConsKey, number> = { allocCpu: 0, allocMem: 0, resCpu: 0, resMem: 0, utilCpu: hypCpu, utilMem: hypMem };
  const cons: Record<ConsKey, number> = {
    allocCpu: sum(term.allocCpu) / capacity.allocCpu,
    allocMem: sum(term.allocMem) / capacity.allocMem,
    resCpu: sum(term.resCpu) / capacity.resCpu,
    resMem: sum(term.resMem) / capacity.resMem,
    utilCpu: (sum(term.utilCpu) + hypCpu) / capacity.utilCpu,
    utilMem: (sum(term.utilMem) + hypMem) / capacity.utilMem,
  };
  const parts = Object.fromEntries(
    (Object.keys(term) as ConsKey[]).map((k) => [k, { classes: counts.map((_c, i) => term[k](i) / capacity[k]), overhead: overhead[k] / capacity[k] }]),
  ) as Record<ConsKey, { classes: number[]; overhead: number }>;
  const binding = Math.max(...Object.values(cons));
  const bindingKey = (Object.entries(cons).find(([, v]) => v === binding) || ['', 0])[0];

  // Cost comparison (5-year)
  const pubAnnual = counts.reduce((a, c, i) => a + c * (configCpu[i] * pubCpu + configMem[i] * pubRam), 0);
  const pub5yr = pubAnnual * 5;
  // Excel ROUNDDOWN(x,-3) truncates toward zero (Math.trunc), not toward -Infinity.
  const savings = Math.trunc((pub5yr - privateCost) / 1000) * 1000;

  return {
    threads, usableCpuUtil, maxCpuRes, usableMem, allocCpu, allocMem, configCpu, configMem,
    resCpu, resMem, utilCpuSz, utilMemSz, totalVMs, totalVcpu, totalVram, cons, parts, binding, bindingKey,
    pubAnnual, pub5yr, savings, fitMix: binding > 0 ? totalVMs / binding : 0,
    /** Capacity reserved for HA: one host of the cluster. */
    haFrac: hosts > 0 ? 1 / hosts : NaN,
  };
}

export type CapacityResult = ReturnType<typeof computeCapacity>;

/** 'allocCpu' -> 'Allocation CPU', 'resMem' -> 'Reservation memory'. */
export const bindingLabel = (key: string) =>
  key.replace('alloc', 'Allocation ').replace('res', 'Reservation ').replace('util', 'Utilisation ').replace('Cpu', 'CPU').replace('Mem', 'memory');

/** The six planned-consumption numbers, as the worksheet lays them out. */
export const consumptionRows = (m: CapacityResult): { label: string; cpu: number; mem: number }[] => [
  { label: 'Allocation', cpu: m.cons.allocCpu, mem: m.cons.allocMem },
  { label: 'Reservation', cpu: m.cons.resCpu, mem: m.cons.resMem },
  { label: 'Utilisation', cpu: m.cons.utilCpu, mem: m.cons.utilMem },
];

/** The question handed to Ask. */
export const capacitySeed = (inp: CapacityInput, m: CapacityResult) =>
  `My ESXi host has ${inp.cores} cores at ${inp.cpuSpeed} GHz and ${inp.memoryGB} GB of RAM. A mix of ${inp.counts[0]} Gold, ${inp.counts[1]} Silver and ${inp.counts[2]} Bronze VMs plans ${Math.round(m.cons.allocCpu * 100)}% / ${Math.round(m.cons.allocMem * 100)}% CPU / memory on the allocation model, ${Math.round(m.cons.resCpu * 100)}% / ${Math.round(m.cons.resMem * 100)}% on reservation and ${Math.round(m.cons.utilCpu * 100)}% / ${Math.round(m.cons.utilMem * 100)}% on utilisation${m.bindingKey ? `, so ${bindingLabel(m.bindingKey)} is the binding constraint` : ''}. Is this a good balance between cost and performance, and what should I change?`;
