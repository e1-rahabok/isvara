import { Panel, P, Arrow, D, INK, SEV } from '../shared';

// The two rails are flex:1 blocks rather than the shared Box pill, so their padding and radii are
// copied verbatim; only the connector matches Arrow's defaults exactly.

export default function AdvancedOpsDetail() {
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
          <div style={{ fontFamily: D, fontSize: 30, fontWeight: 600, color: SEV.red }}>Reactive</div>
          <P size={25} style={{ lineHeight: 1.4, marginTop: 10 }}>
            Complaint or alert → walk the same four checks by hand: availability, configuration, capacity, known bugs.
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
          <div style={{ fontFamily: D, fontSize: 30, fontWeight: 600, color: INK.accent }}>Proactive</div>
          <P size={25} style={{ lineHeight: 1.4, marginTop: 10 }}>
            Daily automated health check · Insight · Performance Quantification · Monthly Baselining.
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
          Human Expert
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
          Finite Remediation Action
        </div>
      </div>
      <P size={26} style={{ marginTop: 20 }}>
        {"Reactive resolves straight to the action. Proactive findings pass through the expert first — they matter, and they can wait for the expert. Both land on the same closed set, and the same last resort: move the workload out."}
      </P>
    </Panel>
  );
}
