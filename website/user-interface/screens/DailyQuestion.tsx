'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { shareLine } from '@/site-logic/practice/dailyQuestion.mjs';
import { MONO } from '../frame/ui';

type Q = { id: string; title: string; claim: string; options: string[]; answer: number };
type Counts = { answered: number; right: number };

const remembered = (day: number): number | null => {
  try {
    const v = window.localStorage.getItem(`isvara:daily:${day}`);
    return v === null ? null : Number(v);
  } catch {
    return null;
  }
};

/** One question for everyone on a UTC day (R-PRACTICE-006). The pick stays in this browser, so a reload shows the result and counts the answer once. */
export function DailyQuestion({ day, date, q }: { day: number; date: string; q: Q }) {
  const [picked, setPicked] = useState<number | null>(null);
  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    const was = remembered(day);
    if (was !== null) setPicked(was);
    fetch(`/api/daily?day=${day}`).then((r) => r.json()).then((j) => j.ok && setCounts({ answered: j.answered, right: j.right })).catch(() => {});
  }, [day]);

  const answer = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    try {
      window.localStorage.setItem(`isvara:daily:${day}`, String(i));
    } catch {
      /* the answer still shows; it just is not remembered */
    }
    fetch('/api/daily', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ day, right: i === q.answer }) })
      .then((r) => r.json())
      .then((j) => j.ok && setCounts({ answered: j.answered, right: j.right }))
      .catch(() => {});
  };

  const done = picked !== null;
  const right = picked === q.answer;
  const share = shareLine(counts);
  return (
    <main style={{ maxWidth: '780px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      <p style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)', margin: '0 0 14px' }}>Daily question · {date}</p>
      <h1 style={{ margin: '0 0 8px', fontSize: 'clamp(22px,3vw,30px)', lineHeight: 1.3, fontWeight: 600, color: 'var(--ink)' }}>A colleague says: “{q.claim}”</h1>
      <p style={{ margin: '0 0 22px', color: 'var(--mute)', fontSize: '16px' }}>Which reading is right?</p>
      <div role="group" aria-label="Answers" style={{ display: 'grid', gap: '10px' }}>
        {q.options.map((o, i) => {
          const isRight = i === q.answer;
          const mark = done ? (isRight ? 'var(--accent)' : i === picked ? 'var(--red)' : 'transparent') : 'transparent';
          return (
            <button
              key={i}
              type="button"
              data-option={i}
              data-state={done ? (isRight ? 'right' : i === picked ? 'wrong' : 'other') : 'open'}
              disabled={done}
              onClick={() => answer(i)}
              className="sig-btn"
              style={{ textAlign: 'left', padding: '14px 16px', borderRadius: '10px', border: `1px solid ${mark === 'transparent' ? 'rgba(var(--line-rgb),.18)' : mark}`, background: 'var(--panel)', color: 'var(--ink)', fontSize: '16px', lineHeight: 1.5, cursor: done ? 'default' : 'pointer' }}
            >
              {o}
            </button>
          );
        })}
      </div>
      {done && (
        <section aria-live="polite" data-result style={{ marginTop: '26px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 600, color: right ? 'var(--accent)' : 'var(--ink)' }}>{right ? 'Right.' : 'Not quite.'}</p>
          {!right && <p style={{ margin: '0 0 8px', fontSize: '16px', lineHeight: 1.6, color: 'var(--ink2)' }}>The right reading: {q.options[q.answer]}</p>}
          {share && <p data-share style={{ margin: '0 0 12px', color: 'var(--mute)', fontSize: '15px' }}>{share}</p>}
          <p style={{ margin: 0, fontSize: '15px' }}>
            <Link href={`/knowledge/${q.id}`} style={{ color: 'var(--accent)' }}>Read more: {q.title}</Link>
          </p>
        </section>
      )}
    </main>
  );
}
