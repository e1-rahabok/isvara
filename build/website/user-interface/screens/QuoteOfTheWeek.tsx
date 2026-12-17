'use client';

import Link from '@/user-interface/frame/PageLink';
import { useEffect, useState } from 'react';
import { currentWeek } from '@/site-logic/practice/quoteWeek.mjs';
import { MONO } from '../frame/ui';
import { useWording } from '@/site-logic/wording/WordingProvider';

type Item = { subject: string; quote: string; strike: string | null; source: string; correction: string | null };

/** The quote of the week, inside the answer's box on the home page (R-SITE-012, R-SITE-013). One quote: for a week with a mistake, the common
 *  belief, in red, and under it a correction block of two to three sentences (the author, 2026-12-07); for a method, the author's sentence alone. The server draws the week it knows;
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
  const wording = useWording();
  return (
    <Link href={`/week/${now.id}`} className="sig-btn" data-quote-of-the-week style={{ display: 'block', textAlign: 'left', textDecoration: 'none', color: 'var(--ink)' }}>
      <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '10px' }}>{wording('home', 'quote-label')}</span>
      {q.strike ? (
        <span data-quote data-wrong-line style={{ display: 'block', color: 'var(--red)', fontSize: 'clamp(18px,1.7vw,21px)', lineHeight: 1.4, fontWeight: 600 }}>“{q.strike}”</span>
      ) : (
        <span data-quote data-source="book" style={{ display: 'block', fontSize: 'clamp(18px,1.7vw,21px)', lineHeight: 1.4, fontWeight: 600 }}>“{q.quote}”</span>
      )}
      {q.strike && q.correction && (
        <span data-correction className="home-correction" style={{ display: 'block' }}>
          <b style={{ fontWeight: 600 }}>{wording('home', 'correction-intro')}</b> <span data-source="author">{q.correction}</span>
        </span>
      )}
    </Link>
  );
}
