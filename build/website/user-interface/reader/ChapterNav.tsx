'use client';

import { useState } from 'react';
import { MONO } from '../frame/ui';

/** The reader's chapter list. On a wide screen it is the left rail, always open; on a phone it would
 *  push the chapter itself a full screen down, so it folds behind one line naming where you are, and
 *  opens on a tap. The list is server-rendered either way (crawlable); only the fold is client-side. */
export function ChapterNav({ here, label, children }: { here: string; label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        className="sig-toc-toggle"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        style={{ display: 'flex', alignItems: 'center', gap: '10px', width: '100%', padding: '12px 14px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '10px', background: 'var(--panel)', textAlign: 'left' }}
      >
        <span style={{ fontFamily: MONO, fontSize: '11.5px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--mute)' }}>{label}</span>
        <span style={{ flex: '1', minWidth: '0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '14px', color: 'var(--ink)' }}>{here}</span>
        <span aria-hidden="true" style={{ color: 'var(--accent)', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>▾</span>
      </button>
      <div className="sig-toc-list" data-open={open || undefined}>{children}</div>
    </>
  );
}
