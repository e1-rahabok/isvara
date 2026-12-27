'use client';

import { useWording } from '@/site-logic/wording/WordingProvider';

// The six steps of spec-driven development, on the Spec-driven Development card of the home page (R-SITE-002, T-SITE-002i; R-CONTENT-035):
// six boxes joined by arrows, left to right, in the style of the Big Picture. The words come from wording/home.md; the drawing holds no other
// text. Every colour is a variable of the theme. The drawing is part of the card's link, so it is not a link of its own.
const W = 134;
const H = 44;
const STEP = 160;

export function HomeMethodDiagram() {
  const wording = useWording();
  const names = [
    wording('home', 'built-step-set-up'),
    wording('home', 'built-step-need'),
    wording('home', 'built-step-specify'),
    wording('home', 'built-step-build'),
    wording('home', 'built-step-test'),
    wording('home', 'built-step-correct'),
  ];
  const width = 5 * STEP + W + 4;
  return (
    <svg data-home-method viewBox={`0 0 ${width} 60`} role="img" aria-label={wording('home', 'built-diagram-label')} focusable="false" style={{ display: 'block', width: '100%', maxWidth: '860px', height: 'auto', marginTop: '16px' }} width={width} height={60}>
      <defs>
        <marker id="home-method-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--mute)" />
        </marker>
      </defs>
      <g stroke="var(--mute)" strokeWidth="1.8" fill="none" markerEnd="url(#home-method-arrow)">
        {names.slice(0, -1).map((n, i) => <path key={n} data-arrow={`${i}>${i + 1}`} d={`M${2 + i * STEP + W + 2},30 H${2 + (i + 1) * STEP - 2}`} />)}
      </g>
      {names.map((n, i) => (
        <g key={n}>
          <rect data-box={i} x={2 + i * STEP} y={8} width={W} height={H} rx="8" fill="var(--panel2)" stroke="rgba(var(--line-rgb),.45)" strokeWidth="1.4" />
          <text x={2 + i * STEP + W / 2} y={8 + H / 2} textAnchor="middle" dominantBaseline="central" fontSize="17.5" fontWeight="500" fill="var(--ink)">{n}</text>
        </g>
      ))}
    </svg>
  );
}

// The four stages of the Build Your AI guide, on its card of the home page (R-SITE-026): find, recall, shape, share.
// The same style as the drawing above; no text beyond the four names, no box for the Book.
const STAGE_W = 180;
const STAGE_STEP = 230;

export function HomeBuildAiDiagram() {
  const wording = useWording();
  const names = [
    wording('home', 'build-ai-step-find'),
    wording('home', 'build-ai-step-recall'),
    wording('home', 'build-ai-step-shape'),
    wording('home', 'build-ai-step-share'),
  ];
  const width = 3 * STAGE_STEP + STAGE_W + 4;
  return (
    <svg data-home-build-ai-diagram viewBox={`0 0 ${width} 60`} role="img" aria-label={wording('home', 'build-ai-diagram-label')} focusable="false" style={{ display: 'block', width: '100%', maxWidth: '860px', height: 'auto', marginTop: '16px' }} width={width} height={60}>
      <defs>
        <marker id="home-build-ai-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" fill="var(--mute)" />
        </marker>
      </defs>
      <g stroke="var(--mute)" strokeWidth="1.8" fill="none" markerEnd="url(#home-build-ai-arrow)">
        {names.slice(0, -1).map((n, i) => <path key={n} d={`M${2 + i * STAGE_STEP + STAGE_W + 2},30 H${2 + (i + 1) * STAGE_STEP - 2}`} />)}
      </g>
      {names.map((n, i) => (
        <g key={n}>
          <rect x={2 + i * STAGE_STEP} y={8} width={STAGE_W} height={44} rx="8" fill="var(--panel2)" stroke="rgba(var(--line-rgb),.45)" strokeWidth="1.4" />
          <text x={2 + i * STAGE_STEP + STAGE_W / 2} y={30} textAnchor="middle" dominantBaseline="central" fontSize="17.5" fontWeight="500" fill="var(--ink)">{n}</text>
        </g>
      ))}
    </svg>
  );
}
