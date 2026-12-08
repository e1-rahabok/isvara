// Tables (from an RVTools .xlsx/.xls workbook or its per-tab .csv exports) into one typed inventory.
// Pure: no file APIs, no React. The browser loader (user-interface/health-check/readFiles.ts) turns files
// into `Table`s; everything after that is here and in analyse.ts, so it can be tested in Node.
//
// Every record carries its vCenter (RVTools' "VI SDK Server") and datacenter: cluster names repeat
// across vCenters and datacenters ("Cluster01" everywhere), so analyse.ts keys clusters by all three.
import type { Wording } from '@/site-logic/wording/WordingProvider';
import { FIELDS, NEEDED, norm, tabFromHeaders, tabFromName, type Tab } from './schema';

/** One sheet or CSV file: a name (sheet or file name) and its rows, the first being the header.
 *  `server` is the vCenter the file came from when the file itself says (a workbook's vMetaData),
 *  used for tabs that lack the VI SDK Server column. */
export type Table = { name: string; rows: unknown[][]; server?: string };

type Where = { server: string; datacenter: string };
export type Vm = Where & {
  name: string; uuid: string; cluster: string; host: string; poweredOn: boolean; template: boolean;
  cpus: number; memMiB: number; provisionedMiB: number; inUseMiB: number; hwVersion: string; os: string;
  consolidationNeeded: boolean; connection: string; heartbeat: string;
  // vCPU / vMemory (absent when those tabs are not in the export)
  cpuLimitMHz: number | null; memLimitMiB: number | null; memReservationMiB: number | null;
  consumedMiB: number | null; activeMiB: number | null; balloonedMiB: number | null; swappedMiB: number | null; compressedMiB: number | null;
  // vTools
  tools: string | null; toolsUpgradeable: boolean | null;
};
export type Host = Where & {
  name: string; cluster: string; maintenance: boolean; connection: string; cpuModel: string; esxVersion: string;
  cores: number; coresPerSocket: number | null; htActive: boolean | null; memMiB: number; cpuUsagePct: number | null; memUsagePct: number | null;
  vms: number | null; vcpus: number | null; vcpusPerCore: number | null; vramMiB: number | null;
  vmBalloonedMiB: number | null; vmSwappedMiB: number | null;
};
export type ClusterCfg = Where & {
  name: string; hosts: number | null; effectiveHosts: number | null; haEnabled: boolean | null; admissionControl: boolean | null;
  failoverLevel: number | null; drsEnabled: boolean | null; drsBehaviour: string; overallStatus: string;
};
export type Datastore = Where & {
  name: string; type: string; accessible: boolean; capacityMiB: number; provisionedMiB: number | null; freeMiB: number | null;
  freePct: number | null; cluster: string; hosts: string[];
};
export type Snapshot = Where & { vm: string; name: string; date: Date | null; sizeMiB: number | null; cluster: string };
export type Partition = Where & { vm: string; disk: string; capacityMiB: number | null; freeMiB: number | null; freePct: number | null; cluster: string };
export type HealthMsg = { name: string; message: string; type: string };

export type Inventory = {
  vms: Vm[]; hosts: Host[]; clusters: ClusterCfg[]; datastores: Datastore[]; snapshots: Snapshot[];
  partitions: Partition[]; health: HealthMsg[];
  /** Tabs the export carried (and so which checks can run). */
  tabs: Tab[];
  /** When the export was taken (vMetaData), else null: snapshot ages are measured from it. */
  exportedAt: Date | null;
  rvtoolsVersion: string | null;
  /** The vCenters in the export (one per file, or several when exports are combined). */
  servers: string[];
  /** Things worth telling the reader: unrecognised files, tabs missing a needed column, ... Ids and values; noteText writes them. */
  notes: Note[];
};

/** A thing worth telling the reader, as an id of the wording file and its values. The engine runs in a worker, so it
 *  carries no words: the main thread writes each note with noteText. */
export type Note =
  | { id: 'note-missing-column'; values: { tab: string; columns: string } }
  | { id: 'note-no-tab'; values: { names: string } };

export function noteText(wording: Wording, note: Note): string {
  if (note.id === 'note-no-tab') {
    const { names } = note.values;
    return wording('health-check', 'note-no-tab', { names });
  }
  const { tab, columns } = note.values;
  return wording('health-check', 'note-missing-column', { tab, columns });
}

