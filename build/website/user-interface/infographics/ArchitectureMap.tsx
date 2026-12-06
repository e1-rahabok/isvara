'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from '@/user-interface/frame/PageLink';
import type { ArchView } from '@/site-logic/infographics/architectureView';
import { routeArrows } from '@/site-logic/infographics/architectureRoute.mjs';
import './architecture-map.css';

// The infographic "How Isvara works" (R-CONTENT-030): the boxes in three bands, a click opens one box at a time, and the lines between
// boxes are drawn from the boxes' measured places. Every word is in the view, read from wording/how-its-built.md by the page's server code.
// The same text, closed, sits under the drawing, in the page's HTML, so a reader without scripts has all of it.

const WIDE = '(min-width: 1000px)';

type Drawn = { id: string; d: string };

export function ArchitectureMap({ view }: { view: ArchView }) {
  const [open, setOpen] = useState<string | null>(null);
  const [wide, setWide] = useState(false);
  const [drawn, setDrawn] = useState<{ w: number; h: number; lines: Drawn[] }>({ w: 0, h: 0, lines: [] });
  const bandsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const m = window.matchMedia(WIDE);
    const on = () => setWide(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);

  const draw = useCallback(() => {
    const root = bandsRef.current;
    if (!root) return;
    const base = root.getBoundingClientRect();
    const rect: Record<string, { x: number; y: number; w: number; h: number }> = {};
    const band: Record<string, number> = {};
    const order: Record<string, number> = {};
    view.bands.forEach((b, bi) => b.boxes.forEach((box, i) => {
      const el = root.querySelector<HTMLElement>(`[data-arch-box="${box.id}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      rect[box.id] = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
      band[box.id] = bi;
      order[box.id] = i;
    }));
    const lines = routeArrows(view.arrows, rect, band, order, { w: base.width, h: base.height }) as Drawn[];
    setDrawn((p) => (p.w === base.width && p.h === base.height && JSON.stringify(p.lines) === JSON.stringify(lines) ? p : { w: base.width, h: base.height, lines }));
  }, [view]);

  useLayoutEffect(() => {
    if (!wide) return;
    draw();
    const root = bandsRef.current;
    if (!root) return;
    const ro = new ResizeObserver(draw);
    ro.observe(root);
    root.querySelectorAll('li').forEach((li) => ro.observe(li));
    window.addEventListener('resize', draw);
    return () => { ro.disconnect(); window.removeEventListener('resize', draw); };
  }, [wide, open, draw]);

  const toggle = (id: string) => setOpen((o) => (o === id ? null : id));

  return (
    <section className="arch" aria-labelledby="architecture-heading" data-architecture>
      <h2 id="architecture-heading">{view.title}</h2>
      <p>{view.intro}</p>
      <p className="arch-hint">{view.hint}</p>
      <div className="arch-bands" ref={bandsRef}>
        {wide ? (
          <svg className="arch-arrows" aria-hidden="true" focusable="false" viewBox={`0 0 ${drawn.w || 1} ${drawn.h || 1}`} preserveAspectRatio="none">
            <defs>
              <marker id="arch-tip" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" fill="var(--mute)" />
              </marker>
            </defs>
            <g fill="none" stroke="var(--mute)" strokeWidth="1.6" markerEnd="url(#arch-tip)">
              {drawn.lines.map((l) => <path key={l.id} d={l.d} data-arrow={l.id} />)}
            </g>
          </svg>
        ) : null}
        {view.bands.map((band, bi) => (
          <div key={band.id} style={{ display: 'contents' }}>
            {bi > 0 ? <span className="arch-down" aria-hidden="true" data-band-arrow>↓</span> : null}
            <div className="arch-band" data-band={band.id}>
              <h3 className="arch-band-name">{band.name}</h3>
              <ul className="arch-list">
                {band.boxes.map((box) => {
                  const isOpen = open === box.id;
                  return (
                    <li key={box.id}>
                      <button type="button" className="arch-box" data-arch-box={box.id} aria-expanded={isOpen} aria-controls={`arch-detail-${box.id}`} onClick={() => toggle(box.id)}>
                        <span className="arch-title">{box.title}</span>
                        <span className="arch-line">{box.line}</span>
                      </button>
                      <div className="arch-detail" id={`arch-detail-${box.id}`} hidden={!isOpen}>
                        <p>{box.detail}</p>
                        {box.runsOn.length ? (
                          <>
                            <h4>{view.runsOnLabel}</h4>
                            <ul>
                              {box.runsOn.map((p) => (
                                <li key={p.id}><a href={p.href} target="_blank" rel="noopener noreferrer">{p.name}</a></li>
                              ))}
                            </ul>
                          </>
                        ) : null}
                        {box.links.length ? (
                          <>
                            <h4>{view.readMoreLabel}</h4>
                            <ul>
                              {box.links.map((l) => (
                                <li key={l.href}>
                                  {l.external
                                    ? <a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a>
                                    : <Link href={l.href}>{l.label}</Link>}
                                </li>
                              ))}
                            </ul>
                          </>
                        ) : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        ))}
      </div>
      <details className="arch-text" data-architecture-text>
        <summary>{view.text.title}</summary>
        <h3>{view.text.boxesTitle}</h3>
        <ul>
          {view.bands.flatMap((b) => b.boxes).map((box) => (
            <li key={box.id} data-text-box={box.id}><strong>{box.title}.</strong> {box.line} {box.detail}</li>
          ))}
        </ul>
        <h3>{view.text.arrowsTitle}</h3>
        <ul>
          {view.arrows.map((a) => <li key={a.id} data-text-arrow={a.id}>{a.text}</li>)}
        </ul>
      </details>
    </section>
  );
}
