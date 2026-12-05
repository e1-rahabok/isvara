import type { CSSProperties, ReactNode } from 'react';

// Shared vocabulary for the Advanced Troubleshooting talk canvas.
//
// The canvas is a fixed 10200x6600 "world" that the camera scales into view, so every size in here
// and in the node files is a WORLD pixel copied verbatim from the design (body copy is 27px, card
// titles 58px). Do not rescale them to screen-sized numbers: the camera does that, and the beat
// framing in TalkCanvas is calibrated against these values.
//
// Fonts come from the site's own variables (Plex Sans and Plex Mono, which app/layout.tsx loads), so the
// canvas inherits the real type stack rather than declaring its own font files.

export const D = "var(--font-display),'Space Grotesk',sans-serif";
export const S = "var(--font-serif),'Spectral',Georgia,serif";

// The severity ramp from the guide's own CSS. The four band colours and the two extras (pink for
// cluster imbalance, grey for wasted capacity) are design constants, not theme tokens: on the live
// site the canvas is a dark stage in both themes, so they must not follow the light/dark variables.
// Every colour here (and every literal rgba() in the canvas) reads an --at-* variable whose fallback
// is that constant, so the live site renders exactly these values; a host that wants the canvas in
// its own palette defines the --at-* variables (the site shell does, in user-interface/styles/signal.css).
export const SEV = {
  green: 'var(--at-green, #4ce393)',
  yellow: 'var(--at-yellow, #e8d24d)',
  orange: 'var(--at-orange, #ffa64d)',
  red: 'var(--at-red, #ff6f64)',
  pink: 'var(--at-pink, #ff5cc4)',
  grey: 'var(--at-grey, #8a9a95)',
  amber: 'var(--at-amber, #ffce6a)',
} as const;

export const INK = {
  bg: 'var(--at-bg, #0a0f0e)',
  surface: 'var(--at-surface, #111a18)',
  well: 'var(--at-well, #0d1615)', // detail-panel background, one step darker than a card
  text: 'var(--at-text, #e9efeb)',
  text2: 'var(--at-text2, #9fb1a9)',
  text3: 'var(--at-text3, #7f9189)',
  faint: 'var(--at-faint, #4a5a55)',
  accent: 'var(--at-accent, #35e3a1)',
  accent2: 'var(--at-accent2, #5cead0)',
  hair: 'rgba(var(--at-line, 255,255,255),.1)',
  hairSoft: 'rgba(var(--at-line, 255,255,255),.08)',
  edge: 'rgba(var(--at-line, 255,255,255),.16)',
} as const;

/** Box tones used by the flow rails. */
export type Tone = 'neutral' | 'alert' | 'accent';

const BOX_TONE: Record<Tone, CSSProperties> = {
  neutral: { border: `1px solid ${INK.edge}` },
  alert: { border: '1px solid rgba(var(--at-red-rgb, 255,111,100),.42)', background: 'rgba(var(--at-red-rgb, 255,111,100),.1)' },
  accent: { border: '1px solid rgba(var(--at-accent-rgb, 53,227,161),.42)', background: 'rgba(var(--at-accent-rgb, 53,227,161),.09)' },
};

/** The outer well every detail panel sits in. */
export function Panel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ border: `1px solid ${INK.hair}`, borderRadius: 8, background: INK.well, padding: '34px 38px', ...style }}>
      {children}
    </div>
  );
}

