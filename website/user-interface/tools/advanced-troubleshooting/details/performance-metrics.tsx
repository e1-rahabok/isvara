import { Panel, Kicker, P, B, D, INK, SEV, rgba } from '../shared';

// Band tints are per-band: red sits at .16 where the other three sit at .14.
const BANDS: { label: string; color: string; bg: string }[] = [
  { label: 'Green', color: SEV.green, bg: rgba(SEV.green, 0.14) },
  { label: 'Yellow', color: SEV.yellow, bg: rgba(SEV.yellow, 0.14) },
  { label: 'Orange', color: SEV.orange, bg: rgba(SEV.orange, 0.14) },
  { label: 'Red', color: SEV.red, bg: rgba(SEV.red, 0.16) },
];

const ROWS: { metric: string; cells: string[] }[] = [
  { metric: 'vCPU Ready', cells: ['0–4%', '4–8%', '8–16%', '16–32%'] },
  { metric: 'vCPU Co-Stop', cells: ['0–2%', '2–4%', '4–8%', '8–16%'] },
  { metric: 'Memory Latency', cells: ['0–1%', '1–2%', '2–4%', '4–8%'] },
  { metric: 'R/W Disk Latency', cells: ['0–40 ms', '40–80 ms', '80–120 ms', '120–160 ms'] },
];

export default function PerformanceMetricsDetail() {
  return (
    <Panel style={{ padding: '32px 36px' }}>
      <Kicker size={26} style={{ display: 'flex', gap: 20, letterSpacing: '.1em', paddingBottom: 10 }}>
        <div style={{ flex: '0 0 460px' }}>Worst peak, all VMs</div>
        <div style={{ flex: 1, display: 'flex', gap: 4 }}>
          {BANDS.map((b) => (
            <div key={b.label} style={{ flex: 1, textAlign: 'center', color: b.color }}>
              {b.label}
            </div>
          ))}
        </div>
      </Kicker>

      {ROWS.map((row, i) => (
        <div
          key={row.metric}
          style={{
            display: 'flex',
            gap: 20,
            alignItems: 'center',
            padding: '7px 0',
            borderTop: `1px solid rgba(var(--at-line, 255,255,255),${i === 0 ? '.12' : '.07'})`,
          }}
        >
          <div style={{ flex: '0 0 460px', fontSize: 25, color: INK.text2 }}>{row.metric}</div>
          <div style={{ flex: 1, display: 'flex', gap: 4, fontFamily: D, fontSize: 24 }}>
            {row.cells.map((cell, j) => (
              <div
                key={cell}
                style={{
                  flex: 1,
                  textAlign: 'center',
                  padding: '7px 0',
                  background: BANDS[j].bg,
                  color: BANDS[j].color,
                }}
              >
                {cell}
              </div>
            ))}
          </div>
        </div>
      ))}

      <P size={26} style={{ marginTop: 20 }}>
        <B>How deep</B> is the single worst VM. <B>How broad</B> is the 90th percentile across all of
        them — halve every number above. One bad actor can&apos;t hide a widespread problem.
      </P>
    </Panel>
  );
}
