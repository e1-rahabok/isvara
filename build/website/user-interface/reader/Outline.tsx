'use client';

import { useEffect, useRef, useState } from 'react';

export type OutlineItem = { anchor: string; title: string; level: number };

// Headings at or above this line (px from the viewport top) count as read. Anchor jumps land
// headings at the reader's scroll-margin-top (96px, user-interface/styles/signal.css .sig-prose), so a clicked entry
// lights up straight away.
const LINE = 128;

// The headings of the section in view, nested under it in the left list (R-CONTENT-031), with
// in-page scroll-spy: the current heading is the last one above the fold line. Entries stay plain
// #anchor links, so the browser jumps natively and the URL can be shared. Above FOLD_ABOVE headings
// the list is folded behind "Headings in this section"; the fold is a button, and the links stay in
// the page text for crawlers.
const FOLD_ABOVE = 8;

export function ReaderOutline({ items }: { items: OutlineItem[] }) {
  const [active, setActive] = useState('');
  const folded = items.length > FOLD_ABOVE;
  const top = Math.min(...items.map((o) => o.level));
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const key = items.map((o) => o.anchor).join('|');

  useEffect(() => {
    const anchors = key ? key.split('|') : [];
    const els: (HTMLElement | null)[] = anchors.map(() => null);
    let raf = 0;
    const update = () => {
      raf = 0;
      // Document order, so scanning from the end and stopping at the first heading above the line
      // gives the current section in one layout read on most scroll positions.
      let out = '';
      for (let i = anchors.length - 1; i >= 0; i--) {
        const el = els[i] ?? (els[i] = document.getElementById(anchors[i]));
        if (el && el.getBoundingClientRect().top < LINE) { out = anchors[i]; break; }
      }
      setActive(out);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    // A reload lands mid-page without a scroll event: the browser restores the position before
    // hydration, and the continue-reading restore then scrolls to the same spot. Look again once
    // that and the figures' layout have settled.
    const late = [window.setTimeout(onScroll, 300), window.setTimeout(onScroll, 1200)];
    return () => {
      cancelAnimationFrame(raf);
      late.forEach((t) => window.clearTimeout(t));
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [key]);

  // Keep the current entry visible inside the left list's scroll box on dense pages. The box is
  // scrolled directly (not scrollIntoView), so the window never moves under the reader.
  useEffect(() => {
    const box = listRef.current?.closest('nav');
    if (!box || !active || (folded && !open) || box.scrollHeight <= box.clientHeight) return;
    const link = box.querySelector<HTMLElement>(`[data-anchor="${CSS.escape(active)}"]`);
    if (!link) return;
    const b = box.getBoundingClientRect(), l = link.getBoundingClientRect();
    if (l.top < b.top || l.bottom > b.bottom) box.scrollTop += l.top - b.top - box.clientHeight / 3;
  }, [active, folded, open]);

  return (
    <div style={{ margin: '4px 0 6px 10px' }}>
      {folded && (
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="h-text-accent" style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%', padding: '5px 0 5px 12px', textAlign: 'left', fontSize: '13px', color: 'var(--mute2)' }}>
          <span style={{ flex: '1' }}>Headings in this section ({items.length})</span>
          <span aria-hidden="true" style={{ color: 'var(--accent)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▾</span>
        </button>
      )}
      <div ref={listRef} hidden={folded && !open} style={{ display: folded && !open ? 'none' : 'flex', flexDirection: 'column', gap: '2px', fontSize: '13px', borderLeft: '1px solid rgba(var(--line-rgb),.1)' }}>
        {items.map((o) => {
          const on = o.anchor === active;
          return (
            <a
              key={o.anchor}
              href={`#${o.anchor}`}
              data-anchor={o.anchor}
              aria-current={on ? 'location' : undefined}
              className="h-text-accent"
              style={{ display: 'block', marginLeft: '-1px', padding: `3px 0 3px ${12 + Math.max(0, o.level - top) * 12}px`, borderLeft: `2px solid ${on ? 'var(--accent)' : 'transparent'}`, color: on ? 'var(--accent)' : 'var(--ink3)', lineHeight: 1.4, transition: 'color .2s,border-color .2s' }}
            >
              {o.title}
            </a>
          );
        })}
      </div>
    </div>
  );
}
