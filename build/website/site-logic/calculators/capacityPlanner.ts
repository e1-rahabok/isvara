// Capacity Planner: the pure maths behind /tools/capacity-planner (R-TOOL-002). It follows Agent E2's planning calculator
// (agent-e2, harness/capacity_calculator.py; method in sp5-framework/capacity/class-of-service-planning). The module holds
// no ratio, size or overhead of its own: every default is a row of Agent E2's capacity catalog, read through
// catalog-numbers.json (scripts/gen-tool-numbers.mjs) or through the rows a caller hands in.
import catalogNumbers from './catalog-numbers.json';

export const CLASSES = ['Gold', 'Silver', 'Bronze'];
const KEYS = ['gold', 'silver', 'bronze'] as const;

/** A row of the catalog as the tools read it. */
export type CatalogRow = { value: number; unit?: string; kb?: string };
export type CatalogRows = Record<string, CatalogRow>;

/** The knowledge file the planner rests on, linked from the page. */
export const KNOWLEDGE = { id: 'sp5-framework/capacity/class-of-service-planning', title: 'Class of service planning (Agent E2)' };

/** Planned consumption in the three-way band: 90 to 110% is the target. */
export function consumptionBand(c: number): 'green' | 'amber' | 'red' {
  if (!Number.isFinite(c)) return 'red'; // NaN/Infinity (e.g. a zero overcommit) is never healthy
  if (c > 1.1) return 'red';
  if (c < 0.9) return 'amber';
  return 'green';
}

export type CapacityInput = {
  // The ESXi host
  cores: number; /** Threads of one core: 2 with Hyper-Threading. */ threadsPerCore: number; cpuSpeed: number; memoryGB: number; hypCpu: number; sysRes: number; hypMem: number; /** Cushion set aside by the planner, in percent of the total physical CPU and of the total physical memory. */ bufCpu: number; bufMem: number;
  /** Hosts in the cluster and how many of them are kept for HA. */
  hosts: number; haHosts: number;
  /** GB of memory per vCPU in a planning VM. */
  ramPerVcpu: number;
  // Per class, Gold / Silver / Bronze
  cpuOC: number[]; memOC: number[]; vcpu: number[]; cpuRes: number[]; memRes: number[]; cpuPeak: number[]; memPeak: number[];
  /** VM mix: how many of each class. */
  counts: number[];
};

function row(rows: CatalogRows, id: string): number {
  const r = rows[id];
  if (!r || !Number.isFinite(r.value)) throw new Error(`the catalog has no row ${id}`);
  return r.value;
}

/** The defaults of the planner from the catalog's rows `planning-*`. */
export function planningDefaults(rows: CatalogRows): CapacityInput {
  const per = (p: string) => KEYS.map((k) => row(rows, `planning-${k}-${p}`));
  return {
    cores: 64, threadsPerCore: 2, cpuSpeed: 2.5, memoryGB: 768, // the example host the rows name ("a 64-core host", "a 768 GB host")
    hypCpu: row(rows, 'planning-hypervisor-threads'), hypMem: row(rows, 'planning-hypervisor-memory-gb'),
    sysRes: row(rows, 'planning-system-reservation-ghz'),
    bufCpu: 0, bufMem: 0, // percent; no catalog row: the planner sets the cushion
    hosts: 1, haHosts: 0,
    ramPerVcpu: row(rows, 'planning-gb-per-vcpu'),
    cpuOC: per('cpu-overcommit'), memOC: per('memory-overcommit'), vcpu: per('vcpu'),
    cpuRes: per('cpu-reservation'), memRes: per('memory-reservation'),
    cpuPeak: per('cpu-concurrent-peak'), memPeak: per('memory-concurrent-peak'),
    counts: [6, 4, 2],
  };
}

/** The catalog rows as cut from the export at the pinned commit. */
export const CATALOG_ROWS: CatalogRows = catalogNumbers.rows;
export const CATALOG_COMMIT: string = catalogNumbers.commit;
export const DEFAULTS: CapacityInput = planningDefaults(CATALOG_ROWS);

