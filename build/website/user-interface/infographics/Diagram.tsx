'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';

// One drawing (R-DIAGRAM-001): the SVG the server drew, with its boxes as links. Hover, focus and a press show a box's short text
// under the drawing; a click, a tap or Enter opens the section it names. The same text is written under the drawing as a list.
export type BoxText = { name: string; label: string; text: string; href: string };

const HINT = 'Pick a box to read what it is. A click, a tap or Enter opens its section of the Book.';

export function Diagram({ svg, boxes, hint = HINT, detail = true }: { svg: string; boxes: BoxText[]; hint?: string; detail?: boolean }) {
  const original = Number(svg.match(/data-original="(\d+)"/)?.[1] ?? 0);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<string | null>(null);
  const [arrow, setArrow] = useState<string | null>(null);
  // One object for the life of the page: a new object each render makes React write the drawing again and drops the focus.
  const html = useMemo(() => ({ __html: svg }), [svg]);
  const box = boxes.find((b) => b.name === active);

  useEffect(() => {
    const root = ref.current?.querySelector('svg');
    if (!root) return;
    if (active) root.setAttribute('data-active', active); else root.removeAttribute('data-active');
    root.querySelectorAll('[data-link]').forEach((p) => p.classList.toggle('on', !!active && (p.getAttribute('data-link') ?? '').split('|').includes(active)));
  }, [active]);

  const tipOf = (t: EventTarget | null) => { const g = t instanceof Element ? t.closest('[data-arrow][data-tip]') : null; return g ? `${(g.getAttribute('data-link') ?? '').split('|').join(' to ')}. ${g.getAttribute('data-tip')}` : null; };
  const nameOf = (t: EventTarget | null) => (t instanceof Element ? t.closest('[data-box]')?.getAttribute('data-box') ?? null : null);

  return (
    <div className="dg-wrap">
      <style>{`
        .dg-wrap svg{display:block;width:100%;height:auto;max-width:560px;margin:0 auto}
        .dg-wrap .dg-original-frame{overflow-x:auto}
        .dg-wrap svg.dg-original{max-width:none;margin:0;min-width:var(--w)}
        .dg-pbox{cursor:pointer;outline:none}
        .dg-pbox rect,.dg-pbox text{pointer-events:all}
        [data-arrow] path{pointer-events:stroke}
        .dg-pbox:focus-visible rect:first-of-type{stroke:var(--accent);stroke-width:4}
        [data-arrow][data-tip]{cursor:help}
        .dg-icon{cursor:pointer;outline:none}
        .dg-icon:hover circle,.dg-icon:focus circle{stroke-width:4;fill:#E4F2F4}
        .dg-icon:focus-visible circle{stroke:var(--accent)}
        .dg-box{cursor:pointer;outline:none}
        .dg-box:hover rect,.dg-box:focus-visible rect{stroke-width:3.2;fill:var(--panel)}
        .dg-box:focus rect,.dg-box:focus-visible rect{stroke:var(--accent);stroke-width:4}
        .dg-wrap svg[data-diagram="level1"] .dg-box:hover rect,.dg-wrap svg[data-diagram="level1"] .dg-box:focus-visible rect{fill:#CFE8C8}
        .dg-chip{cursor:pointer;outline:none}
        .dg-chip:hover rect,.dg-chip:focus-visible rect{stroke-width:3.2;fill:#E4F2F4}
        .dg-chip:focus-visible rect{stroke:var(--accent);stroke-width:4}
        .dg-wrap svg[data-active] [data-link]{opacity:.18}
        .dg-wrap svg[data-active] [data-link].on{opacity:1;stroke-width:2.6}
      `}</style>
      <div
        ref={ref}
        className={original ? 'dg-original-frame' : undefined}
        style={original ? ({ '--w': `${original}px`, background: '#fff', borderRadius: '10px', border: '1px solid rgba(var(--line-rgb),.18)' } as React.CSSProperties) : undefined}
        dangerouslySetInnerHTML={html}
        onPointerOver={(e) => { const n = nameOf(e.target); if (n) { setActive(n); setArrow(null); } else { const a = tipOf(e.target); if (a) setArrow(a); } }}
        onPointerDown={(e) => { const n = nameOf(e.target); if (n) { setActive(n); setArrow(null); } else { const a = tipOf(e.target); if (a) setArrow(a); } }}
        onFocus={(e) => { const n = nameOf(e.target); if (n) setActive(n); }}
        onClick={(e) => {
          const a = e.target instanceof Element ? e.target.closest('a[href]') : null;
          if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
          e.preventDefault();
          router.push(a.getAttribute('href') as string);
        }}
      />
      {detail && <p data-detail aria-live="polite" style={{ margin: '14px 0 0', minHeight: '3.2em', fontSize: '15px', lineHeight: 1.55, color: box || arrow ? 'var(--ink)' : 'var(--mute)' }}>
        {arrow ? arrow : box ? <><strong>{box.label}.</strong> {box.text}</> : hint}
      </p>}
    </div>
  );
}
