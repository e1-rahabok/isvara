import type { NameKind } from '@/site-logic/answering/aliases';
import type { Report } from './analyse';
import { METRICS } from './counters';

/** Every name in a report that could identify the estate, for the name book (site-logic/answering/aliases.ts) that
 *  keeps them out of what is sent to Ask: from the RVTools inventory, the counters and a live
 *  result's summaries. Disk paths ("C:\", "/var") and OS names identify nothing and stay. */
export function* estateNames(r: Report): Generator<[NameKind, string]> {
  const inv = r.inventory;
  for (const s of inv.servers) yield ['vcenter', s];
  for (const x of [...inv.vms, ...inv.hosts, ...inv.clusters, ...inv.datastores, ...inv.snapshots]) {
    yield ['vcenter', x.server];
    yield ['datacenter', x.datacenter];
  }
  for (const c of inv.clusters) yield ['cluster', c.name];
  for (const v of inv.vms) { yield ['cluster', v.cluster]; yield ['host', v.host]; yield ['vm', v.name]; }
  for (const h of inv.hosts) { yield ['cluster', h.cluster]; yield ['host', h.name]; }
  for (const d of inv.datastores) { yield ['cluster', d.cluster]; yield ['datastore', d.name]; for (const h of d.hosts) yield ['host', h]; }
  for (const s of inv.snapshots) { yield ['vm', s.vm]; yield ['snapshot', s.name]; }
  for (const p of inv.partitions) yield ['vm', p.vm];
  for (const x of r.readings) { yield ['cluster', x.cluster]; yield ['host', x.host]; yield ['vm', x.vm]; }
  for (const c of r.options.contention ?? []) {
    yield ['cluster', c.cluster];
    for (const m of METRICS) {
      const s = c.metrics[m];
      if (!s) continue;
      yield ['vm', s.vm];
      for (const [vm] of s.examples) yield ['vm', vm];
    }
  }
  for (const c of r.clusters) {
    yield ['vcenter', c.server];
    yield ['datacenter', c.datacenter];
    for (const g of c.signals) yield ['vm', g.vm];
  }
}