type Notes = Map<string, Note>;
const addNote = (notes: Notes, note: Note) => notes.set(JSON.stringify(note), note);

// ---- value parsing ---------------------------------------------------------------------------------
const str = (v: unknown) => (v == null ? '' : v instanceof Date ? v.toISOString() : String(v).trim());
/** Numbers as RVTools writes them: 1024, "1,024", "1.024" (European thousands), "12.5", "12,5". */
export function num(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  let s = str(v).replace(/\s|%/g, '');
  if (!s) return null;
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  else if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d+,\d+$/.test(s)) s = s.replace(',', '.');
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
export function bool(v: unknown): boolean | null {
  if (typeof v === 'boolean') return v;
  const s = str(v).toLowerCase();
  if (['true', 'yes', '1', 'enabled', 'on'].includes(s)) return true;
  if (['false', 'no', '0', 'disabled', 'off'].includes(s)) return false;
  return null;
}
/** Dates: real Date cells (xlsx/xls), ISO strings, "yyyy/mm/dd hh:mm[:ss]", and d/m/y or m/d/y
 *  (read as day-first when the first number cannot be a month, month-first otherwise, as RVTools'
 *  US-locale default writes them). */
export function date(v: unknown, dayFirst?: boolean): Date | null {
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? null : v;
  if (typeof v === 'number' && v > 20000 && v < 80000) return new Date(Math.round((v - 25569) * 86400000)); // Excel serial
  const s = str(v);
  if (!s) return null;
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) return mk(+m[1], +m[2], +m[3], m[4], m[5], m[6], s);
  m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (m) {
    const a = +m[1], b = +m[2];
    const [d, mo] = (dayFirst ?? a > 12) ? [a, b] : [b, a];
    return mk(+m[3], mo, d, m[4], m[5], m[6], s);
  }
  const t = Date.parse(s);
  return Number.isNaN(t) ? null : new Date(t);
}
/** Whether an export's d/m/y-or-m/d/y dates are day-first. One machine wrote them all, so the
 *  order is decided once, from any date whose first number cannot be a month (day-first) or whose
 *  second cannot (month-first); undefined when no date settles it, and each is then read alone. */
export function dayFirstOf(values: unknown[]): boolean | undefined {
  for (const v of values) {
    const m = str(v).match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
    if (!m) continue;
    if (+m[1] > 12) return true;
    if (+m[2] > 12) return false;
  }
  return undefined;
}
function mk(y: number, mo: number, d: number, h: string | undefined, mi: string | undefined, se: string | undefined, raw: string) {
  let hh = h ? +h : 0;
  if (/pm$/i.test(raw) && hh < 12) hh += 12;
  if (/am$/i.test(raw) && hh === 12) hh = 0;
  const dt = new Date(Date.UTC(y, mo - 1, d, hh, mi ? +mi : 0, se ? +se : 0));
  return Number.isNaN(dt.getTime()) || mo < 1 || mo > 12 || d < 1 || d > 31 ? null : dt;
}

// ---- tables -> records ------------------------------------------------------------------------------
type Picked<T extends Tab> = Record<keyof (typeof FIELDS)[T], unknown>;
/** Read one table as records of the tab's fields, finding the header row (RVTools puts it first,
 *  but a hand-edited CSV may carry a title line) and each field's column by its aliases. Each table
 *  is read under its own header, so two exports with different column orders combine correctly. */
function records<T extends Tab>(tab: T, table: Table, notes: Notes): Picked<T>[] {
  const rows = table.rows;
  const spec = FIELDS[tab] as Record<string, readonly string[]>;
  const want = Object.values(spec).flat().map(norm);
  let h = 0;
  for (let i = 0; i < Math.min(rows.length, 5); i++) {
    if ((rows[i] ?? []).filter((c) => want.includes(norm(c))).length >= 2) { h = i; break; }
  }
  const header = (rows[h] ?? []).map(norm);
  const col: Record<string, number> = {};
  for (const [field, aliases] of Object.entries(spec)) {
    const idx = aliases.map((a) => header.indexOf(norm(a))).find((i) => i >= 0);
    col[field] = idx ?? -1;
  }
  const out: Picked<T>[] = [];
  for (const r of rows.slice(h + 1)) {
    if (!r || r.every((c) => str(c) === '')) continue;
    const rec = {} as Record<string, unknown>;
    for (const f of Object.keys(spec)) rec[f] = col[f] >= 0 ? r[col[f]] : undefined;
    if ('server' in spec && !str(rec.server) && table.server) rec.server = table.server;
    out.push(rec as Picked<T>);
  }
  const missing = (NEEDED[tab] ?? []).filter((f) => col[f] < 0);
  if (missing.length && out.length) addNote(notes, { id: 'note-missing-column', values: { tab, columns: missing.map((f) => (spec[f] ?? [f])[0]).join(', ') } });
  return out;
}

