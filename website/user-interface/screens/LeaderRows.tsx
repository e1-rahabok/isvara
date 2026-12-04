'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

// The eleven corrections of /leaders (R-SITE-014), one row each. A struck line shows only on a row the author has accepted; a row with
// no section shows its line and no link. On paper every link's address is written out beside it (T-SITE-014b).
export type LeaderRow = { n: number; line: string; strike: string | null; accepted: boolean; method: boolean; section: { title: string; href: string } | null };

const MONO = 'var(--font-mono, ui-monospace, monospace)';

export function LeaderRows({ rows }: { rows: LeaderRow[] }) {
  // The origin is known only in the browser; until then the address on paper is the path.
  const [origin, setOrigin] = useState('');
  useEffect(() => { setOrigin(window.location.origin); }, []);
  return (
    <>
      <style>{`.leaders-print{display:none}@media print{.leaders-print{display:inline;font-family:${MONO};font-size:11px;word-break:break-all}.leaders-screen{display:none!important}}`}</style>
      <ol style={{ listStyle: 'none', margin: '0', padding: '0', borderTop: '1px solid rgba(var(--line-rgb),.14)' }}>
        {rows.map((r) => (
          <li key={r.n} data-leader-row={r.n} style={{ display: 'flex', gap: '16px', padding: '22px 0', borderBottom: '1px solid rgba(var(--line-rgb),.14)', breakInside: 'avoid' }}>
            <span style={{ flex: 'none', minWidth: '22px', fontFamily: MONO, fontSize: '12px', color: 'var(--dim)' }}>{r.n}</span>
            <div style={{ minWidth: '0' }}>
              {r.accepted && r.strike && (
                <p data-strike style={{ margin: '0 0 8px', fontSize: '15px', color: 'var(--mute)' }}><s>{r.strike}</s></p>
              )}
              <p style={{ margin: '0', fontSize: '19px', lineHeight: '1.5', letterSpacing: '-.01em' }}>{r.line}</p>
              {r.section && (
                <p style={{ margin: '10px 0 0', fontSize: '14.5px' }}>
                  <Link href={r.section.href} className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: '600' }}>Read it in the Book →</Link>
                  <span className="leaders-print"> {r.section.title}: {origin}{r.section.href}</span>
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}
