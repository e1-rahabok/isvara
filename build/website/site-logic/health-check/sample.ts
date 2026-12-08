// The sample estate, shaped exactly like an RVTools 4.x export (same tabs, same headers), so "Try the
// sample" runs the real parser and analysis rather than a canned result. Deterministic (seeded), and
// labelled as sample data wherever it is shown. Four clusters, 21 hosts, 746 VMs: prod-01 is mostly
// healthy, prod-02 is running out of datastore space and keeps old snapshots, dev-01 is overcommitted
// to the point of ballooning and swapping with HA off, edge-01 is small and clean.
import { THRESHOLDS, type Metric } from '@/site-logic/calculators/opsScore';
import type { Wording } from '@/site-logic/wording/WordingProvider';
import { METRICS, type VmReading } from './counters';
import type { Table } from './parse';

const EXPORTED = new Date(Date.UTC(2026, 9, 1, 9, 30));
const DAY = 86400000;

// mulberry32: small, fast, good enough for sample data.
function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Spec = {
  name: string; hosts: number; vms: number; coresPerHost: number; memGiB: number; cpuPct: [number, number]; memPct: [number, number];
  vcpuMix: number[]; memMix: number[]; offShare: number; balloonShare: number; swapShare: number; toolsBad: number;
  snaps: [number, number][]; consolidation: number; limits: number; ha: boolean; ac: boolean; drs: string;
  datastores: [number, number, number][]; // [capacity TiB, free %, provisioned % of capacity]
  lowDisk: number;
};
const SPECS: Spec[] = [
  { name: 'prod-01', hosts: 8, vms: 312, coresPerHost: 48, memGiB: 768, cpuPct: [38, 56], memPct: [62, 74], vcpuMix: [2, 2, 4, 4, 4, 8], memMix: [8, 16, 16, 32], offShare: 0.04, balloonShare: 0, swapShare: 0, toolsBad: 4, snaps: [[2, 6]], consolidation: 0, limits: 0, ha: true, ac: true, drs: 'fullyAutomated', datastores: [[20, 34, 92], [20, 29, 96], [20, 31, 95]], lowDisk: 0 },
  { name: 'prod-02', hosts: 6, vms: 214, coresPerHost: 40, memGiB: 768, cpuPct: [44, 61], memPct: [66, 79], vcpuMix: [2, 4, 4, 8], memMix: [16, 16, 32, 64], offShare: 0.06, balloonShare: 0, swapShare: 0, toolsBad: 6, snaps: [[9, 64], [46, 120], [97, 300], [131, 80], [212, 310]], consolidation: 3, limits: 2, ha: true, ac: true, drs: 'fullyAutomated', datastores: [[16, 7, 141], [16, 9, 133]], lowDisk: 11 },
  { name: 'dev-01', hosts: 4, vms: 180, coresPerHost: 32, memGiB: 512, cpuPct: [81, 94], memPct: [93, 98], vcpuMix: [4, 4, 8, 8, 16], memMix: [8, 16, 16, 32], offShare: 0.22, balloonShare: 0.3, swapShare: 0.12, toolsBad: 29, snaps: [[33, 20], [58, 45], [74, 12], [88, 60], [150, 25], [190, 40]], consolidation: 2, limits: 6, ha: false, ac: false, drs: 'manual', datastores: [[12, 18, 118]], lowDisk: 7 },
  { name: 'edge-01', hosts: 3, vms: 40, coresPerHost: 24, memGiB: 384, cpuPct: [21, 33], memPct: [41, 52], vcpuMix: [2, 2, 4], memMix: [4, 8, 8], offShare: 0, balloonShare: 0, swapShare: 0, toolsBad: 0, snaps: [], consolidation: 0, limits: 0, ha: true, ac: true, drs: 'fullyAutomated', datastores: [[6, 46, 70]], lowDisk: 0 },
];
/** The sample's size, for the copy that offers it. */
export const SAMPLE_SIZE = { clusters: SPECS.length, hosts: SPECS.reduce((a, s) => a + s.hosts, 0), vms: SPECS.reduce((a, s) => a + s.vms, 0) };
const ROLES = ['app', 'web', 'db', 'api', 'svc', 'batch', 'ci-runner', 'build'];