export type ConsKey = 'allocCpu' | 'allocMem' | 'resCpu' | 'resMem' | 'utilCpu' | 'utilMem';
const MODEL_KEYS: ConsKey[] = ['allocCpu', 'allocMem', 'resCpu', 'resMem', 'utilCpu', 'utilMem'];

/** What one ESXi host offers after the hypervisor takes its share. HA is not taken off here: it is applied to the cluster. */
function supply(i: CapacityInput) {
  const threads = i.cores * i.threadsPerCore;
  // Usable = total physical - hypervisor - buffer. The CPU buffer, in percent, applies to the threads and to the GHz.
  const ghz = i.cores * i.cpuSpeed;
  const bufThreads = threads * i.bufCpu / 100, bufGhz = ghz * i.bufCpu / 100, bufGB = i.memoryGB * i.bufMem / 100;
  return { threads, cpuThreads: threads - i.hypCpu - bufThreads, reservableGhz: ghz - i.sysRes - bufGhz, dram: i.memoryGB - i.hypMem - bufGB };
}

export function computeCapacity(i: CapacityInput) {
  const s = supply(i);
  const mem = i.vcpu.map((v) => v * i.ramPerVcpu);
  const carrying = i.hosts - i.haHosts;
  const bOC = i.cpuOC[2];
  const bMem = i.memOC[2];

  // Per class: what one VM asks of each model.
  const allocCpu = i.cpuOC.map((o) => o * s.cpuThreads); // vCPU the host sells in this class
  const allocMem = i.memOC.map((o) => s.dram * o);
  const resCpu = i.vcpu.map((c, k) => c * i.cpuRes[k] * i.cpuSpeed); // GHz reserved per VM
  const resMem = mem.map((m, k) => m * i.memRes[k]);
  const utilCpuSz = i.vcpu.map((c, k) => c * i.cpuPeak[k]);
  const utilMemSz = mem.map((m, k) => m * i.memPeak[k]);

  const sum = (f: (k: number) => number) => i.counts.reduce((a, _c, k) => a + f(k), 0);
  const cap = { allocCpu: bOC * s.cpuThreads * carrying, allocMem: s.dram * bMem * carrying, resCpu: s.reservableGhz * carrying, resMem: s.dram * carrying, utilCpu: s.cpuThreads * carrying, utilMem: s.dram * carrying };
  // Mixed classes are compared in the allocation model by dividing each class's demand by its overcommit and scaling to Bronze.
  const term: Record<ConsKey, (k: number) => number> = {
    allocCpu: (k) => i.counts[k] * i.vcpu[k] * bOC / i.cpuOC[k],
    allocMem: (k) => i.counts[k] * mem[k] * bMem / i.memOC[k],
    resCpu: (k) => i.counts[k] * resCpu[k],
    resMem: (k) => i.counts[k] * resMem[k],
    utilCpu: (k) => i.counts[k] * utilCpuSz[k],
    utilMem: (k) => i.counts[k] * utilMemSz[k],
  };
  const cons = Object.fromEntries(MODEL_KEYS.map((m) => [m, sum(term[m]) / cap[m]])) as Record<ConsKey, number>;
  const parts = Object.fromEntries(MODEL_KEYS.map((m) => [m, { classes: i.counts.map((_c, k) => term[m](k) / cap[m]), overhead: 0 }])) as Record<ConsKey, { classes: number[]; overhead: number }>;
  const binding = Math.max(...Object.values(cons));
  const bindingKey = (Object.entries(cons).find(([, v]) => v === binding) || ['', 0])[0];

  const totalVMs = i.counts.reduce((a, b) => a + b, 0);
  const fitMix = binding > 0 ? totalVMs / binding : 0;

  return {
    threads: s.threads, usableCpuUtil: s.cpuThreads, maxCpuRes: s.reservableGhz, usableMem: s.dram,
    allocCpu, allocMem, configCpu: i.vcpu, configMem: mem, resCpu, resMem, utilCpuSz, utilMemSz,
    totalVMs, totalVcpu: i.counts.reduce((a, c, k) => a + c * i.vcpu[k], 0), totalVram: i.counts.reduce((a, c, k) => a + c * mem[k], 0),
    cons, parts, binding, bindingKey, fitMix,
    /** VMs of this mix that fit, rounded down: a VM is whole. */
    fitWhole: Math.floor(fitMix + 1e-9),
  };
}

