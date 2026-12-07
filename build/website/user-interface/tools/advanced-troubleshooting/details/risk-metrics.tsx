import type { CSSProperties, ReactNode } from 'react';
import { Panel, Kicker, P, D, INK, SEV } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

const num: CSSProperties = { fontFamily: D, color: SEV.red };

function Row({ children, value }: { children: ReactNode; value: string }) {
  return (
    <div>
      {children} <span style={num}>{value}</span>
    </div>
  );
}

export default function RiskMetricsDetail() {
  const wording = useWording();
  return (
    <Panel style={{ padding: '32px 36px' }}>
      <Kicker>{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-01')}</Kicker>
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
        <Row value="90–95">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-02')}</Row>
        <Row value="3–4">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-03')}</Row>
        <Row value="2–4×">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-04')}</Row>
        <Row value="1.5–2×">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-05')}</Row>
        <Row value="95–100">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-06')}</Row>
        <Row value="4–8×">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-07')}</Row>
        <Row value="100–150K">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-08')}</Row>
        <Row value="4–8×">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-09')}</Row>
        <Row value="4–8%">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-10')}</Row>
        <Row value="≥ 100">{wording('tool-advanced-troubleshooting', 'detail-risk-metrics-11')}</Row>
      </div>
      <P
        size={26}
        color={INK.accent}
        style={{ marginTop: 22, paddingTop: 20, borderTop: `1px solid ${INK.hair}` }}
      >
        {wording('tool-advanced-troubleshooting', 'detail-risk-metrics-12')}
      </P>
    </Panel>
  );
}
