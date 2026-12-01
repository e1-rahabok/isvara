// An anonymised copy of an export, for sharing a real estate without its names: the parsed inventory
// written back out as an RVTools-shaped workbook (the same tabs, each field under its canonical
// header), with every VM, host, cluster, datacenter, vCenter and datastore renamed consistently. Only
// the columns the health check reads are written, so IP addresses, annotations, folders and custom
// attributes never leave the browser. Dropping the copy back on the health check gives the same
// scores, because nothing the analysis measures is changed. A cluster named for a class of service
// ("gold-01") keeps the class word, since grading reads it.
import { FIELDS, type Tab } from './schema';
import type { Inventory, Table } from './parse';
import { classFromName } from './analyse';

/** One consistent pseudonym per original value (case-insensitive), numbered in order of first use. */
function namer(prefix: string, width: number) {
  const seen = new Map<string, string>();
  return (v: string) => {
    if (!v) return '';
    const k = v.toLowerCase();
    if (!seen.has(k)) seen.set(k, `${prefix}-${String(seen.size + 1).padStart(width, '0')}`);
    return seen.get(k)!;
  };
}

type Field<T extends Tab> = keyof (typeof FIELDS)[T];
/** A table whose header row is each field's canonical name (the first alias the schema lists). */
function table<T extends Tab>(tab: T, fields: Field<T>[], rows: unknown[][]): Table {
  const spec = FIELDS[tab] as Record<string, readonly string[]>;
  return { name: tab, rows: [fields.map((f) => spec[f as string][0]), ...rows] };
}
const yes = (b: boolean | null) => (b == null ? '' : b ? 'True' : 'False');
const n = (v: number | null) => (v == null ? '' : v);

