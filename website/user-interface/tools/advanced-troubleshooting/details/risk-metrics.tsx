import type { CSSProperties, ReactNode } from 'react';
import { Panel, Kicker, P, D, INK, SEV } from '../shared';

const num: CSSProperties = { fontFamily: D, color: SEV.red };

function Row({ children, value }: { children: ReactNode; value: string }) {
  return (
    <div>
      {children} <span style={num}>{value}</span>
    </div>
  );
}

export default function RiskMetricsDetail() {
  return (
    <Panel style={{ padding: '32px 36px' }}>
      <Kicker>Red thresholds</Kicker>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '14px 34px',
          marginTop: 18,
          fontSize: 26,
          lineHeight: 1.35,
          color: INK.text2,
        }}
      >
        <Row value="90–95">ESXi CPU thread utilization</Row>
        <Row value="3–4">Net CPU overcommit ratio</Row>
        <Row value="2–4×">ESXi memory ballooned</Row>
        <Row value="1.5–2×">Net memory overcommit</Row>
        <Row value="95–100">ESXi CPU imbalance</Row>
        <Row value="4–8×">CPU monster VM ÷ host</Row>
        <Row value="100–150K">ESXi disk IOPS</Row>
        <Row value="4–8×">Memory monster VM ÷ host</Row>
        <Row value="4–8%">Percentage of vMotion</Row>
        <Row value="≥ 100">Inter-host CPU imbalance</Row>
      </div>
      <P
        size={26}
        color={INK.accent}
        style={{ marginTop: 22, paddingTop: 20, borderTop: `1px solid ${INK.hair}` }}
      >
        That last row — inter-host CPU imbalance — is the least obvious number in the whole set. It
        gets its own card.
      </P>
    </Panel>
  );
}
