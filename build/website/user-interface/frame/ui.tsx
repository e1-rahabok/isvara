// Shared bits for the Signal screens. The design's inline styles are kept verbatim (as
// React style objects) so each screen can be diffed against "Isvara Signal v3"; hover states live
// in user-interface/styles/signal.css as h-* classes, because inline styles cannot express :hover.
import type { CSSProperties } from 'react';
import { NOT_OFFICIAL } from '@/site-logic/common/notOfficial';
export type { CSSProperties } from 'react';

export const MONO = 'var(--sig-mono),ui-monospace,monospace';
export const SANS = 'var(--sig-sans),system-ui,sans-serif';

/** The line a health check or a score carries (site-logic/common/notOfficial.ts says where). */
export function NotOfficial({ style }: { style?: CSSProperties }) {
  return <p style={{ margin: 0, fontFamily: MONO, fontSize: '11.5px', lineHeight: 1.5, color: 'var(--dim)', ...style }}>{NOT_OFFICIAL}</p>;
}

export function PulseDot() {
  return <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--accent)', animation: 'isv-pulse 2s infinite', display: 'inline-block' }} />;
}

export function Caret({ h = 18 }: { h?: number }) {
  return <span style={{ display: 'inline-block', width: 8, height: h, marginLeft: 3, verticalAlign: '-3px', background: 'var(--accent)', animation: 'isv-blink 1s steps(1) infinite' }} />;
}