export function sampleTables(wording: Wording): Table[] {
  const dcName = wording('health-check', 'sample-datacenter');
  const windows = wording('health-check', 'sample-os-windows');
  const r = rng(746);
  const pick = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  const between = (lo: number, hi: number) => lo + r() * (hi - lo);

  const vInfo: unknown[][] = [['VM', 'Powerstate', 'Template', 'Connection state', 'Heartbeat', 'Consolidation Needed', 'CPUs', 'Memory', 'Provisioned MiB', 'In Use MiB', 'HW version', 'Datacenter', 'Cluster', 'Host', 'OS according to the VMware Tools']];
  const vCPU: unknown[][] = [['VM', 'Powerstate', 'CPUs', 'Reservation', 'Limit', 'Cluster', 'Host']];
  const vMemory: unknown[][] = [['VM', 'Powerstate', 'Size MiB', 'Consumed', 'Active', 'Ballooned', 'Swapped', 'Reservation', 'Limit', 'Cluster', 'Host']];
  const vTools: unknown[][] = [['VM', 'Powerstate', 'Template', 'VM Version', 'Tools', 'Tools Version', 'Required Version', 'Upgradeable', 'Cluster']];
  const vPartition: unknown[][] = [['VM', 'Powerstate', 'Disk', 'Capacity MiB', 'Consumed MiB', 'Free MiB', 'Free %', 'Cluster']];
  const vSnapshot: unknown[][] = [['VM', 'Powerstate', 'Name', 'Description', 'Date / time', 'Filename', 'Size MiB (vmsn)', 'Size MiB (total)', 'Quiesced', 'State', 'Cluster', 'Host']];
  const vHost: unknown[][] = [['Host', 'Datacenter', 'Cluster', 'Config status', 'in Maintenance Mode', 'CPU Model', 'Speed', '# CPU', 'Cores per CPU', '# Cores', 'CPU usage %', '# Memory', 'Memory usage %', '# VMs', '# vCPUs', 'vCPUs per Core', 'vRAM', 'VM Memory Swapped', 'VM Memory Ballooned', 'ESX Version']];
  const vCluster: unknown[][] = [['Name', 'Config status', 'OverallStatus', 'NumHosts', 'numEffectiveHosts', 'TotalCpu', 'NumCpuCores', 'NumCpuThreads', 'TotalMemory', 'HA enabled', 'Failover Level', 'AdmissionControlEnabled', 'DRS enabled', 'DRS default VM behavior']];
  const vDatastore: unknown[][] = [['Name', 'Config status', 'Accessible', 'Type', '# VMs', 'Capacity MiB', 'Provisioned MiB', 'In Use MiB', 'Free MiB', 'Free %', 'Hosts', 'Cluster name']];

  for (const s of SPECS) {
    const hosts = Array.from({ length: s.hosts }, (_, i) => `esx-${s.name}-${String(i + 1).padStart(2, '0')}`);
    const perHost = hosts.map(() => ({ vms: 0, vcpus: 0, vram: 0, balloon: 0, swap: 0 }));
    const off = Math.round(s.vms * s.offShare);
    const snapsLeft = [...s.snaps];
    let cons = s.consolidation, lim = s.limits, toolsBad = s.toolsBad, lowDisk = s.lowDisk;
    for (let i = 0; i < s.vms; i++) {
      const role = pick(ROLES);
      const name = `vm-${s.name.replace('-', '')}-${role}-${String(i + 1).padStart(3, '0')}`;
      const hi = i % s.hosts;
      const host = hosts[hi];
      const on = i >= off;
      const cpus = pick(s.vcpuMix);
      const memGiB = pick(s.memMix);
      const mem = memGiB * 1024;
      const prov = Math.round(between(60, 400)) * 1024;
      const used = Math.round(prov * between(0.35, 0.85));
      const hw = pick(['vmx-19', 'vmx-19', 'vmx-20', 'vmx-17']);
      const os = pick([windows, wording('health-check', 'sample-os-rhel'), wording('health-check', 'sample-os-ubuntu')]);
      const consolidation = on && cons > 0 ? (cons--, true) : false;
      vInfo.push([name, on ? 'poweredOn' : 'poweredOff', 'False', 'connected', on ? 'green' : 'gray', consolidation ? 'True' : 'False', cpus, mem, prov, used, hw, dcName, s.name, host, on ? os : '']);
      const cpuLimit = on && lim > 0 ? (lim--, cpus * 1000) : -1;
      vCPU.push([name, on ? 'poweredOn' : 'poweredOff', cpus, 0, cpuLimit, s.name, host]);
      const balloon = on && r() < s.balloonShare ? Math.round(mem * between(0.05, 0.25)) : 0;
      const swap = on && balloon && r() < s.swapShare / Math.max(s.balloonShare, 0.01) ? Math.round(mem * between(0.01, 0.08)) : 0;
      const consumed = on ? Math.round(mem * between(0.6, 0.97)) : 0;
      vMemory.push([name, on ? 'poweredOn' : 'poweredOff', mem, consumed, on ? Math.round(consumed * between(0.15, 0.55)) : 0, balloon, swap, 0, -1, s.name, host]);
      const tools = !on ? 'toolsNotRunning' : toolsBad > 0 ? (toolsBad--, pick(['toolsOld', 'toolsOld', 'toolsNotRunning', 'toolsNotInstalled'])) : 'toolsOk';
      vTools.push([name, on ? 'poweredOn' : 'poweredOff', 'False', hw, tools, tools === 'toolsNotInstalled' ? '0' : tools === 'toolsOld' ? '11365' : '12352', '12352', tools === 'toolsOld' ? 'True' : 'False', s.name]);
      if (on) {
        const cap = Math.round(between(60, 200)) * 1024;
        const freePct = lowDisk > 0 && r() < 0.3 ? (lowDisk--, between(2, 9)) : between(18, 70);
        const free = Math.round(cap * (freePct / 100));
        vPartition.push([name, 'poweredOn', role === 'db' ? '/var/lib/data' : os === windows ? 'C:\\' : '/', cap, cap - free, free, Math.round(freePct * 10) / 10, s.name]);
        perHost[hi].vms++; perHost[hi].vcpus += cpus; perHost[hi].vram += mem; perHost[hi].balloon += balloon; perHost[hi].swap += swap;
      }
      if (on && snapsLeft.length && i % 17 === 5) {
        const [days, gib] = snapsLeft.shift()!;
        vSnapshot.push([name, 'poweredOn', days > 60 ? wording('health-check', 'sample-snapshot-old') : wording('health-check', 'sample-snapshot-recent'), '', new Date(EXPORTED.getTime() - days * DAY), `[ds-${s.name}-01] ${name}/${name}-Snapshot1.vmsn`, 10, gib * 1024, 'False', 'poweredOn', s.name, host]);
      }
    }
    hosts.forEach((h, i) => {
      const p = perHost[i];
      vHost.push([h, dcName, s.name, 'green', 'False', s.coresPerHost >= 40 ? wording('health-check', 'sample-cpu-intel') : wording('health-check', 'sample-cpu-amd'), 2600, 2, s.coresPerHost / 2, s.coresPerHost, Math.round(between(...s.cpuPct)), s.memGiB * 1024, Math.round(between(...s.memPct)), p.vms, p.vcpus, Math.round((p.vcpus / s.coresPerHost) * 100) / 100, p.vram, p.swap, p.balloon, wording('health-check', 'sample-esxi')]);
    });
    vCluster.push([s.name, 'green', s.ha ? 'green' : 'yellow', s.hosts, s.hosts, s.hosts * s.coresPerHost * 2600, s.hosts * s.coresPerHost, s.hosts * s.coresPerHost * 2, s.hosts * s.memGiB * 1073741824, s.ha ? 'True' : 'False', s.ha ? 1 : 0, s.ac ? 'True' : 'False', s.drs !== 'manual' ? 'True' : 'False', s.drs]);
    s.datastores.forEach(([tib, freePct, provPct], i) => {
      const cap = tib * 1024 * 1024;
      const free = Math.round(cap * (freePct / 100));
      vDatastore.push([`ds-${s.name}-${String(i + 1).padStart(2, '0')}`, freePct < 10 ? 'yellow' : 'green', 'True', 'VMFS', Math.round(s.vms / s.datastores.length), cap, Math.round(cap * (provPct / 100)), cap - free, free, freePct, hosts.join(', '), s.name]);
    });
  }

  return [
    { name: 'vInfo', rows: vInfo }, { name: 'vCPU', rows: vCPU }, { name: 'vMemory', rows: vMemory }, { name: 'vPartition', rows: vPartition },
    { name: 'vSnapshot', rows: vSnapshot }, { name: 'vTools', rows: vTools }, { name: 'vHost', rows: vHost }, { name: 'vCluster', rows: vCluster },
    { name: 'vDatastore', rows: vDatastore },
    { name: 'vMetaData', rows: [['RVTools major version', 'RVTools version', 'xlsx creation datetime', 'Server'], ['4', '4.6.1', EXPORTED, wording('health-check', 'sample-vcenter')]] },
  ];
}

