import type { CSSProperties } from 'react';
import { Panel, P, D, INK, SEV, rgba } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

// The 190px rail label is fixed so the monitoring band and the 2x2 troubleshooting grid share one
// left edge; the sub-label sits on a looser .06em track than the label above it.
const RAIL: CSSProperties = {
  width: 190,
  fontFamily: D,
  fontSize: 24,
  fontWeight: 600,
  letterSpacing: '.1em',
  textTransform: 'uppercase',
};

const SUB: CSSProperties = { color: INK.faint, letterSpacing: '.06em' };

export default function PerformanceDetail() {
  const wording = useWording();
  const CHECKS = [
    wording('tool-advanced-troubleshooting', 'detail-performance-check-1'),
    wording('tool-advanced-troubleshooting', 'detail-performance-check-2'),
    wording('tool-advanced-troubleshooting', 'detail-performance-check-3'),
    wording('tool-advanced-troubleshooting', 'detail-performance-check-4'),
  ];
  return (
    <Panel>
      <div style={{ display: 'flex', gap: 26, alignItems: 'center' }}>
        <div style={{ ...RAIL, color: INK.accent }}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-01')}
          <br />
          <span style={SUB}>{wording('tool-advanced-troubleshooting', 'detail-performance-02')}</span>
        </div>
        <div
          style={{
            flex: 1,
            background: rgba(INK.accent, 0.08),
            border: `1px solid ${rgba(INK.accent, 0.3)}`,
            borderRadius: 5,
            padding: '22px 26px',
          }}
        >
          <div style={{ fontFamily: D, fontSize: 34, fontWeight: 600, color: INK.text }}>
            {wording('tool-advanced-troubleshooting', 'detail-performance-03')}
          </div>
          <P size={26} style={{ lineHeight: 1.4, marginTop: 8 }}>
            {wording('tool-advanced-troubleshooting', 'detail-performance-04')}
          </P>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 26, alignItems: 'center', marginTop: 20 }}>
        <div style={{ ...RAIL, color: SEV.orange }}>
          {wording('tool-advanced-troubleshooting', 'detail-performance-05')}
          <br />
          <span style={SUB}>{wording('tool-advanced-troubleshooting', 'detail-performance-06')}</span>
        </div>
        <div style={{ flex: 1, display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 12 }}>
          {CHECKS.map((check) => (
            <div
              key={check}
              style={{
                border: '1px solid rgba(var(--at-line, 255,255,255),.14)',
                borderRadius: 5,
                padding: '16px 20px',
                fontFamily: D,
                fontSize: 28,
                color: INK.text,
              }}
            >
              {check}
            </div>
          ))}
        </div>
      </div>

      <P style={{ marginTop: 24 }}>
        {wording('tool-advanced-troubleshooting', 'detail-performance-07')}
      </P>
    </Panel>
  );
}
