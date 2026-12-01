import type { CSSProperties } from 'react';
import { Panel, P, D, INK, SEV, rgba } from '../shared';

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

const CHECKS = ['Consumption', 'Configuration', 'Availability', 'Bugs'];

export default function PerformanceDetail() {
  return (
    <Panel>
      <div style={{ display: 'flex', gap: 26, alignItems: 'center' }}>
        <div style={{ ...RAIL, color: INK.accent }}>
          Monitoring
          <br />
          <span style={SUB}>1 check</span>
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
            Contention — the &quot;What&quot;
          </div>
          <P size={26} style={{ lineHeight: 1.4, marginTop: 8 }}>
            The primary metric. Defines the problem and quantifies the slowness. Start here.
          </P>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 26, alignItems: 'center', marginTop: 20 }}>
        <div style={{ ...RAIL, color: SEV.orange }}>
          Troubleshooting
          <br />
          <span style={SUB}>4 checks</span>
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
        Observable doesn&apos;t mean debuggable. You can&apos;t step through a private cloud like
        code — you reason from these five.
      </P>
    </Panel>
  );
}
