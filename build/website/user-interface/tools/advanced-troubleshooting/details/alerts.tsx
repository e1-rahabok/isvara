import { Panel, P, INK } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

// This panel is alert-toned: it replaces Panel's hairline border and well background.

export default function AlertsDetail() {
  const wording = useWording();
  return (
    <Panel
      style={{
        border: '1px solid rgba(var(--at-red-rgb, 255,111,100),.28)',
        background: 'rgba(var(--at-red-rgb, 255,111,100),.07)',
        padding: '32px 36px',
      }}
    >
      <P size={34} color={INK.text} style={{ lineHeight: 1.3 }}>
        {wording('tool-advanced-troubleshooting', 'detail-alerts-01')}
      </P>
      <P style={{ marginTop: 18 }}>
        {wording('tool-advanced-troubleshooting', 'detail-alerts-02')}
      </P>
    </Panel>
  );
}
