// The fleet view from VCF Operations: an agent reads the estate from VCF Operations (its own VCF
// Operations MCP server or the suite-api, with its own credentials) and hands it to the MCP server's
// fleet_view tool, which turns it into what an RVTools export would have held, one set of tables per
// vCenter. The same tables feed both engines: the health check (site-logic/health-check/parse + analyse, with the
// four counters as contention readings) and Fleet Console (/fleet), so a VCF Operations estate opens
// there just as an RVTools export does. The data reaches the browser in a link's fragment when it fits
// (never sent to or kept by the server), else as the same JSON saved to a file and dropped on /fleet.
// Untrusted either way, so parseFleet is strict. Pure: no I/O.
import type { Wording } from '@/site-logic/wording/WordingProvider';
import type { VmReading } from './counters';
import type { Table } from './parse';

export type FleetVm = {
  name: string; vcenter?: string; datacenter?: string; cluster?: string; host?: string;
  powered_on?: boolean; template?: boolean; vcpus?: number; memory_gb?: number; provisioned_gb?: number; used_gb?: number;
  guest_os?: string; hw_version?: string;
  cpu_ready?: number; mem_latency?: number; disk_latency?: number; dropped_packets?: number;
};
export type FleetHost = {
  name: string; vcenter?: string; datacenter?: string; cluster?: string;
  cpu_model?: string; cpu_mhz?: number; sockets?: number; cores?: number; ht_active?: boolean; memory_gb?: number;
  cpu_usage_pct?: number; memory_usage_pct?: number; esxi_version?: string; esxi_build?: string; vendor?: string; model?: string; maintenance?: boolean;
};
export type FleetCluster = {
  name: string; vcenter?: string; datacenter?: string;
  ha_enabled?: boolean; admission_control?: boolean; failover_level?: number; drs_enabled?: boolean; drs_behaviour?: string;
};
export type FleetDatastore = {
  name: string; vcenter?: string; datacenter?: string; cluster?: string; type?: string;
  capacity_gb?: number; free_gb?: number; provisioned_gb?: number; hosts?: string[];
};
export type FleetVcenter = { name: string; version?: string; build?: string };
export type FleetInput = {
  vcenters?: FleetVcenter[]; clusters?: FleetCluster[]; hosts?: FleetHost[]; vms: FleetVm[]; datastores?: FleetDatastore[];
  period?: string; source?: string; at?: string;
};

export const FLEET_PREFIX = '#fleet=';
/** The longest link the tool hands out: the agent repeats it to the reader, so it has to stay small. */
export const FLEET_LINK_MAX = 32000;
export const FLEET_LIMITS = { vms: 20000, hosts: 3000, clusters: 1000, datastores: 5000, vcenters: 50 } as const;

// ---- validation (a link or a dropped file is anyone's input) ----------------------------------------
const str = (v: unknown, max = 200) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);
const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : undefined);
const yes = (v: unknown) => (typeof v === 'boolean' ? v : undefined);
const list = (v: unknown, cap: number) => (Array.isArray(v) ? v.slice(0, cap) : []);
const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {});
const where = (o: Record<string, unknown>) => ({ vcenter: str(o.vcenter), datacenter: str(o.datacenter), cluster: str(o.cluster) });

/** A fleet payload, typed and bounded; anything unreadable is dropped, never guessed. */
export function parseFleet(json: unknown, wording: Wording): FleetInput {
  const o = obj(json);
  const vms: FleetVm[] = list(o.vms, FLEET_LIMITS.vms).map(obj).flatMap((v) => {
    const name = str(v.name);
    return name ? [{
      name, ...where(v), host: str(v.host), powered_on: yes(v.powered_on), template: yes(v.template),
      vcpus: num(v.vcpus), memory_gb: num(v.memory_gb), provisioned_gb: num(v.provisioned_gb), used_gb: num(v.used_gb),
      guest_os: str(v.guest_os), hw_version: str(v.hw_version, 40),
      cpu_ready: num(v.cpu_ready), mem_latency: num(v.mem_latency), disk_latency: num(v.disk_latency), dropped_packets: num(v.dropped_packets),
    }] : [];
  });
  if (!vms.length) throw new Error(wording('health-check', 'fleet-no-vms'));
  const hosts: FleetHost[] = list(o.hosts, FLEET_LIMITS.hosts).map(obj).flatMap((h) => {
    const name = str(h.name);
    return name ? [{
      name, ...where(h), cpu_model: str(h.cpu_model), cpu_mhz: num(h.cpu_mhz), sockets: num(h.sockets), cores: num(h.cores), ht_active: yes(h.ht_active),
      memory_gb: num(h.memory_gb), cpu_usage_pct: num(h.cpu_usage_pct), memory_usage_pct: num(h.memory_usage_pct),
      esxi_version: str(h.esxi_version, 40), esxi_build: str(h.esxi_build, 40), vendor: str(h.vendor), model: str(h.model), maintenance: yes(h.maintenance),
    }] : [];
  });
  const clusters: FleetCluster[] = list(o.clusters, FLEET_LIMITS.clusters).map(obj).flatMap((c) => {
    const name = str(c.name);
    return name ? [{
      name, vcenter: str(c.vcenter), datacenter: str(c.datacenter), ha_enabled: yes(c.ha_enabled), admission_control: yes(c.admission_control),
      failover_level: num(c.failover_level), drs_enabled: yes(c.drs_enabled), drs_behaviour: str(c.drs_behaviour, 40),
    }] : [];
  });
  const datastores: FleetDatastore[] = list(o.datastores, FLEET_LIMITS.datastores).map(obj).flatMap((d) => {
    const name = str(d.name);
    return name ? [{
      name, ...where(d), type: str(d.type, 40), capacity_gb: num(d.capacity_gb), free_gb: num(d.free_gb), provisioned_gb: num(d.provisioned_gb),
      hosts: list(d.hosts, 200).map((x) => str(x)).filter((x): x is string => !!x),
    }] : [];
  });
  const vcenters: FleetVcenter[] = list(o.vcenters, FLEET_LIMITS.vcenters).map(obj).flatMap((v) => {
    const name = str(v.name);
    return name ? [{ name, version: str(v.version, 40), build: str(v.build, 40) }] : [];
  });
  const at = str(o.at, 40);
  return { vms, hosts, clusters, datastores, vcenters, period: str(o.period, 80), source: str(o.source, 80), at: at && Number.isFinite(Date.parse(at)) ? at : undefined };
}