// The sample's four contention counters per powered-on VM, as a VCF Operations view would export
// them, telling the same story as its inventory: dev-01's overcommit shows as CPU ready and its
// swapping VMs as memory latency; prod-02's full datastores as disk latency on its databases, with a
// couple of web VMs dropping packets; prod-01 a little over on CPU ready; edge-01 clean.
// [the worst VM's reading, how many VMs are over the threshold, the VMs it lands on first]
type Story = Record<Metric, [peak: number, over: number, prefer: string]>;
const STORY: Record<string, Story> = {
  'prod-01': { cpu_ready: [3.1, 28, 'app'], mem_latency: [0.4, 0, ''], disk_latency: [9, 0, 'db'], dropped_packets: [0, 0, ''] },
  'prod-02': { cpu_ready: [1.4, 0, ''], mem_latency: [0.2, 0, ''], disk_latency: [38, 14, 'db'], dropped_packets: [3, 2, 'web'] },
  'dev-01': { cpu_ready: [7.8, 74, 'ci-runner'], mem_latency: [2.9, 22, 'swap'], disk_latency: [12, 9, 'build'], dropped_packets: [0, 0, ''] },
  'edge-01': { cpu_ready: [0.6, 0, ''], mem_latency: [0, 0, ''], disk_latency: [4, 0, ''], dropped_packets: [0, 0, ''] },
};

