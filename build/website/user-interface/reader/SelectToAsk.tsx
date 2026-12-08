'use client';

import { useEffect, useRef, useState } from 'react';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';
import { useWording } from '@/site-logic/wording/WordingProvider';

// Select-to-ask for the reader (the Signal port of components/SelectToAsk.tsx): highlight a passage
// in the article and a small "Ask about this" button floats above the selection. Like the original
// it SEEDS the question rather than sending it: the quoted passage lands in the Ask screen's
// composer, ready to edit, and the reader's chapter goes with it as grounding (see ReaderSession).
// Scoped to selections inside the article (.prose) only.
export function ReaderSelectToAsk({ pageTitle }: { pageTitle: string }) {
  const { S, set, go } = useSig();
  const wording = useWording();
  const overlay = S.palette;
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const textRef = useRef('');

  useEffect(() => {
    if (overlay) {
      setPos(null);
      return; // stand down while the palette or an overlay is open above the page
    }
    let t: number | undefined;
    const update = () => {
      const sel = document.getSelection();
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) return setPos(null);
      const text = sel.toString().replace(/\s+/g, ' ').trim();
      if (text.length < 8 || text.length > 1500) return setPos(null); // too little to quote / whole-page sweep
      const node = sel.anchorNode;
      const el = node instanceof Element ? node : node?.parentElement;
      if (!el || !el.closest('.prose')) return setPos(null); // only article text, not chrome/UI
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      if (!rect || (rect.width === 0 && rect.height === 0)) return setPos(null);
      textRef.current = text;
      setPos({
        x: Math.min(Math.max(rect.left + rect.width / 2, 92), window.innerWidth - 92),
        y: Math.max(rect.top - 48, 80), // stay clear of the sticky header
      });
    };
    // Debounced: selectionchange fires continuously while dragging (and per-handle-move on touch).
    const onSel = () => {
      window.clearTimeout(t);
      t = window.setTimeout(update, 200);
    };
    document.addEventListener('selectionchange', onSel);
    window.addEventListener('scroll', onSel, true);
    window.addEventListener('resize', onSel);
    return () => {
      document.removeEventListener('selectionchange', onSel);
      window.removeEventListener('scroll', onSel, true);
      window.removeEventListener('resize', onSel);
      window.clearTimeout(t);
    };
  }, [overlay]);

  if (!pos) return null;
  return (
    <button
      type="button"
      onMouseDown={(e) => e.preventDefault()} // don't collapse the selection before the click lands
      onClick={() => {
        const q = textRef.current;
        const quote = q.length > 320 ? q.slice(0, 320).trimEnd() + '…' : q;
        setPos(null);
        set({ draft: wording('read-page', 'ask-question', { title: pageTitle, quote }) });
        go('ask', true);
      }}
      aria-label={wording('read-page', 'ask-button-label')}
      className="h-fill"
      style={{
        position: 'fixed', left: `${pos.x}px`, top: `${pos.y}px`, translate: '-50% 0', zIndex: 45, // translate, not transform: isv-rise animates transform
        display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 13px 6px 6px',
        border: '0', borderRadius: '999px', background: 'var(--accent-fill)', color: '#0e1014',
        fontSize: '13.5px', fontWeight: '600', whiteSpace: 'nowrap',
        boxShadow: '0 14px 30px -14px rgba(var(--shadow-rgb),calc(.9 * var(--shadow-k)))', animation: 'isv-rise .18s ease both',
      }}
    >
      <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'rgba(14,16,20,.14)', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: '9.5px', fontWeight: '600' }}>›</span>
      {wording('read-page', 'ask-button')}
    </button>
  );
}
