'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { currentWeek } from '@/site-logic/practice/quoteWeek.mjs';
import { MONO } from '../frame/ui';

type Item = { subject: string; quote: string; strike: string | null; source: string };

/** The quote of the week on the home page (R-SITE-012, R-SITE-013). The server draws the week it knows;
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
    <section aria-label="Quote of the week" style={{ maxWidth: '980px', margin: '0 auto', padding: '28px clamp(18px,4vw,56px)' }}>
      <Link href={`/week/${now.id}`} className="sig-btn" data-quote-of-the-week style={{ display: 'block', textAlign: 'left', textDecoration: 'none', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '10px', padding: '22px 24px', background: 'var(--panel)', color: 'var(--ink)' }}>
        <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: '10px' }}>Quote of the week</span>
        {q.strike && <s style={{ display: 'block', color: 'var(--mute)', fontSize: '15px', marginBottom: '6px' }}>“{q.strike}”</s>}
        <span style={{ display: 'block', fontSize: 'clamp(19px,2.4vw,24px)', lineHeight: 1.35, fontWeight: 600 }}>“{q.quote}”</span>
        <span style={{ display: 'block', marginTop: '10px', fontSize: '14px', color: 'var(--mute)' }}>Open the page for this quote</span>
      </Link>
      <p style={{ margin: '12px 0 0', fontSize: '14.5px' }}><Link href="/leaders" className="h-text-accent" style={{ color: 'var(--accent)', fontWeight: 600 }}>All the author’s SP5 corrections, for leaders →</Link></p>
    </section>
  );
}