// ---- the RVTools-shaped tables -----------------------------------------------------------------------
const MiB = (gb: number | undefined) => (gb == null ? '' : Math.round(gb * 1024));
const tf = (b: boolean | undefined) => (b == null ? '' : b ? 'True' : 'False');
const cell = (v: unknown) => (v == null ? '' : v);
const stamp = (iso: string) => iso.slice(0, 19).replace('T', ' ');

export type FleetExport = {
  /** The vCenter, and the name the export goes by in Fleet Console's register. */
  vcenter: string; file: string;
  /** Fleet Console's raw format ({cols, rows} per tab) and the health check's (Table[]). */
  raw: { meta: { sourceFile: string; server: string }; sheets: Record<string, { cols: string[]; rows: unknown[][] }> };
  tables: Table[];
  /** The four counters of this vCenter's VMs, as the health check's contention readings. */
  readings: VmReading[];
};

/** One export per vCenter, in both engines' shapes. Rows that name no vCenter belong to the only one
 *  given, or to one named after the source. */
export function fleetExports(input: FleetInput, wording: Wording): FleetExport[] {
  const at = input.at ?? new Date().toISOString();
  const source = input.source || wording('health-check', 'default-source');
  const fallback = input.vcenters?.length === 1 ? input.vcenters[0].name : wording('health-check', 'fleet-default-vcenter');
  const vcOf = (x: { vcenter?: string }) => x.vcenter || fallback;
  const names = [...new Set([...(input.vcenters ?? []).map((v) => v.name), ...input.vms.map(vcOf), ...(input.hosts ?? []).map(vcOf), ...(input.clusters ?? []).map(vcOf), ...(input.datastores ?? []).map(vcOf)])];
  const nan = (v: number | undefined) => (v == null ? NaN : v);

  return names.map((vc) => {
    const mine = <T extends { vcenter?: string }>(xs: T[] | undefined) => (xs ?? []).filter((x) => vcOf(x) === vc);
    const vms = mine(input.vms), hosts = mine(input.hosts), clusters = mine(input.clusters), datastores = mine(input.datastores);
    const info = input.vcenters?.find((v) => v.name === vc);
    const on = (v: FleetVm) => v.powered_on !== false && !v.template;
    // A host's or cluster's datacenter, where the inventory says it, for rows that leave it out.
    const dcOfCluster = new Map<string, string>();
    for (const c of clusters) if (c.datacenter && !dcOfCluster.has(c.name)) dcOfCluster.set(c.name, c.datacenter);
    for (const x of [...hosts, ...vms]) if (x.cluster && x.datacenter && !dcOfCluster.has(x.cluster)) dcOfCluster.set(x.cluster, x.datacenter);
    const dc = (x: { datacenter?: string; cluster?: string }) => x.datacenter || (x.cluster ? dcOfCluster.get(x.cluster) : '') || '';

    const product = wording('health-check', 'fleet-vcenter-product');
    const sheets: FleetExport['raw']['sheets'] = {};
    sheets.vSource = { cols: ['Name', 'Version', 'Build', 'Fullname', 'Product name'], rows: [[vc, cell(info?.version), cell(info?.build), product, product]] };
    sheets.vMetaData = { cols: ['Server', 'xlsx creation datetime', 'RVTools version'], rows: [[vc, stamp(at), source]] };
    sheets.vInfo = {
      cols: ['VM', 'Powerstate', 'Template', 'CPUs', 'Memory', 'Provisioned MiB', 'In Use MiB', 'OS according to the VMware Tools', 'HW version', 'Host', 'Cluster', 'Datacenter', 'VI SDK Server'],
      rows: vms.map((v) => [v.name, v.powered_on === false ? 'poweredOff' : 'poweredOn', tf(v.template ?? false), cell(v.vcpus), MiB(v.memory_gb), MiB(v.provisioned_gb), MiB(v.used_gb), cell(v.guest_os), cell(v.hw_version), cell(v.host), cell(v.cluster), dc(v), vc]),
    };
    if (hosts.length) {
      sheets.vHost = {
        cols: ['Host', 'Datacenter', 'Cluster', 'ESX Version', 'CPU Model', 'Speed', '# CPU', 'Cores per CPU', '# Cores', 'HT Active', 'CPU usage %', '# Memory', 'Memory usage %', '# VMs', '# vCPUs', 'vCPUs per Core', 'vRAM', 'Vendor', 'Model', 'in Maintenance Mode', 'VI SDK Server'],
        rows: hosts.map((h) => {
          const here = vms.filter((v) => v.host === h.name && on(v));
          const vcpus = here.reduce((a, v) => a + (v.vcpus ?? 0), 0);
          const version = h.esxi_version ?? '', build = h.esxi_build ?? '';
          const esx = !version ? '' : build ? wording('health-check', 'fleet-esxi-version-build', { version, build }) : wording('health-check', 'fleet-esxi-version', { version });
          return [h.name, dc(h), cell(h.cluster), esx, cell(h.cpu_model), cell(h.cpu_mhz), cell(h.sockets), h.cores && h.sockets ? Math.round(h.cores / h.sockets) : '', cell(h.cores),
            tf(h.ht_active), cell(h.cpu_usage_pct), MiB(h.memory_gb), cell(h.memory_usage_pct), vms.filter((v) => v.host === h.name).length, vcpus,
            h.cores ? Math.round((vcpus / h.cores) * 100) / 100 : '', here.reduce((a, v) => a + Number(MiB(v.memory_gb) || 0), 0), cell(h.vendor), cell(h.model), tf(h.maintenance ?? false), vc];
        }),
      };
    }
    if (clusters.length) {
      sheets.vCluster = {
        cols: ['Name', 'Datacenter', 'NumHosts', 'numEffectiveHosts', 'NumCpuCores', 'TotalMemory', 'HA enabled', 'Failover Level', 'AdmissionControlEnabled', 'DRS enabled', 'DRS default VM behavior', 'VI SDK Server'],
        rows: clusters.map((c) => {
          const hs = hosts.filter((h) => h.cluster === c.name);
          const up = hs.filter((h) => !h.maintenance);
          return [c.name, c.datacenter || dcOfCluster.get(c.name) || '', hs.length || '', up.length || '', hs.reduce((a, h) => a + (h.cores ?? 0), 0) || '', hs.reduce((a, h) => a + (h.memory_gb ?? 0), 0) * 1024 ** 3 || '',
            tf(c.ha_enabled), cell(c.failover_level), tf(c.admission_control), tf(c.drs_enabled), cell(c.drs_behaviour), vc];
        }),
      };
    }
    if (datastores.length) {
      sheets.vDatastore = {
        cols: ['Name', 'Type', 'Accessible', 'Capacity MiB', 'Provisioned MiB', 'In Use MiB', 'Free MiB', 'Free %', '# Hosts', 'Hosts', 'Cluster name', 'Datacenter', 'VI SDK Server'],
        rows: datastores.map((d) => {
          const used = d.capacity_gb != null && d.free_gb != null ? Math.max(0, d.capacity_gb - d.free_gb) : undefined;
          const freePct = d.capacity_gb && d.free_gb != null ? Math.round((d.free_gb / d.capacity_gb) * 1000) / 10 : '';
          return [d.name, cell(d.type), 'True', MiB(d.capacity_gb), MiB(d.provisioned_gb), MiB(used), MiB(d.free_gb), freePct, d.hosts?.length || '', (d.hosts ?? []).join(', '), cell(d.cluster), dc(d), vc];
        }),
      };
    }
    const file = wording('health-check', 'fleet-file-name', { vcenter: vc, source });
    const tables: Table[] = Object.entries(sheets).map(([name, s]) => ({ name, rows: [s.cols, ...s.rows], server: vc }));
    const readings: VmReading[] = vms
      .filter((v) => [v.cpu_ready, v.mem_latency, v.disk_latency, v.dropped_packets].some((x) => x != null))
      .map((v) => ({ vm: v.name, cluster: v.cluster ?? '', host: v.host ?? '', cpu_ready: nan(v.cpu_ready), mem_latency: nan(v.mem_latency), disk_latency: nan(v.disk_latency), dropped_packets: nan(v.dropped_packets) }));
    return { vcenter: vc, file, raw: { meta: { sourceFile: file, server: vc }, sheets }, tables, readings };
  });
}