export type CapacityResult = ReturnType<typeof computeCapacity>;

/** How many VMs of one class fit on one host: the six numbers and the one that binds. */
export function fitPerClass(i: CapacityInput) {
  const s = supply(i);
  return CLASSES.map((name, k) => {
    const mem = i.vcpu[k] * i.ramPerVcpu;
    const six: Record<ConsKey, number> = {
      allocCpu: i.cpuOC[k] * s.cpuThreads / i.vcpu[k],
      allocMem: s.dram * i.memOC[k] / mem,
      resCpu: s.reservableGhz / (i.vcpu[k] * i.cpuRes[k] * i.cpuSpeed),
      resMem: s.dram / (mem * i.memRes[k]),
      utilCpu: s.cpuThreads / (i.vcpu[k] * i.cpuPeak[k]),
      utilMem: s.dram / (mem * i.memPeak[k]),
    };
    const key = MODEL_KEYS.reduce((a, m) => (six[m] < six[a] ? m : a), MODEL_KEYS[0]);
    return { name, six, key, exact: six[key], fit: Math.floor(six[key] + 1e-9) };
  });
}

/** 'allocCpu' -> 'Allocation CPU', 'resMem' -> 'Reservation memory'. */
export const bindingLabel = (key: string) =>
  key.replace('alloc', 'Allocation ').replace('res', 'Reservation ').replace('util', 'Utilisation ').replace('Cpu', 'CPU').replace('Mem', 'memory');

/** The six planned-consumption numbers. */
export const consumptionRows = (m: CapacityResult): { label: string; cpu: number; mem: number }[] => [
  { label: 'Allocation', cpu: m.cons.allocCpu, mem: m.cons.allocMem },
  { label: 'Reservation', cpu: m.cons.resCpu, mem: m.cons.resMem },
  { label: 'Utilisation', cpu: m.cons.utilCpu, mem: m.cons.utilMem },
];

/** The question handed to Ask. */
export const capacitySeed = (inp: CapacityInput, m: CapacityResult) =>
  `My ESXi host has ${inp.cores} cores at ${inp.cpuSpeed} GHz and ${inp.memoryGB} GB of RAM. A mix of ${inp.counts[0]} Gold, ${inp.counts[1]} Silver and ${inp.counts[2]} Bronze VMs plans ${Math.round(m.cons.allocCpu * 100)}% / ${Math.round(m.cons.allocMem * 100)}% CPU / memory on the allocation model, ${Math.round(m.cons.resCpu * 100)}% / ${Math.round(m.cons.resMem * 100)}% on reservation and ${Math.round(m.cons.utilCpu * 100)}% / ${Math.round(m.cons.utilMem * 100)}% on utilisation${m.bindingKey ? `, so ${bindingLabel(m.bindingKey)} is the binding constraint` : ''}. Is this a good balance between cost and performance, and what should I change?`;

/** The result as Markdown, for "Copy as Markdown" (R-TOOL-009). */
export function capacityMarkdown(inp: CapacityInput, m: CapacityResult): string {
  const rows = consumptionRows(m).map((r) => `| ${r.label} | ${(r.cpu * 100).toFixed(1)}% | ${(r.mem * 100).toFixed(1)}% |`).join('\n');
  return `# Capacity plan\n\nHost: ${inp.cores} cores at ${inp.cpuSpeed} GHz, ${inp.memoryGB} GB. Mix: ${inp.counts[0]} Gold, ${inp.counts[1]} Silver, ${inp.counts[2]} Bronze.\n\n| Model | CPU | Memory |\n|---|---|---|\n${rows}\n\nBinding: ${m.bindingKey ? bindingLabel(m.bindingKey) : 'none'} at ${(m.binding * 100).toFixed(1)}%. About ${m.fitMix.toFixed(2)} VMs of this mix fit before 100% (${m.fitWhole} whole).\n\nNumbers: Agent E2 capacity catalog at commit ${CATALOG_COMMIT.slice(0, 7)}. Source: ${KNOWLEDGE.id}.\n`;
}
