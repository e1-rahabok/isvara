'use client';

import { useEffect, useRef, useState } from 'react';
import { MONO } from '../frame/ui';

export type OutlineItem = { anchor: string; title: string; level: number };

// Headings at or above this line (px from the viewport top) count as read. Anchor jumps land
// headings at the reader's scroll-margin-top (96px, user-interface/styles/signal.css .sig-prose), so a clicked entry
// lights up straight away.
const LINE = 128;

// The reader's "On this page" outline with in-page scroll-spy (the Signal port of ReaderChrome's
// outline): the current section is the last heading above the fold line. Entries stay plain #anchor
// links, so the browser jumps natively and the URL can be shared.
export function ReaderOutline({ items }: { items: OutlineItem[] }) {
  const [active, setActive] = useState('');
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

  // Keep the current entry visible inside the outline's own scroll box on dense pages. The box is
  // scrolled directly (not scrollIntoView), so the window never moves under the reader.
  useEffect(() => {
    const box = listRef.current;
    if (!box || !active || box.scrollHeight <= box.clientHeight) return;
    const link = box.querySelector<HTMLElement>(`[data-anchor="${CSS.escape(active)}"]`);
    if (!link) return;
    const b = box.getBoundingClientRect(), l = link.getBoundingClientRect();
    if (l.top < b.top || l.bottom > b.bottom) box.scrollTop += l.top - b.top - box.clientHeight / 3;
  }, [active]);

  return (
    <>
      <div style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' }}>On this page</div>
      <div ref={listRef} style={{ display: 'flex', flexDirection: 'column', gap: '3px', minHeight: '0', overflowY: 'auto', fontSize: '14px', borderLeft: '1px solid rgba(var(--line-rgb),.1)' }}>
        {items.map((o) => {
          const on = o.anchor === active;
          return (
            <a
              key={o.anchor}
              href={`#${o.anchor}`}
              data-anchor={o.anchor}
              aria-current={on ? 'location' : undefined}
              className="h-text-accent"
              style={{ display: 'block', marginLeft: '-1px', padding: `3px 0 3px ${12 + Math.max(0, o.level - 2) * 12}px`, borderLeft: `2px solid ${on ? 'var(--accent)' : 'transparent'}`, color: on ? 'var(--accent)' : 'var(--ink3)', lineHeight: 1.4, transition: 'color .2s,border-color .2s' }}
            >
              {o.title}
            </a>
          );
        })}
      </div>
    </>
  );
}
