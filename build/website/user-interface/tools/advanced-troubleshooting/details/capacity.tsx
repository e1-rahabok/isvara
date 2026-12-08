import type { ReactNode } from 'react';
import { Panel, P, D, INK } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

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
  const wording = useWording();
  return (
    <Panel style={{ padding: '32px 36px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 26 }}>
      <Shape title={wording('tool-advanced-troubleshooting', 'detail-capacity-title-1')}>
        {wording('tool-advanced-troubleshooting', 'detail-capacity-01')}
      </Shape>
      <Shape title={wording('tool-advanced-troubleshooting', 'detail-capacity-title-2')}>
        {wording('tool-advanced-troubleshooting', 'detail-capacity-02')}
      </Shape>
      <Shape title={wording('tool-advanced-troubleshooting', 'detail-capacity-title-3')}>
        {wording('tool-advanced-troubleshooting', 'detail-capacity-03')}
      </Shape>
      <Shape title={wording('tool-advanced-troubleshooting', 'detail-capacity-title-4')}>
        {wording('tool-advanced-troubleshooting', 'detail-capacity-04')}
      </Shape>
    </Panel>
  );
}
