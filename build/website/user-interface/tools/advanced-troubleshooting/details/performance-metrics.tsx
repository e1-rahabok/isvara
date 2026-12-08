import { Panel, Kicker, P, B, D, INK, SEV, rgba } from '../shared';
import { useWording } from '@/site-logic/wording/WordingProvider';

// Band tints are per-band: red sits at .16 where the other three sit at .14.
const BANDS: { id: 'green' | 'yellow' | 'orange' | 'red'; color: string; bg: string }[] = [
  { id: 'green', color: SEV.green, bg: rgba(SEV.green, 0.14) },
  { id: 'yellow', color: SEV.yellow, bg: rgba(SEV.yellow, 0.14) },
  { id: 'orange', color: SEV.orange, bg: rgba(SEV.orange, 0.14) },
  { id: 'red', color: SEV.red, bg: rgba(SEV.red, 0.16) },
];

const ROWS: { id: 'ready' | 'costop' | 'memory' | 'disk'; cells: string[] }[] = [
  { id: 'ready', cells: ['0–4%', '4–8%', '8–16%', '16–32%'] },
  { id: 'costop', cells: ['0–2%', '2–4%', '4–8%', '8–16%'] },
  { id: 'memory', cells: ['0–1%', '1–2%', '2–4%', '4–8%'] },
  { id: 'disk', cells: ['0–40 ms', '40–80 ms', '80–120 ms', '120–160 ms'] },
];

export default function PerformanceMetricsDetail() {
  const wording = useWording();
  const bandNames = {
    green: wording('tool-advanced-troubleshooting', 'detail-performance-metrics-band-green'),
    yellow: wording('tool-advanced-troubleshooting', 'detail-performance-metrics-band-yellow'),
    orange: wording('tool-advanced-troubleshooting', 'detail-performance-metrics-band-orange'),
    red: wording('tool-advanced-troubleshooting', 'detail-performance-metrics-band-red'),
  };
  const metricNames = {
    ready: wording('tool-advanced-troubleshooting', 'detail-performance-metrics-metric-ready'),
    costop: wording('tool-advanced-troubleshooting', 'detail-performance-metrics-metric-costop'),
    memory: wording('tool-advanced-troubleshooting', 'detail-performance-metrics-metric-memory'),
    disk: wording('tool-advanced-troubleshooting', 'detail-performance-metrics-metric-disk'),
  };
  return (
    <Panel style={{ padding: '32px 36px' }}>
      <Kicker size={26} style={{ display: 'flex', gap: 20, letterSpacing: '.1em', paddingBottom: 10 }}>
        <div style={{ flex: '0 0 460px' }}>{wording('tool-advanced-troubleshooting', 'detail-performance-metrics-01')}</div>
        <div style={{ flex: 1, display: 'flex', gap: 4 }}>
          {BANDS.map((b) => (
            <div key={b.id} style={{ flex: 1, textAlign: 'center', color: b.color }}>
              {bandNames[b.id]}
            </div>
          ))}
        </div>
      </Kicker>

      {ROWS.map((row, i) => (
        <div
          key={row.id}
          style={{
            display: 'flex',
            gap: 20,
            alignItems: 'center',
            padding: '7px 0',
            borderTop: `1px solid rgba(var(--at-line, 255,255,255),${i === 0 ? '.12' : '.07'})`,
          }}
        >
          <div style={{ flex: '0 0 460px', fontSize: 25, color: INK.text2 }}>{metricNames[row.id]}</div>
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
        <B>{wording('tool-advanced-troubleshooting', 'detail-performance-metrics-02')}</B> {wording('tool-advanced-troubleshooting', 'detail-performance-metrics-03')} <B>{wording('tool-advanced-troubleshooting', 'detail-performance-metrics-04')}</B> {wording('tool-advanced-troubleshooting', 'detail-performance-metrics-05')}
      </P>
    </Panel>
  );
}
