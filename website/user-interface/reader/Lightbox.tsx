'use client';

import { useEffect, useRef, useState } from 'react';
import { useSig } from '../frame/store';
import { MONO } from '../frame/ui';

// Figure lightbox for the reader (the Signal port of components/Lightbox.tsx): click any figure in
// the article to view it full size; click the image to toggle natural-size zoom (the box scrolls),
// Escape, the Close button or the backdrop closes it. Wired by event delegation, so the
// server-rendered <img>s need no client props. Drawn in this design's tokens, so it follows both
// themes; it sits above the header and the Ask iO button (z 40) and below the ⌘K palette and the
// "Powered by" overlay (z 60), and stands down on Escape while either of those is open above it.
export function ReaderLightbox() {
  const [img, setImg] = useState<{ src: string; alt: string } | null>(null);
  const [zoom, setZoom] = useState(false);
  const { S } = useSig();
  const aboveRef = useRef(false);
  aboveRef.current = S.palette || S.stack;
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const t = e.target;
      if (t instanceof HTMLImageElement && t.closest('.prose')) {
        e.preventDefault();
        setImg({ src: t.currentSrc || t.src, alt: t.alt || '' });
        setZoom(false);
      }
    }
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (!img) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Move focus into the dialog, and hand it back to wherever it was when the figure closes.
    const prevFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    // Capture phase + stopPropagation: Escape closes only the figure. Tab stays on the one control.
    const onKey = (e: KeyboardEvent) => {
      if (aboveRef.current) return; // the palette / overlay above owns the keyboard
      if (e.key === 'Escape') {
        e.stopPropagation();
        setImg(null);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey, true);
      prevFocus?.focus({ preventScroll: true });
    };
  }, [img]);

  if (!img) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={img.alt ? `Figure: ${img.alt}` : 'Figure'}
      onClick={() => setImg(null)}
      style={{ position: 'fixed', inset: '0', zIndex: 55, display: 'flex', flexDirection: 'column', background: 'rgba(var(--bg-rgb),.94)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}
    >
      <div style={{ flex: 'none', display: 'flex', alignItems: 'center', gap: '12px', padding: '14px clamp(16px,3vw,28px)' }}>
        <span style={{ flex: '1', minWidth: '0', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)' }}>
          {zoom ? 'Click the figure to fit' : 'Click the figure to zoom'} · Esc closes
        </span>
        <button
          ref={closeRef}
          type="button"
          onClick={() => setImg(null)}
          aria-label="Close"
          className="h-line32"
          style={{ width: '36px', height: '36px', flex: 'none', display: 'grid', placeItems: 'center', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '8px', background: 'var(--panel)', color: 'var(--ink)' }}
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
        </button>
      </div>
      <div style={{ flex: '1', minHeight: '0', overflow: 'auto', display: 'flex', padding: '0 clamp(12px,3vw,28px) 18px', animation: 'isv-rise .2s ease both' }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={img.src}
          alt={img.alt}
          onClick={(e) => {
            e.stopPropagation(); // clicking the figure toggles zoom; only the backdrop closes
            setZoom((z) => !z);
          }}
          style={
            zoom
              ? { margin: 'auto', cursor: 'zoom-out', borderRadius: '10px', maxWidth: 'none' }
              : { margin: 'auto', maxWidth: '94vw', maxHeight: '82vh', objectFit: 'contain', cursor: 'zoom-in', borderRadius: '10px' }
          }
        />
      </div>
      {img.alt && (
        <div style={{ flex: 'none', padding: '0 24px 18px', textAlign: 'center', fontFamily: MONO, fontSize: '12px', lineHeight: '1.5', color: 'var(--mute)' }}>{img.alt}</div>
      )}
    </div>
  );
}
