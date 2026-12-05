// Names that stay in the browser. The health check registers the estate's own names here (clusters,
// VMs, hosts, datastores, vCenters, datacenters, snapshots); every question to Agent E2 goes out with each
// one swapped for a stand-in ("cluster-x01", "vm-x007"), so neither the model nor the question log
// ever sees them, and every message is shown with the stand-ins swapped back. One book per page
// session (it lives in AgentProvider), so a name keeps its stand-in for the whole thread. Pure.

export type NameKind = 'cluster' | 'vm' | 'host' | 'datastore' | 'vcenter' | 'datacenter' | 'snapshot';
const WIDTH: Record<NameKind, number> = { cluster: 2, vm: 3, host: 2, datastore: 2, vcenter: 1, datacenter: 1, snapshot: 2 };
// A stand-in: never a real name's spelling in practice (the "x"), and what the assistant repeats verbatim.
const STAND_IN = /(^|[^A-Za-z0-9_.-])((?:cluster|vm|host|datastore|vcenter|datacenter|snapshot)-x\d+)(?![A-Za-z0-9_-])/gi;
// Default object names say nothing about an estate and are ordinary words in a question.
const GENERIC = new Set(['cluster', 'datacenter', 'datastore', 'host', 'vm', 'vcenter', 'local', 'default', 'none', 'n/a']);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export type NameBook = {
  /** Register names (a name already known keeps its stand-in). */
  add: (names: Iterable<[NameKind, string]>) => void;
  /** Outgoing text: every known name, matched whole and case-sensitively, becomes its stand-in. */
  hide: (text: string) => string;
  /** Incoming or stored text: every stand-in becomes the name it stands for. */
  show: (text: string) => string;
};

export function nameBook(): NameBook {
  const toStandIn = new Map<string, string>();
  const toName = new Map<string, string>();
  const count: Partial<Record<NameKind, number>> = {};
  let longestFirst: string[] = [];
  return {
    add(names) {
      let added = false;
      for (const [kind, raw] of names) {
        const name = (raw ?? '').trim();
        if (name.length < 2 || /^[\d.,]+$/.test(name) || GENERIC.has(name.toLowerCase()) || toStandIn.has(name)) continue;
        const n = (count[kind] = (count[kind] ?? 0) + 1);
        const standIn = `${kind}-x${String(n).padStart(WIDTH[kind], '0')}`;
        toStandIn.set(name, standIn);
        toName.set(standIn, name);
        added = true;
      }
      if (added) longestFirst = [...toStandIn.keys()].sort((a, b) => b.length - a.length);
    },
    hide(text) {
      // Only the names present take part, so a large estate costs a scan, not a giant pattern.
      const present = longestFirst.filter((n) => text.includes(n));
      if (!present.length) return text;
      const re = new RegExp(`(^|[^A-Za-z0-9_.-])(${present.map(esc).join('|')})(?![A-Za-z0-9_-])`, 'g');
      // Twice: a match consumes the character before it, so back-to-back names need a second pass.
      const once = (t: string) => t.replace(re, (_, before: string, name: string) => before + (toStandIn.get(name) ?? name));
      return once(once(text));
    },
    show(text) {
      if (!toName.size) return text;
      return text.replace(STAND_IN, (_, before: string, standIn: string) => before + (toName.get(standIn.toLowerCase()) ?? standIn));
    },
  };
}
