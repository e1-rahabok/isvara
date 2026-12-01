// What the RVTools engine reads: the tabs, and for each tab the fields it needs with every header
// name RVTools has used for them across versions (MB became MiB in 4.x; a few columns were renamed).
// Headers are matched after normalising (lower case, letters and digits only), so "In Use MiB",
// "In use MiB" and "InUseMiB" are one column. Pure data: no React, safe on the server.

export const TABS = [
  'vInfo', 'vCPU', 'vMemory', 'vPartition', 'vSnapshot', 'vTools', 'vHost', 'vCluster', 'vDatastore', 'vHealth', 'vMetaData',
] as const;
export type Tab = (typeof TABS)[number];

/** Header normalisation shared by every lookup. */
export const norm = (s: unknown) => String(s ?? '').toLowerCase().replace(/[^a-z0-9%#]/g, '');

type FieldSpec = readonly string[];
export const FIELDS = {
  vInfo: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    vm: ['VM', 'VM Name', 'Name'],
    uuid: ['VM UUID', 'VM Uuid', 'UUID'],
    power: ['Powerstate', 'Power state', 'PowerState'],
    template: ['Template'],
    connection: ['Connection state'],
    guestState: ['Guest state'],
    heartbeat: ['Heartbeat'],
    consolidation: ['Consolidation Needed'],
    cpus: ['CPUs', '# CPUs', 'Num CPU', 'NumCpu'],
    memMiB: ['Memory', 'Memory MiB', 'Memory MB'],
    provisionedMiB: ['Provisioned MiB', 'Provisioned MB'],
    inUseMiB: ['In Use MiB', 'In Use MB'],
    hwVersion: ['HW version', 'Hardware version', 'HW Version'],
    datacenter: ['Datacenter'],
    cluster: ['Cluster', 'Cluster name'],
    host: ['Host'],
    os: ['OS according to the VMware Tools', 'OS according to the configuration file', 'OS'],
  },
  vCPU: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    datacenter: ['Datacenter'],
    vm: ['VM', 'VM Name'],
    uuid: ['VM UUID', 'VM Uuid', 'UUID'],
    cpus: ['CPUs', '# CPUs'],
    reservation: ['Reservation'],
    limit: ['Limit'],
    cluster: ['Cluster'],
    host: ['Host'],
  },
  vMemory: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    datacenter: ['Datacenter'],
    vm: ['VM', 'VM Name'],
    uuid: ['VM UUID', 'VM Uuid', 'UUID'],
    sizeMiB: ['Size MiB', 'Size MB', 'Memory'],
    consumed: ['Consumed', 'Consumed MiB', 'Consumed MB'],
    active: ['Active', 'Active MiB', 'Active MB'],
    ballooned: ['Ballooned', 'Ballooned MiB', 'Ballooned MB'],
    swapped: ['Swapped', 'Swapped MiB', 'Swapped MB'],
    compressed: ['Compressed', 'Compressed MiB', 'Compressed MB'],
    reservation: ['Reservation'],
    limit: ['Limit'],
    cluster: ['Cluster'],
    host: ['Host'],
  },
  vPartition: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    datacenter: ['Datacenter'],
    vm: ['VM', 'VM Name'],
    disk: ['Disk', 'Partition'],
    capacityMiB: ['Capacity MiB', 'Capacity MB'],
    freeMiB: ['Free MiB', 'Free MB'],
    freePct: ['Free %', 'Free%'],
    cluster: ['Cluster'],
  },
  vSnapshot: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    datacenter: ['Datacenter'],
    vm: ['VM', 'VM Name'],
    name: ['Name', 'Snapshot'],
    date: ['Date / time', 'Date/time', 'Date', 'Created'],
    sizeMiB: ['Size MiB (total)', 'Size MB (total)', 'Size MiB (vmsn)', 'Size MB (vmsn)', 'Size MiB', 'Size MB'],
    cluster: ['Cluster'],
    host: ['Host'],
  },
  vTools: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    datacenter: ['Datacenter'],
    vm: ['VM', 'VM Name'],
    uuid: ['VM UUID', 'VM Uuid', 'UUID'],
    host: ['Host'],
    power: ['Powerstate', 'Power state'],
    template: ['Template'],
    tools: ['Tools', 'Tools status', 'ToolsStatus'],
    toolsVersion: ['Tools Version'],
    upgradeable: ['Upgradeable'],
    cluster: ['Cluster'],
  },
  vHost: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    host: ['Host', 'Name'],
    cluster: ['Cluster'],
    datacenter: ['Datacenter'],
    maintenance: ['in Maintenance Mode', 'Maintenance Mode', 'In maintenance mode'],
    connection: ['Connection state', 'Config status'],
    cpuModel: ['CPU Model'],
    sockets: ['# CPU', 'CPU', 'Num CPU'],
    coresPerSocket: ['Cores per CPU', 'Cores per socket'],
    htActive: ['HT Active', 'Hyperthreading Active'],
    cores: ['# Cores', 'Cores', 'Num Cores'],
    cpuUsagePct: ['CPU usage %', 'CPU usage'],
    memMiB: ['# Memory', 'Memory', 'Memory MiB', 'Memory MB'],
    memUsagePct: ['Memory usage %', 'Memory usage'],
    vms: ['# VMs', 'VMs'],
    vcpus: ['# vCPUs', 'vCPUs'],
    vcpusPerCore: ['vCPUs per Core'],
    vramMiB: ['vRAM', 'vRAM MiB', 'vRAM MB'],
    vmBallooned: ['VM Memory Ballooned'],
    vmSwapped: ['VM Memory Swapped'],
    esxVersion: ['ESX Version', 'ESXi Version', 'Version'],
  },
  vCluster: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    datacenter: ['Datacenter'],
    cluster: ['Name', 'Cluster'],
    hosts: ['NumHosts', '# Hosts', 'Num Hosts'],
    effectiveHosts: ['numEffectiveHosts', 'NumEffectiveHosts', 'Effective Hosts'],
    cores: ['NumCpuCores', 'Num Cpu Cores', '# Cores'],
    totalMemory: ['TotalMemory', 'Total Memory'],
    haEnabled: ['HA enabled', 'HA Enabled', 'HAEnabled'],
    admissionControl: ['AdmissionControlEnabled', 'Admission Control Enabled'],
    failoverLevel: ['Failover Level', 'FailoverLevel'],
    drsEnabled: ['DRS enabled', 'DRS Enabled', 'DRSEnabled'],
    drsBehaviour: ['DRS default VM behavior', 'DRS behavior', 'DRS default VM behaviour'],
    overallStatus: ['OverallStatus', 'Overall Status'],
  },
  vDatastore: {
    server: ['VI SDK Server', 'vCenter', 'vCenter Server'],
    datacenter: ['Datacenter'],
    name: ['Name', 'Datastore'],
    type: ['Type'],
    accessible: ['Accessible'],
    capacityMiB: ['Capacity MiB', 'Capacity MB'],
    provisionedMiB: ['Provisioned MiB', 'Provisioned MB'],
    inUseMiB: ['In Use MiB', 'In Use MB'],
    freeMiB: ['Free MiB', 'Free MB'],
    freePct: ['Free %', 'Free%'],
    hosts: ['Hosts'],
    cluster: ['Cluster name', 'Cluster'],
  },
  vHealth: {
    name: ['Name', 'Object'],
    message: ['Message'],
    type: ['Message type', 'Type'],
  },
  vMetaData: {
    version: ['RVTools version', 'RVTools Version'],
    created: ['xlsx creation datetime', 'Creation datetime', 'Export date'],
    server: ['Server', 'VI SDK Server'],
  },
} as const satisfies Record<Tab, Record<string, FieldSpec>>;

