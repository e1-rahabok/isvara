// The book's signature four-band 0-100 operations score: pure maths, no server/tool dependencies,
// so both the agent tool (site-logic/answering/tools.ts wraps it for Ask) and the interactive Tools page
// (app/(tools)/tools/ops-score) share this ONE implementation — the numbers cannot drift apart.
// Thresholds are the book's service-level indicators.

export const THRESHOLDS = {
  cpu_ready: { limit: 2.5, unit: '%', lowerIsBetter: true, label: 'CPU ready time' },
  mem_latency: { limit: 1.0, unit: '%', lowerIsBetter: true, label: 'memory latency' },
  disk_latency: { limit: 10, unit: 'ms', lowerIsBetter: true, label: 'disk latency' },
  dropped_packets: { limit: 0, unit: 'count', lowerIsBetter: true, label: 'transmit-dropped packets' },
} as const;

export type Metric = keyof typeof THRESHOLDS;
export type Band = 'green' | 'yellow' | 'orange' | 'red';

export function band(score: number): Band {
  if (score >= 75) return 'green';
  if (score >= 50) return 'yellow';
  if (score >= 25) return 'orange';
  return 'red';
}

// THRESHOLDS.unit is the axis label. In a sentence, '%' and 'ms' read fine appended, but the
// packet metric's 'count' does not: "0count". Give prose its own rendering.
const prose = (unit: string) => (unit === 'count' ? ' packets' : unit === 'ms' ? ' ms' : unit);

export function scoreFor(metric: Metric, value: number) {
  const t = THRESHOLDS[metric];
  let score: number;
  if (metric === 'dropped_packets') {
    score = value <= 0 ? 100 : 0; // zero tolerance
  } else {
    // The book's translation curve (performance-modelling): value 0 -> 100, value AT the SLI
    // threshold -> 75 (the TOP of the green band), value at four times the threshold or worse -> 0.
    // Each band is one threshold wide: green 0..1x, yellow 1..2x, orange 2..3x, red 3..4x. The book's
    // worked example: "0 ms equals to 100% and 10 ms equals to 75%... 0% when disk latency hits 40 ms".
    score = Math.max(0, Math.min(100, Math.round(100 * (1 - value / (4 * t.limit)))));
  }
  // The SLI threshold is the green boundary, so crossing it drops OUT of green (score < 75). The book
  // frames yellow as a leading indicator and even red as "take a look", not an emergency.
  const breach = metric === 'dropped_packets' ? value > 0 : value > t.limit;
  const b = band(score);
  return {
    metric,
    label: t.label,
    value,
    unit: t.unit,
    threshold: t.limit,
    score,
    band: b,
    breach,
    // `unit` is the axis label ('%', ' ms', 'count'); prose needs a readable form, so the bare
    // 'count' becomes " packets" rather than rendering as "0count".
    note: breach
      ? `${t.label} of ${value}${prose(t.unit)} is past the ${t.limit}${prose(t.unit)} indicator and scores ${score} in the ${b} band. Contention like this is what proves slowness.`
      : `${t.label} of ${value}${prose(t.unit)} is within the ${t.limit}${prose(t.unit)} indicator, scoring ${score} in the ${b} band.`,
  };
}
