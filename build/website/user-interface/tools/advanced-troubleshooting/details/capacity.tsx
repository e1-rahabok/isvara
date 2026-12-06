import type { ReactNode } from 'react';
import { Panel, P, D, INK } from '../shared';

function Shape({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div style={{ fontFamily: D, fontSize: 30, fontWeight: 600, color: INK.text }}>{title}</div>
      <P size={26} style={{ lineHeight: 1.4, marginTop: 8 }}>
        {children}
      </P>
    </div>
  );
}

export default function CapacityDetail() {
  return (
    <Panel style={{ padding: '32px 36px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26 }}>
      <Shape title="High Consumption">
        Utilization, reservation, allocation — across CPU, memory, disk, network. Disk means input and output operations per second (IOPS) and
        throughput; network means packets/sec and throughput, each direction.
      </Shape>
      <Shape title="Imbalance">
        One area saturates while the average looks fine. Inter-node across a cluster is usually a
        monster consumer; intra-node inside a host is usually NUMA.
      </Shape>
      <Shape title="Concurrent Peak">
        Workloads peak together and the combined spike saturates a resource that looked fine on
        average. Classic trigger: security scans across hundreds of guests at once.
      </Shape>
      <Shape title="Monster Consumer">
        One oversized VM or pod relative to its provider. Multi-chip-module CPUs compound it — NUMA
        effects now appear inside a single socket.
      </Shape>
    </Panel>
  );
}