/** Small uppercase section label. */
export function Kicker({ children, color = INK.faint, size = 25, style }: { children: ReactNode; color?: string; size?: number; style?: CSSProperties }) {
  return (
    <div style={{ fontFamily: D, fontSize: size, fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase', color, ...style }}>
      {children}
    </div>
  );
}

/** Body copy inside a detail panel. */
export function P({ children, size = 27, color = INK.text2, style }: { children: ReactNode; size?: number; color?: string; style?: CSSProperties }) {
  return <div style={{ fontSize: size, lineHeight: 1.45, color, ...style }}>{children}</div>;
}

/** Emphasised run inside body copy. */
export function B({ children, color = INK.text }: { children: ReactNode; color?: string }) {
  return <strong style={{ color, fontWeight: 600 }}>{children}</strong>;
}

/** Horizontal divider. */
export function Rule({ margin = '26px 0', color = INK.hair }: { margin?: string; color?: string }) {
  return <div style={{ height: 1, background: color, margin }} />;
}

/** One step in a flow rail. */
export function Box({ children, tone = 'neutral', size = 26, color = INK.text, pad }: { children: ReactNode; tone?: Tone; size?: number; color?: string; pad?: string }) {
  return (
    <span style={{ padding: pad ?? (size >= 26 ? '12px 18px' : '10px 16px'), borderRadius: 3, fontFamily: D, fontSize: size, color, ...BOX_TONE[tone] }}>
      {children}
    </span>
  );
}

/**
 * The connector between two flow boxes. Pass a label for the annotated arrows.
 *
 * The design drew the neutral arrows in INK.faint, which is 2.5:1 against the panel well: on screen
 * they vanished and a rail read as boxes with gaps, while the red and green arrows beside them (6.7
 * and 11:1) read fine. The default is text3 instead, which lands in the same contrast band as those
 * coloured arrows and so keeps the whole rail legible, while staying subordinate to the box labels.
 */
export function Arrow({ children = '▶', color = INK.text3, size = 24 }: { children?: ReactNode; color?: string; size?: number }) {
  return <span style={{ fontFamily: D, fontSize: size, color }}>{children}</span>;
}

/** A row of boxes and arrows. */
export function Flow({ children, gap = 14, style }: { children: ReactNode; gap?: number; style?: CSSProperties }) {
  return <div style={{ display: 'flex', alignItems: 'center', gap, flexWrap: 'wrap', ...style }}>{children}</div>;
}

/** The fixed-width maturity label that opens a three-row rail (Manual / Optimized / Ideal). */
export function Lead({ children, color, width = 150 }: { children: ReactNode; color: string; width?: number }) {
  return <span style={{ fontFamily: D, fontSize: 24, fontWeight: 600, color, width, flex: `0 0 ${width}px` }}>{children}</span>;
}

/** Pill used on the card fronts. */
export function Chip({ children, color = INK.text2, border = INK.edge }: { children: ReactNode; color?: string; border?: string }) {
  return (
    <span style={{ fontFamily: D, fontSize: 24, padding: '8px 16px', border: `1px solid ${border}`, borderRadius: 100, color }}>
      {children}
    </span>
  );
}

/**
 * A block grid drawn at scale, used as a card footer: the 4x4 stop-provisioning matrix and the 6x6
 * cluster-imbalance grid. `cells` is row-major and holds SEV keys.
 */
export function BlockGrid({ cells, cols, rowHeight, gap, width, alpha }: { cells: (keyof typeof SEV)[]; cols: number; rowHeight: number; gap: number; width: number; alpha: Partial<Record<keyof typeof SEV, number>> }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${cols},1fr)`,
        gridAutoRows: `${rowHeight}px`,
        gap,
        marginTop: 24,
        width,
      }}
    >
      {cells.map((c, i) => (
        <div key={i} style={{ background: rgba(SEV[c], alpha[c] ?? 0.8) }} />
      ))}
    </div>
  );
}

/** An INK/SEV colour (or a plain #rrggbb) at the given alpha. Those colours are
 *  `var(--at-x, #rrggbb)`, so the alpha form reads the matching `--at-x-rgb` triplet, falling back
 *  to the same numbers. */
export function rgba(color: string, a: number): string {
  const m = color.match(/^var\((--at-[a-z0-9-]+),\s*(#[0-9a-f]{6})\)$/i);
  const n = parseInt((m ? m[2] : color).slice(1), 16);
  const rgb = `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`;
  return m ? `rgba(var(${m[1]}-rgb, ${rgb}),${a})` : `rgba(${rgb},${a})`;
}
