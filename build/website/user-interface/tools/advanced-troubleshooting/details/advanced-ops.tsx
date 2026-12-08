import { Panel, P, Arrow, D, INK, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

// The two rails are flex:1 blocks rather than the shared Box pill, so their padding and radii are
// copied verbatim; only the connector matches Arrow's defaults exactly.

export default function AdvancedOpsDetail() {
  const wording = useWording();
  return (
    <Panel style={{ padding: '32px 36px' }}>
      <div style={{ display: 'flex', gap: 26 }}>
        <div
          style={{
            flex: 1,
            padding: '22px 24px',
            background: 'rgba(var(--at-red-rgb, 255,111,100),.06)',
            border: '1px solid rgba(var(--at-red-rgb, 255,111,100),.28)',
            borderRadius: 5,
          }}
        >
          <div style={{ fontFamily: D, fontSize: 30, fontWeight: 600, color: SEV.red }}>{wording('tool-advanced-troubleshooting', 'detail-advanced-ops-01')}</div>
          <P size={25} style={{ lineHeight: 1.4, marginTop: 10 }}>
            {wording('tool-advanced-troubleshooting', 'detail-advanced-ops-02')}
          </P>
        </div>
        <div
          style={{
            flex: 1,
            padding: '22px 24px',
            background: 'rgba(var(--at-accent-rgb, 53,227,161),.06)',
            border: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.28)',
            borderRadius: 5,
          }}
        >
          <div style={{ fontFamily: D, fontSize: 30, fontWeight: 600, color: INK.accent }}>{wording('tool-advanced-troubleshooting', 'detail-advanced-ops-03')}</div>
          <P size={25} style={{ lineHeight: 1.4, marginTop: 10 }}>
            {wording('tool-advanced-troubleshooting', 'detail-advanced-ops-04')}
          </P>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 20, alignItems: 'center', marginTop: 22 }}>
        <div
          style={{
            flex: 1,
            padding: '16px 22px',
            border: '1px solid rgba(var(--at-line, 255,255,255),.2)',
            borderRadius: 5,
            fontFamily: D,
            fontSize: 28,
            color: INK.text,
          }}
        >
          {wording('tool-advanced-troubleshooting', 'detail-advanced-ops-05')}
        </div>
        <Arrow />
        <div
          style={{
            flex: 1,
            padding: '16px 22px',
            border: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.4)',
            borderRadius: 5,
            background: 'rgba(var(--at-accent-rgb, 53,227,161),.09)',
            fontFamily: D,
            fontSize: 28,
            color: INK.text,
          }}
        >
          {wording('tool-advanced-troubleshooting', 'detail-advanced-ops-06')}
        </div>
      </div>
      <P size={26} style={{ marginTop: 20 }}>
        {wording('tool-advanced-troubleshooting', 'detail-advanced-ops-07')}
      </P>
    </Panel>
  );
}
