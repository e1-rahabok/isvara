'use client';

import Link from '@/user-interface/frame/PageLink';
import { useEffect, useState } from 'react';
import { currentWeek } from '@/site-logic/practice/quoteWeek.mjs';
import { MONO } from '../frame/ui';

type Item = { subject: string; quote: string; strike: string | null; source: string };

/** The quote of the week, inside the answer's box on the home page (R-SITE-012, R-SITE-013). The server draws the week it knows;
 *  the browser corrects it at once, so the quote changes on Monday at 00:00 in Singapore with no build. */
export function QuoteOfTheWeek({ items, initial }: { items: Item[]; initial: { index: number; id: string } }) {
  const [now, setNow] = useState(initial);
  useEffect(() => {
    const tick = () => {
      const w = currentWeek(new Date(), items.length) as { index: number; id: string };
      setNow((was) => (was.id === w.id ? was : { index: w.index, id: w.id }));
    };
    tick();
    const t = setInterval(tick, 60000);
    return () => clearInterval(t);
  }, [items.length]);
  const q = items[now.index];
  return (
    <Link href={`/week/${now.id}`} className="sig-btn" data-quote-of-the-week style={{ display: 'block', textAlign: 'left', textDecoration: 'none', color: 'var(--ink)' }}>
      <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '10px' }}>Quote of the week</span>
      {q.strike && (
        <>
          <span data-wrong-line style={{ display: 'block', color: 'var(--red)', fontSize: '15px', marginBottom: '6px' }}>“{q.strike}”</span>
          <span data-wrong-label style={{ display: 'block', fontFamily: MONO, fontSize: '12px', fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '6px' }}>Wrong</span>
        </>
      )}
      <span data-source="book" style={{ display: 'block', fontSize: 'clamp(18px,1.7vw,21px)', lineHeight: 1.4, fontWeight: 600 }}>“{q.quote}”</span>
      <span style={{ display: 'block', marginTop: '10px', fontSize: '14px', color: 'var(--mute)' }}>Open the page for this quote</span>
    </Link>
  );
}
