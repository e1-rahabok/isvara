'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { LENSES, LENS_NAME, TOPIC_NAME, mastery } from '@/site-logic/practice/quiz.mjs';
import { clearQuiz, readQuiz, type QuizRecord, EMPTY_QUIZ } from './quizStore';

// The mastery map (R-PRACTICE-004): topics against the four lenses, from the questions this browser has answered.
const card: React.CSSProperties = { padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' };

// Share right -> a colour from red to green; no answer -> blank. The number and the fraction are always in the cell, so colour is never the only signal.
const shade = (n: number, right: number) => {
  if (!n) return 'transparent';
  const hue = Math.round((right / n) * 120);
  return `hsla(${hue},60%,45%,.28)`;
};

export function Mastery({ topics }: { topics: { id: string }[] }) {
  const [rec, setRec] = useState<QuizRecord>(EMPTY_QUIZ);
  const [ready, setReady] = useState(false);
  useEffect(() => { setRec(readQuiz()); setReady(true); }, []);
  const name = (t: string) => (TOPIC_NAME as Record<string, string>)[t] ?? t;
  const m = mastery(rec.history, topics.map((t) => ({ id: t.id, name: name(t.id) })));
  const empty = rec.history.length === 0;
  return (
    <main style={{ maxWidth: '980px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      <h1 style={{ margin: 0, fontSize: 'clamp(34px,4.5vw,56px)', fontWeight: 500, letterSpacing: '-.03em' }}>Mastery map</h1>
      <p style={{ margin: '16px 0 0', maxWidth: '640px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>
        Each row is a topic, each column a way of looking at it. A cell fills in as you answer quiz questions: green when most are right, red when most are wrong, blank when none are answered.
      </p>
      {ready && m.summary ? <p data-testid="summary" style={{ margin: '22px 0 0', fontSize: '19px' }}>{m.summary}</p> : null}
      {ready && empty ? <p data-testid="empty" style={{ margin: '22px 0 0', color: 'var(--mute)' }}>Nothing answered yet. <Link href="/practice/quiz" style={{ color: 'var(--accent)' }}>Take a quiz round</Link> to fill in the map.</p> : null}
      <div style={{ ...card, marginTop: '24px', overflowX: 'auto' }}>
        <table data-testid="grid" style={{ width: '100%', borderCollapse: 'collapse', fontSize: '15px' }}>
          <thead>
            <tr>
              <th style={{ textAlign: 'left', padding: '8px 10px' }} scope="col">Topic</th>
              {LENSES.map((l) => <th key={l} scope="col" style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 500 }}>{(LENS_NAME as Record<string, string>)[l]}</th>)}
            </tr>
          </thead>
          <tbody>
            {topics.map((t) => (
              <tr key={t.id}>
                <th scope="row" style={{ textAlign: 'left', padding: '8px 10px', fontWeight: 500 }}>{name(t.id)}</th>
                {LENSES.map((l) => {
                  const c = m.cells[t.id][l];
                  return (
                    <td key={l} data-testid={`cell-${t.id}-${l}`} data-n={c.n} data-right={c.right} style={{ padding: '8px 10px', background: shade(c.n, c.right), border: '1px solid rgba(var(--line-rgb),.1)' }}>
                      {c.n ? `${c.right} of ${c.n}` : ''}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p style={{ margin: '24px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }}>
        This record lives only in this browser. Nothing is sent to a server, and it goes when you clear the site&apos;s data or press the button below.
      </p>
      <div style={{ display: 'flex', gap: '12px', marginTop: '18px', flexWrap: 'wrap' }}>
        <Link href="/practice/quiz" style={{ padding: '13px 22px', border: '1px solid rgba(var(--line-rgb),.25)', borderRadius: '9px', color: 'inherit', textDecoration: 'none' }}>Take a quiz round</Link>
        <button type="button" data-testid="clear" onClick={() => { clearQuiz(); setRec(EMPTY_QUIZ); }} style={{ padding: '13px 22px', border: '1px solid rgba(var(--line-rgb),.25)', borderRadius: '9px', background: 'none', color: 'inherit', fontSize: '15px', cursor: 'pointer' }}>Clear my record</button>
      </div>
    </main>
  );
}
