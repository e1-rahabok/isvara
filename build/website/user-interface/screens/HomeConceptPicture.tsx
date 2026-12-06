'use client';

import Link from '@/user-interface/frame/PageLink';
import { useWording } from '@/site-logic/wording/WordingProvider';

// The big picture of the home page (R-SITE-002): the concept page's drawing of the parts, cut down to six short names and the same arrows. The whole
// drawing is one link to /concept. The words come from wording/home.md; the drawing holds no other text. Every colour is a variable
// of the theme, so it reads in the light and the dark theme.
const W = 114;
const H = 44;
const WORKSHOP_W = 124;
const BOXES = [
  { key: 'book', x: 4, y: 78 },
  { key: 'brain', x: 136, y: 78, accent: true },
  { key: 'site', x: 268, y: 8 },
  { key: 'data', x: 268, y: 78 },
  { key: 'demo', x: 268, y: 148 },
  { key: 'workshop', x: 400, y: 78, w: WORKSHOP_W },
];
// The arrows of the concept drawing (the author, 2026-12-06): the Workshop comes last, at the right end level with the AI Brain, and uses the
// Book, the Site and the Demo; the Site is fed by the Book as well as by the AI Brain. No arrow runs through a box. qa/test-home.mjs reads data-arrow.
const ARROWS = [
  { id: 'book>brain', d: 'M118,100 H134' },
  { id: 'book>site', d: 'M61,78 V20 H266' },
  { id: 'brain>site', d: 'M250,100 H259 V36 H266' },
  { id: 'brain>data', d: 'M250,100 H266' },
  { id: 'brain>demo', d: 'M250,100 H259 V170 H266' },
  { id: 'data>demo', d: 'M325,122 V146' },
  { id: 'book>workshop', d: 'M61,122 V214 H462 V124' },
  { id: 'demo>workshop', d: 'M382,170 H391 V108 H398' },
  { id: 'site>workshop', d: 'M382,30 H391 V92 H398' },
];

export function HomeConceptPicture() {
  const wording = useWording();
  const names: Record<string, string> = {
    book: wording('home', 'picture-book'),
    workshop: wording('home', 'picture-workshop'),
    brain: wording('home', 'picture-brain'),
    site: wording('home', 'picture-site'),
    data: wording('home', 'picture-data'),
    demo: wording('home', 'picture-demo'),
  };
  return (
    <Link href="/concept" data-home-picture aria-label={wording('home', 'picture-link-label')} className="home-top-side home-concept desktop-only">
      <svg viewBox="0 0 526 224" aria-hidden="true" focusable="false" style={{ display: 'block', width: '100%', height: 'auto' }}>
        <defs>
          <marker id="home-concept-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill="var(--mute)" />
          </marker>
        </defs>
        <g stroke="var(--mute)" strokeWidth="1.8" fill="none" markerEnd="url(#home-concept-arrow)">
          {ARROWS.map((r) => <path key={r.id} d={r.d} data-arrow={r.id} />)}
        </g>
        {BOXES.map((b) => (
          <g key={b.key}>
            <rect data-box={b.key} x={b.x} y={b.y} width={b.w ?? W} height={H} rx="8" fill="var(--panel2)" stroke={b.accent ? 'var(--accent)' : 'rgba(var(--line-rgb),.45)'} strokeWidth={b.accent ? 2.6 : 1.4} />
            <text x={b.x + (b.w ?? W) / 2} y={b.y + H / 2} textAnchor="middle" dominantBaseline="central" fontSize="17.5" fontWeight="500" fill="var(--ink)">{names[b.key]}</text>
          </g>
        ))}
      </svg>
    </Link>
  );
}
