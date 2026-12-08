import type { CSSProperties } from 'react';
import { Panel, Kicker, P, B, INK, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

const em: CSSProperties = { fontStyle: 'italic', color: INK.accent };

export default function CapacityManagementDetail() {
  const wording = useWording();
  return (
    <Panel style={{ padding: '32px 36px', display: 'flex', gap: 34 }}>
      <div style={{ flex: 1, paddingTop: 20, borderTop: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.4)' }}>
        <Kicker color={INK.accent}>{wording('tool-advanced-troubleshooting', 'detail-capacity-management-01')}</Kicker>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B>{wording('tool-advanced-troubleshooting', 'detail-capacity-management-02')}</B> {wording('tool-advanced-troubleshooting', 'detail-capacity-management-03')}{' '}
          <em style={em}>{wording('tool-advanced-troubleshooting', 'detail-capacity-management-04')}</em> {wording('tool-advanced-troubleshooting', 'detail-capacity-management-05')} <em style={em}>{wording('tool-advanced-troubleshooting', 'detail-capacity-management-06')}</em> {wording('tool-advanced-troubleshooting', 'detail-capacity-management-07')}
        </P>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B>{wording('tool-advanced-troubleshooting', 'detail-capacity-management-08')}</B> {wording('tool-advanced-troubleshooting', 'detail-capacity-management-09')}
        </P>
      </div>
      <div style={{ flex: 1, paddingTop: 20, borderTop: '1px solid rgba(var(--at-red-rgb, 255,111,100),.45)' }}>
        <Kicker color={SEV.red}>{wording('tool-advanced-troubleshooting', 'detail-capacity-management-10')}</Kicker>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B>{wording('tool-advanced-troubleshooting', 'detail-capacity-management-11')}</B> {wording('tool-advanced-troubleshooting', 'detail-capacity-management-12')}
        </P>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B>{wording('tool-advanced-troubleshooting', 'detail-capacity-management-13')}</B> {wording('tool-advanced-troubleshooting', 'detail-capacity-management-14')}
        </P>
      </div>
    </Panel>
  );
}
