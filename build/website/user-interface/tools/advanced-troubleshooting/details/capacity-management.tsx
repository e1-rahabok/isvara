import type { CSSProperties } from 'react';
import { Panel, Kicker, P, B, INK, SEV } from '../shared';

const em: CSSProperties = { fontStyle: 'italic', color: INK.accent };

export default function CapacityManagementDetail() {
  return (
    <Panel style={{ padding: '32px 36px', display: 'flex', gap: 34 }}>
      <div style={{ flex: 1, paddingTop: 20, borderTop: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.4)' }}>
        <Kicker color={INK.accent}>Dimension 01 · Consumption</Kicker>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B>Capacity Remaining (%)</B> — from predictive projection. Ideal pairs a{' '}
          <em style={em}>low</em> capacity remaining with a <em style={em}>high</em> time remaining.
        </P>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B>Time Remaining (days)</B> — the runway. Set the threshold to your procurement window.
        </P>
      </div>
      <div style={{ flex: 1, paddingTop: 20, borderTop: '1px solid rgba(var(--at-red-rgb, 255,111,100),.45)' }}>
        <Kicker color={SEV.red}>Dimension 02 · Contention</Kicker>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B>Performance (%)</B> — actual slowness. 20-second average, reported every 5 minutes.
        </P>
        <P size={26} style={{ lineHeight: 1.4, marginTop: 14 }}>
          <B>Performance Risk (%)</B> — potential slowness. A leading indicator that triggers
          remediation before it happens.
        </P>
      </div>
    </Panel>
  );
}