/** Recognise each table's tab (by sheet/file name, else by its headers) and keep the ones the
 *  engine reads, grouped by tab (a tab may come from several files). */
export function classify(tables: Table[], notes: Notes = new Map()): Map<Tab, Table[]> {
  const byTab = new Map<Tab, Table[]>();
  for (const t of tables) {
    const header = t.rows.find((r) => r && r.some((c) => str(c) !== '')) ?? [];
    const tab = tabFromName(t.name) ?? tabFromHeaders(header);
    if (!tab) continue;
    byTab.set(tab, [...(byTab.get(tab) ?? []), t]);
  }
  if (!byTab.size && tables.length) addNote(notes, { id: 'note-no-tab', values: { names: tables.map((t) => t.name).join(', ') } });
  return byTab;
}

const isOn = (p: unknown) => /on/i.test(str(p)) && !/off/i.test(str(p));
const key = (s: string) => s.toLowerCase();
const where = (r: { server?: unknown; datacenter?: unknown }): Where => ({ server: str(r.server), datacenter: str(r.datacenter) });

export function parseInventory(tables: Table[]): Inventory {
  const notes: Notes = new Map();
  const byTab = classify(tables, notes);
  const get = <T extends Tab>(t: T) => (byTab.get(t) ?? []).flatMap((table) => records(t, table, notes));

  const info = get('vInfo');
  // The per-VM tabs join to vInfo by the VM's UUID when both carry it, else by name and host, else
  // by name alone: VM names repeat across clusters and vCenters, so a name-only join would mix them.
  type Row = { vm: unknown; uuid?: unknown; host?: unknown };
  function joiner<R extends Row>(rows: R[]) {
    const byUuid = new Map<string, R>(), byNameHost = new Map<string, R>(), byName = new Map<string, R>();
    for (const r of rows) {
      const n = key(str(r.vm));
      if (str(r.uuid)) byUuid.set(key(str(r.uuid)), r);
      if (str(r.host)) byNameHost.set(n + '|' + key(str(r.host)), r);
      if (!byName.has(n)) byName.set(n, r);
    }
    return (vm: Row) => (str(vm.uuid) && byUuid.get(key(str(vm.uuid)))) || byNameHost.get(key(str(vm.vm)) + '|' + key(str(vm.host))) || byName.get(key(str(vm.vm)));
  }
  const cpu = joiner(get('vCPU'));
  const mem = joiner(get('vMemory'));
  const tools = joiner(get('vTools'));

  const vms: Vm[] = info.filter((r) => str(r.vm)).map((r) => {
    const c = cpu(r), m = mem(r), t = tools(r);
    const limit = (v: unknown) => { const n = num(v); return n == null || n < 0 ? null : n; }; // -1 = unlimited
    return {
      ...where(r), name: str(r.vm), uuid: str(r.uuid),
      cluster: str(r.cluster) || str(c?.cluster) || str(m?.cluster), host: str(r.host),
      poweredOn: isOn(r.power), template: bool(r.template) === true, cpus: num(r.cpus) ?? num(c?.cpus) ?? 0,
      memMiB: num(r.memMiB) ?? num(m?.sizeMiB) ?? 0, provisionedMiB: num(r.provisionedMiB) ?? 0, inUseMiB: num(r.inUseMiB) ?? 0,
      hwVersion: str(r.hwVersion), os: str(r.os), consolidationNeeded: bool(r.consolidation) === true,
      connection: str(r.connection), heartbeat: str(r.heartbeat),
      cpuLimitMHz: c ? limit(c.limit) : null, memLimitMiB: m ? limit(m.limit) : null, memReservationMiB: m ? num(m.reservation) : null,
      consumedMiB: m ? num(m.consumed) : null, activeMiB: m ? num(m.active) : null,
      balloonedMiB: m ? num(m.ballooned) : null, swappedMiB: m ? num(m.swapped) : null, compressedMiB: m ? num(m.compressed) : null,
      tools: t ? str(t.tools) || null : null, toolsUpgradeable: t ? bool(t.upgradeable) : null,
    };
  });

  const hosts: Host[] = get('vHost').filter((r) => str(r.host)).map((r) => ({
    ...where(r), name: str(r.host), cluster: str(r.cluster), maintenance: bool(r.maintenance) === true, connection: str(r.connection),
    cpuModel: str(r.cpuModel), esxVersion: str(r.esxVersion),
    cores: num(r.cores) ?? 0, coresPerSocket: num(r.coresPerSocket), htActive: bool(r.htActive), memMiB: num(r.memMiB) ?? 0, cpuUsagePct: num(r.cpuUsagePct), memUsagePct: num(r.memUsagePct),
    vms: num(r.vms), vcpus: num(r.vcpus), vcpusPerCore: num(r.vcpusPerCore), vramMiB: num(r.vramMiB),
    vmBalloonedMiB: num(r.vmBallooned), vmSwappedMiB: num(r.vmSwapped),
  }));

  const clusters: ClusterCfg[] = get('vCluster').filter((r) => str(r.cluster)).map((r) => ({
    ...where(r), name: str(r.cluster), hosts: num(r.hosts), effectiveHosts: num(r.effectiveHosts), haEnabled: bool(r.haEnabled),
    admissionControl: bool(r.admissionControl), failoverLevel: num(r.failoverLevel), drsEnabled: bool(r.drsEnabled),
    drsBehaviour: str(r.drsBehaviour), overallStatus: str(r.overallStatus),
  }));

  // A host's cluster, for datastores that name only their hosts (older RVTools).
  const hostCluster = new Map(hosts.map((h) => [key(h.name), h.cluster]));
  const datastores: Datastore[] = get('vDatastore').filter((r) => str(r.name)).map((r) => {
    const hostList = str(r.hosts).split(/[,;]\s*/).filter(Boolean);
    const viaHosts = [...new Set(hostList.map((h) => hostCluster.get(key(h))).filter(Boolean))] as string[];
    const cap = num(r.capacityMiB) ?? 0;
    const free = num(r.freeMiB);
    return {
      ...where(r), name: str(r.name), type: str(r.type), accessible: bool(r.accessible) !== false, capacityMiB: cap,
      provisionedMiB: num(r.provisionedMiB), freeMiB: free, freePct: num(r.freePct) ?? (free != null && cap > 0 ? (free / cap) * 100 : null),
      cluster: str(r.cluster) || (viaHosts.length === 1 ? viaHosts[0] : ''), hosts: hostList,
    };
  });

  const metas = get('vMetaData');
  const dayFirst = dayFirstOf([...get('vSnapshot').map((r) => r.date), ...metas.map((m) => m.created)]);
  const snapshots: Snapshot[] = get('vSnapshot').filter((r) => str(r.vm)).map((r) => ({
    ...where(r), vm: str(r.vm), name: str(r.name), date: date(r.date, dayFirst), sizeMiB: num(r.sizeMiB), cluster: str(r.cluster),
  }));
  const partitions: Partition[] = get('vPartition').filter((r) => str(r.vm)).map((r) => {
    const cap = num(r.capacityMiB), free = num(r.freeMiB);
    return {
      ...where(r), vm: str(r.vm), disk: str(r.disk), capacityMiB: cap, freeMiB: free,
      freePct: num(r.freePct) ?? (cap && free != null ? (free / cap) * 100 : null), cluster: str(r.cluster),
    };
  });
  const health: HealthMsg[] = get('vHealth').filter((r) => str(r.message)).map((r) => ({ name: str(r.name), message: str(r.message), type: str(r.type) }));

  const exported = metas.map((m) => date(m.created, dayFirst)).filter((d): d is Date => d != null);
  const servers = [...new Set([...metas.map((m) => str(m.server)), ...vms.map((v) => v.server), ...hosts.map((h) => h.server)].filter(Boolean))];
  return {
    vms, hosts, clusters, datastores, snapshots, partitions, health,
    tabs: [...byTab.keys()],
    // Several exports combined: measure ages from the latest.
    exportedAt: exported.length ? new Date(Math.max(...exported.map((d) => d.getTime()))) : null,
    rvtoolsVersion: metas.length ? str(metas[0].version) || null : null,
    servers, notes: [...notes.values()],
  };
}