/** The columns a check depends on: a tab missing one of these is worth telling the reader about.
 *  The rest (UUIDs, guest state, OS, ...) only enrich the downloads, so their absence is silent. */
export const NEEDED: Partial<Record<Tab, string[]>> = {
  vInfo: ['vm', 'power', 'cpus', 'memMiB', 'cluster', 'host'],
  vMemory: ['vm', 'ballooned', 'swapped', 'limit'],
  vCPU: ['vm', 'limit'],
  vHost: ['host', 'cluster', 'cores', 'coresPerSocket', 'memMiB', 'memUsagePct', 'vmBallooned'],
  vCluster: ['cluster', 'haEnabled', 'admissionControl', 'drsEnabled'],
  vDatastore: ['name', 'capacityMiB', 'freePct'],
  vSnapshot: ['vm', 'date'],
  vTools: ['vm', 'tools'],
  vPartition: ['vm', 'disk', 'freePct'],
};

/** Columns that identify a tab when a CSV file's name does not (RVTools names its CSV exports
 *  "RVTools_tabvInfo.csv", but a renamed file still has to be recognised). Each set must all be
 *  present; the first matching tab wins, so the more specific signatures come first. */
export const SIGNATURES: [Tab, string[]][] = [
  ['vSnapshot', ['VM', 'Date / time']],
  ['vPartition', ['VM', 'Disk', 'Free %']],
  ['vMemory', ['VM', 'Ballooned', 'Swapped']],
  ['vTools', ['VM', 'Tools', 'Tools Version']],
  ['vCPU', ['VM', 'CPUs', 'Limit', 'Reservation']],
  ['vInfo', ['VM', 'Powerstate', 'CPUs', 'Memory']],
  ['vHost', ['Host', '# Cores', 'vCPUs per Core']],
  ['vCluster', ['Name', 'NumHosts']],
  ['vDatastore', ['Name', 'Capacity MiB', 'Free %']],
  ['vDatastore', ['Name', 'Capacity MB', 'Free %']],
  ['vHealth', ['Name', 'Message', 'Message type']],
  ['vMetaData', ['RVTools version']],
];

/** Which tab a sheet or file name names: "vInfo", "tabvInfo", "RVTools_tabvHost.csv", ... */
export function tabFromName(name: string): Tab | null {
  const base = name.replace(/\.[^.]+$/, '');
  for (const t of TABS) {
    if (new RegExp(`(^|[^a-z])(tab)?${t}$`, 'i').test(base) || new RegExp(`tab${t}([^a-z]|$)`, 'i').test(base)) return t;
  }
  return null;
}

/** Which tab a header row looks like, for files whose name says nothing. */
export function tabFromHeaders(headers: unknown[]): Tab | null {
  const have = new Set(headers.map(norm));
  for (const [tab, cols] of SIGNATURES) if (cols.every((c) => have.has(norm(c)))) return tab;
  return null;
}