export function anonymisedTables(inv: Inventory): Table[] {
  const server = namer('vcenter', 1), dc = namer('datacenter', 1), host = namer('host', 3), vm = namer('vm', 4);
  const ds = namer('datastore', 2), snap = namer('snapshot', 3), uuid = namer('uuid', 6);
  // The guest-disk check leaves swap partitions out by name, so a swap disk keeps the word.
  const plainDisk = namer('disk', 2), swapDisk = namer('swap', 2);
  const disk = (d: string) => (/swap/i.test(d) ? swapDisk(d) : plainDisk(d));
  const plain = namer('cluster', 2);
  const cluster = (c: string) => {
    if (!c) return '';
    const svc = classFromName(c);
    return svc ? `${svc}-${plain(c)}` : plain(c);
  };
  const at = (x: { server: string; datacenter: string }) => [server(x.server), dc(x.datacenter)];
  const has = (t: Tab) => inv.tabs.includes(t);
  const out: Table[] = [];

  out.push(table('vInfo', ['server', 'datacenter', 'vm', 'uuid', 'power', 'template', 'connection', 'heartbeat', 'consolidation', 'cpus', 'memMiB', 'provisionedMiB', 'inUseMiB', 'hwVersion', 'cluster', 'host', 'os'],
    inv.vms.map((v) => [...at(v), vm(v.name), uuid(v.uuid), v.poweredOn ? 'poweredOn' : 'poweredOff', yes(v.template), v.connection, v.heartbeat, yes(v.consolidationNeeded),
      v.cpus, v.memMiB, v.provisionedMiB, v.inUseMiB, v.hwVersion, cluster(v.cluster), host(v.host), v.os])));
  // -1 is RVTools' "unlimited"; the parser reads it back as no limit.
  if (has('vCPU')) out.push(table('vCPU', ['server', 'datacenter', 'vm', 'uuid', 'cpus', 'limit', 'cluster', 'host'],
    inv.vms.map((v) => [...at(v), vm(v.name), uuid(v.uuid), v.cpus, v.cpuLimitMHz ?? -1, cluster(v.cluster), host(v.host)])));
  if (has('vMemory')) out.push(table('vMemory', ['server', 'datacenter', 'vm', 'uuid', 'sizeMiB', 'consumed', 'active', 'ballooned', 'swapped', 'compressed', 'reservation', 'limit', 'cluster', 'host'],
    inv.vms.map((v) => [...at(v), vm(v.name), uuid(v.uuid), v.memMiB, n(v.consumedMiB), n(v.activeMiB), n(v.balloonedMiB), n(v.swappedMiB), n(v.compressedMiB),
      n(v.memReservationMiB), v.memLimitMiB ?? -1, cluster(v.cluster), host(v.host)])));
  if (has('vTools')) out.push(table('vTools', ['server', 'datacenter', 'vm', 'uuid', 'host', 'power', 'template', 'tools', 'upgradeable', 'cluster'],
    inv.vms.map((v) => [...at(v), vm(v.name), uuid(v.uuid), host(v.host), v.poweredOn ? 'poweredOn' : 'poweredOff', yes(v.template), v.tools ?? '', yes(v.toolsUpgradeable), cluster(v.cluster)])));
  if (has('vHost')) out.push(table('vHost', ['server', 'datacenter', 'host', 'cluster', 'maintenance', 'connection', 'cpuModel', 'coresPerSocket', 'htActive', 'cores', 'cpuUsagePct', 'memMiB', 'memUsagePct', 'vms', 'vcpus', 'vcpusPerCore', 'vramMiB', 'vmBallooned', 'vmSwapped', 'esxVersion'],
    inv.hosts.map((h) => [...at(h), host(h.name), cluster(h.cluster), yes(h.maintenance), h.connection, h.cpuModel, n(h.coresPerSocket), yes(h.htActive), h.cores, n(h.cpuUsagePct),
      h.memMiB, n(h.memUsagePct), n(h.vms), n(h.vcpus), n(h.vcpusPerCore), n(h.vramMiB), n(h.vmBalloonedMiB), n(h.vmSwappedMiB), h.esxVersion])));
  if (has('vCluster')) out.push(table('vCluster', ['server', 'datacenter', 'cluster', 'hosts', 'effectiveHosts', 'haEnabled', 'admissionControl', 'failoverLevel', 'drsEnabled', 'drsBehaviour', 'overallStatus'],
    inv.clusters.map((c) => [...at(c), cluster(c.name), n(c.hosts), n(c.effectiveHosts), yes(c.haEnabled), yes(c.admissionControl), n(c.failoverLevel), yes(c.drsEnabled), c.drsBehaviour, c.overallStatus])));
  if (has('vDatastore')) out.push(table('vDatastore', ['server', 'datacenter', 'name', 'type', 'accessible', 'capacityMiB', 'provisionedMiB', 'freeMiB', 'freePct', 'hosts', 'cluster'],
    inv.datastores.map((d) => [...at(d), ds(d.name), d.type, yes(d.accessible), d.capacityMiB, n(d.provisionedMiB), n(d.freeMiB), n(d.freePct), d.hosts.map(host).join(', '), cluster(d.cluster)])));
  if (has('vSnapshot')) out.push(table('vSnapshot', ['server', 'datacenter', 'vm', 'name', 'date', 'sizeMiB', 'cluster'],
    inv.snapshots.map((s) => [...at(s), vm(s.vm), snap(`${s.vm}|${s.name}`), s.date ?? '', n(s.sizeMiB), cluster(s.cluster)])));
  if (has('vPartition')) out.push(table('vPartition', ['server', 'datacenter', 'vm', 'disk', 'capacityMiB', 'freeMiB', 'freePct', 'cluster'],
    inv.partitions.map((p) => [...at(p), vm(p.vm), disk(p.disk), n(p.capacityMiB), n(p.freeMiB), n(p.freePct), cluster(p.cluster)])));
  // Health messages carry file paths and names: keep only whether RVTools flagged a zombie file.
  if (has('vHealth')) out.push(table('vHealth', ['name', 'message', 'type'],
    inv.health.map((h) => (/zombie|orphan/i.test(h.message) || /zombie|orphan/i.test(h.type) ? ['', 'Possibly a zombie file', 'Zombie'] : ['', 'Message removed', h.type]))));
  const servers = inv.servers.length ? inv.servers : [''];
  out.push(table('vMetaData', ['version', 'created', 'server'], servers.map((s) => [inv.rvtoolsVersion ?? '', inv.exportedAt ?? '', server(s)])));
  return out;
}

/** The note at the front of the anonymised workbook. */
export const ANONYMISED_NOTE = [
  ['Anonymised by the Isvara health check (isvara.io/health-check)'],
  ['Every VM, host, cluster, datacenter, vCenter, datastore, snapshot and disk name is replaced; the same original always gets the same replacement.'],
  ['Only the columns the health check reads are kept: no IP addresses, DNS names, annotations, folders, paths or custom attributes.'],
  ['Drop this workbook on the health check to get the same scores as the original.'],
];