export function sampleReadings(wording: Wording): VmReading[] {
  const r = rng(4);
  const tables = sampleTables(wording);
  const rows = (t: string) => tables.find((x) => x.name === t)!.rows.slice(1) as unknown[][];
  const swapping = new Set(rows('vMemory').filter((m) => Number(m[6]) > 0).map((m) => String(m[0])));
  const vms = rows('vInfo').filter((v) => v[1] === 'poweredOn').map((v) => ({ vm: String(v[0]), cluster: String(v[12]), host: String(v[13]) }));
  const round = (m: Metric, v: number) => (m === 'disk_latency' || m === 'dropped_packets' ? Math.round(v) : Math.round(v * 10) / 10);
  const out = vms.map((v) => ({ ...v, cpu_ready: 0, mem_latency: 0, disk_latency: 0, dropped_packets: 0 }));
  for (const [cluster, story] of Object.entries(STORY)) {
    const mine = out.filter((v) => v.cluster === cluster);
    for (const m of METRICS) {
      const [peak, over, prefer] = story[m];
      const limit = THRESHOLDS[m].limit;
      // Everyone else sits under both the threshold and the peak; packets are 0 unless over.
      const cap = Math.min(peak, limit) * 0.85;
      for (const v of mine) v[m] = m === 'dropped_packets' ? 0 : round(m, cap * (m === 'mem_latency' ? (r() < 0.6 ? 0 : r()) : 0.15 + r() * 0.85));
      const first = (v: { vm: string }) => (prefer === 'swap' ? swapping.has(v.vm) : prefer && v.vm.includes(`-${prefer}-`)) ? 0 : 1;
      const shuffle = new Map(mine.map((v) => [v, r()]));
      const order = mine.slice().sort((a, b) => first(a) - first(b) || shuffle.get(a)! - shuffle.get(b)!);
      if (!peak) continue;
      order[0][m] = peak;
      for (const v of order.slice(1, over)) v[m] = round(m, Math.max(limit + (m === 'dropped_packets' ? 1 : 0.1), limit + (peak - limit) * r()));
    }
  }
  return out;
}
