'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import Link from '@/user-interface/frame/PageLink';
import type { ArchView, ArchFigure } from '@/site-logic/infographics/architectureView';
import { routeArrows } from '@/site-logic/infographics/architectureRoute.mjs';
import { Key } from '@/user-interface/infographics/Key';
import './architecture-map.css';

// The infographic "How Isvara works" (R-CONTENT-030): two pictures, each with its boxes in bands. A click opens one box at a time, and the
// lines between boxes are drawn from the boxes' measured places, with rounded corners and a shaft behind each arrowhead. Every word is in the view, read from wording/how-its-built.md by the page's server code.
// The same text, closed, sits under the drawing, in the page's HTML, so a reader without scripts has all of it.

const WIDE = '(min-width: 1000px)';

type Drawn = { id: string; d: string };

function Figure({ figure, view, open, toggle, wide }: { figure: ArchFigure; view: ArchView; open: string | null; toggle: (id: string) => void; wide: boolean }) {
  const [drawn, setDrawn] = useState<{ w: number; h: number; lines: Drawn[] }>({ w: 0, h: 0, lines: [] });
  const bandsRef = useRef<HTMLDivElement | null>(null);

  const draw = useCallback(() => {
    const root = bandsRef.current;
    if (!root) return;
    const base = root.getBoundingClientRect();
    const rect: Record<string, { x: number; y: number; w: number; h: number }> = {};
    const full: Record<string, { y: number; h: number }> = {};
    const band: Record<string, number> = {};
    figure.bands.forEach((b, bi) => [...b.boxes.map((x) => x.id), ...b.anchors.map((x) => x.id)].forEach((id) => {
      const el = root.querySelector<HTMLElement>(`[data-arch-box="${id}"], [data-arch-anchor="${id}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      rect[id] = { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
      const li = el.closest('li')?.getBoundingClientRect();
      full[id] = li ? { y: li.top - base.top, h: li.height } : { y: rect[id].y, h: rect[id].h };
      band[id] = bi;
    }));
    const lines = routeArrows(figure.arrows, rect, band, full) as Drawn[];
    setDrawn((p) => (p.w === base.width && p.h === base.height && JSON.stringify(p.lines) === JSON.stringify(lines) ? p : { w: base.width, h: base.height, lines }));
  }, [figure]);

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

  const markerId = `arch-tip-${figure.id}`;
  return (
    <div className="arch-figure" data-figure={figure.id}>
      <h3 className="arch-figure-title">{figure.title}</h3>
      <p className="arch-figure-intro">{figure.intro}</p>
      <Key title={view.legend.title} items={view.legend.items.map((i) => ({ id: i.system, system: i.system, label: i.label }))} note={view.legend.line} />
      <div className="arch-bands" ref={bandsRef} style={{ '--cols': figure.bands.length } as React.CSSProperties}>
        {wide ? (
          <svg className="arch-arrows" aria-hidden="true" focusable="false" viewBox={`0 0 ${drawn.w || 1} ${drawn.h || 1}`} preserveAspectRatio="none">
            <defs>
              <marker id={markerId} markerUnits="userSpaceOnUse" viewBox="0 0 14 12" refX="14" refY="6" markerWidth="14" markerHeight="12" orient="auto">
                <path d="M0,0 L14,6 L0,12 z" fill="var(--mute)" />
              </marker>
            </defs>
            <g fill="none" stroke="var(--mute)" strokeWidth="1.8" strokeLinecap="butt" strokeLinejoin="round" markerEnd={`url(#${markerId})`}>
              {drawn.lines.map((l) => <path key={l.id} d={l.d} data-arrow={l.id} />)}
            </g>
          </svg>
        ) : null}
        {figure.bands.map((band, bi) => {
          const before = figure.bands[bi - 1];
          return (
            <div key={band.id} style={{ display: 'contents' }}>
              {before && before.boxes.length && band.boxes.length ? <span className="arch-down" aria-hidden="true" data-band-arrow>↓</span> : null}
              <div className="arch-band" data-band={band.id}>
                <h4 className="arch-band-name" data-band-name={band.id} style={{ '--c': bi + 1 } as React.CSSProperties}>{band.name}</h4>
                <ul className="arch-list">
                  {band.anchors.map((a) => {
                    const row = figure.row[a.id];
                    const [r0, r1] = Array.isArray(row) ? row : [row, row];
                    return (
                      <li key={`anchor-${a.id}`} className="arch-anchor-item" style={{ '--c': bi + 1, '--r': r0 + 1, '--span': r1 - r0 + 1 } as React.CSSProperties}>
                        <div className="arch-anchor" data-arch-anchor={a.id} data-system={a.system}>
                          <span className="arch-title">{a.title}</span>
                          <span className="arch-line">{view.anchorNote}</span>
                        </div>
                      </li>
                    );
                  })}
                  {band.boxes.map((box) => {
                    const isOpen = open === box.id;
                    return (
                      <li key={box.id} style={{ '--c': bi + 1, '--r': (figure.row[box.id] as number) + 1, '--span': 1 } as React.CSSProperties}>
                        <button type="button" className="arch-box" data-system={box.system} data-arch-box={box.id} aria-expanded={isOpen} aria-controls={`arch-detail-${box.id}`} onClick={() => toggle(box.id)}>
                          <span className="arch-title">{box.title}</span>
                          <span className="arch-line">{box.line}</span>
                        </button>
                        <div className="arch-detail" id={`arch-detail-${box.id}`} hidden={!isOpen}>
                          <p>{box.detail}</p>
                          {box.runsOn.length ? (
                            <>
                              <h5>{view.runsOnLabel}</h5>
                              <ul>
                                {box.runsOn.map((p) => (
                                  <li key={p.id}><a href={p.href} target="_blank" rel="noopener noreferrer">{p.name}</a></li>
                                ))}
                              </ul>
                            </>
                          ) : null}
                          {box.links.length ? (
                            <>
                              <h5>{view.readMoreLabel}</h5>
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
          );
        })}
      </div>
    </div>
  );
}

export function ArchitectureMap({ view }: { view: ArchView }) {
  const [open, setOpen] = useState<string | null>(null);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const m = window.matchMedia(WIDE);
    const on = () => setWide(m.matches);
    on();
    m.addEventListener('change', on);
    return () => m.removeEventListener('change', on);
  }, []);

  const toggle = (id: string) => setOpen((o) => (o === id ? null : id));

  return (
    <section className="arch" aria-labelledby="architecture-heading" data-architecture>
      <h2 id="architecture-heading">{view.title}</h2>
      <p>{view.intro}</p>
      <p className="arch-hint">{view.hint}</p>
      {view.figures.map((f) => <Figure key={f.id} figure={f} view={view} open={open} toggle={toggle} wide={wide} />)}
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
