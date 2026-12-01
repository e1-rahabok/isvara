// Pure formatting helpers shared by the calculators (user-interface/tools), their document generators
// (site-logic/calculators/*) and the PDF report. Kept free of React and of
// 'use client' modules so site-logic/calculators/* stays importable from server code (e.g. an MCP tool).

const NIL = '·'; // "no value" placeholder (not a dash)

export const fmt = {
  num: (n: number, dp = 1) =>
    Number.isFinite(n)
      ? n.toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp })
      : NIL,
  int: (n: number) => (Number.isFinite(n) ? Math.round(n).toLocaleString('en-GB') : NIL),
  // sign before the symbol: a negative saving must read -$68,000, not $-68,000
  money: (n: number) =>
    Number.isFinite(n) ? (n < 0 ? '-$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-GB') : NIL,
  pct: (n: number, dp = 0) => (Number.isFinite(n) ? (n * 100).toFixed(dp) + '%' : NIL),
};

// Escape a user-provided string for safe inclusion in the report HTML.
export function esc(s: string): string {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
}

// A print-coloured radar SVG string (for the maturity PDF), mirroring the on-page <Radar> geometry
// in the report's fixed print colours (user-interface/tools/report.ts) so it renders in the iframe.
export function radarSvgString(labels: string[], values: number[]): string {
  const size = 300, cx = size / 2, cy = size / 2, R = size * 0.32, n = labels.length;
  const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / n;
  const px = (i: number, r: number) => cx + r * Math.cos(ang(i));
  const py = (i: number, r: number) => cy + r * Math.sin(ang(i));
  const ringPath = (r: number) => Array.from({ length: n }, (_, i) => `${i ? 'L' : 'M'}${px(i, r).toFixed(1)} ${py(i, r).toFixed(1)}`).join(' ') + ' Z';
  const valuePath = Array.from({ length: n }, (_, i) => { const r = R * Math.max(0.04, Math.min(1, values[i] ?? 0)); return `${i ? 'L' : 'M'}${px(i, r).toFixed(1)} ${py(i, r).toFixed(1)}`; }).join(' ') + ' Z';
  const rings = [0.25, 0.5, 0.75, 1].map((f) => `<path d="${ringPath(R * f)}" fill="none" stroke="#dcdbd4" stroke-width="1"/>`).join('');
  const spokes = labels.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${px(i, R).toFixed(1)}" y2="${py(i, R).toFixed(1)}" stroke="#dcdbd4" stroke-width="1"/>`).join('');
  const dots = labels.map((_, i) => { const r = R * Math.max(0.04, Math.min(1, values[i] ?? 0)); return `<circle cx="${px(i, r).toFixed(1)}" cy="${py(i, r).toFixed(1)}" r="3" fill="#40731a"/>`; }).join('');
  const lbls = labels.map((l, i) => { const lx = px(i, R + 20), ly = py(i, R + 20); const a = Math.abs(lx - cx) < 8 ? 'middle' : lx > cx ? 'start' : 'end'; return `<text x="${lx.toFixed(1)}" y="${(ly + 3).toFixed(1)}" text-anchor="${a}" fill="#3b3f47" font-family="monospace" font-size="10">${esc(l)}</text>`; }).join('');
  return `<svg viewBox="-42 0 ${size + 84} ${size}" width="330">${rings}${spokes}<path d="${valuePath}" fill="rgba(64,115,26,0.14)" stroke="#40731a" stroke-width="2"/>${dots}${lbls}</svg>`;
}
