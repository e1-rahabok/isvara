'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { drawRound, roundKey, ROUND, TOPIC_NAME, LENS_NAME } from '@/site-logic/practice/quiz.mjs';
import { MONO } from '../frame/ui';
import { readQuiz, writeQuiz, type QuizRecord, EMPTY_QUIZ } from './quizStore';

// The quiz (R-PRACTICE-002): a round of five questions on one topic or a crossing, drawn from the pool. The answers go to the
// reader's browser only (R-PRACTICE-004); no service is called.
export type QuizQuestion = {
  id: string;
  topics: string[];
  lens: string;
  text: string;
  correct: string;
  options: { id: string; text: string }[];
  correction: string;
  book: { href: string; label: string }[];
};
const card: React.CSSProperties = { padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' };
const primary: React.CSSProperties = { padding: '13px 22px', border: '0', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600', cursor: 'pointer' };
const quiet: React.CSSProperties = { padding: '13px 22px', border: '1px solid rgba(var(--line-rgb),.25)', borderRadius: '9px', background: 'none', color: 'inherit', fontSize: '15px', cursor: 'pointer', textDecoration: 'none', display: 'inline-block' };

export function Quiz({ pool, topics }: { pool: QuizQuestion[]; topics: { id: string; n: number }[] }) {
  const [rec, setRec] = useState<QuizRecord>(EMPTY_QUIZ);
  const [chosen, setChosen] = useState<string[]>([]);
  const [round, setRound] = useState<QuizQuestion[] | null>(null);
  const [offer, setOffer] = useState<string[] | null>(null);
  const [at, setAt] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [locked, setLocked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => { setRec(readQuiz()); }, []);

  const start = (ts: string[]) => {
    const r = drawRound(pool, ts, { seen: rec.seen[roundKey(ts)] ?? {} }) as { questions?: QuizQuestion[]; offer?: string[] };
    setPicked(null); setLocked(null); setAt(0); setRight(0); setFinished(false);
    if (r.offer) { setOffer(r.offer); setRound(null); return; }
    setOffer(null);
    setRound(r.questions ?? []);
    setChosen(ts);
  };
  const toggle = (id: string) => setChosen((c) => (c.includes(id) ? c.filter((x) => x !== id) : [...c, id]));

  const q = round?.[at];
  const confirm = () => {
    if (!q || !picked) return;
    const ok = picked === q.correct;
    const key = roundKey(chosen);
    const next: QuizRecord = {
      history: [...rec.history, { id: q.id, topics: q.topics, lens: q.lens, right: ok }],
      seen: { ...rec.seen, [key]: { ...(rec.seen[key] ?? {}), [q.id]: (rec.seen[key]?.[q.id] ?? 0) + 1 } },
    };
    setRec(next); writeQuiz(next);
    setLocked(picked); if (ok) setRight((n) => n + 1);
  };
  const next = () => { if (!round) return; if (at + 1 >= round.length) setFinished(true); else { setAt(at + 1); setPicked(null); setLocked(null); } };
  const name = (t: string) => (TOPIC_NAME as Record<string, string>)[t] ?? t;

  return (
    <main style={{ maxWidth: '860px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      {!round || finished ? (
        <>
          <h1 style={{ margin: 0, fontSize: 'clamp(34px,4.5vw,56px)', fontWeight: 500, letterSpacing: '-.03em' }}>Quiz</h1>
          {finished && round ? (
            <div style={{ ...card, marginTop: '24px' }} data-testid="round-result">
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>{right} of {round.length} right</h2>
              <p style={{ margin: '8px 0 0', color: 'var(--mute)' }}>The answers are kept in this browser. <Link href="/practice/mastery" style={{ color: 'var(--accent)' }}>See your mastery map</Link>.</p>
            </div>
          ) : null}
          <p style={{ margin: '16px 0 0', maxWidth: '640px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>
            A round is {ROUND} questions on one topic. Pick two or more topics to practise where they meet. A wrong answer shows the correction and the section of the Book that explains it.
          </p>
          <div role="group" aria-label="Topics" style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '24px' }}>
            {topics.map((t) => (
              <button key={t.id} type="button" data-testid={`topic-${t.id}`} aria-pressed={chosen.includes(t.id)} onClick={() => toggle(t.id)}
                style={{ padding: '10px 16px', borderRadius: '999px', border: `1px solid ${chosen.includes(t.id) ? 'var(--accent)' : 'rgba(var(--line-rgb),.25)'}`, background: chosen.includes(t.id) ? 'rgba(126,224,195,.12)' : 'none', color: 'inherit', fontSize: '15px', cursor: 'pointer' }}>
                {name(t.id)}
              </button>
            ))}
          </div>
          <div style={{ marginTop: '22px' }}>
            <button type="button" data-testid="start" style={{ ...primary, opacity: chosen.length ? 1 : 0.5 }} disabled={!chosen.length} onClick={() => start(chosen)}>
              {chosen.length > 1 ? 'Start a round on these topics' : 'Start a round'}
            </button>
          </div>
          {offer ? (
            <div style={{ ...card, marginTop: '24px' }} data-testid="offer">
              <p style={{ margin: 0, lineHeight: 1.6 }}>Too few questions sit where {offer.map(name).join(' and ')} meet for a round of their own. Take a round on one of them instead:</p>
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginTop: '14px' }}>
                {offer.map((t) => <button key={t} type="button" style={quiet} onClick={() => start([t])}>{name(t)}</button>)}
              </div>
            </div>
          ) : null}
          <p style={{ margin: '28px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }}>Your answers stay in this browser and go when its data is cleared. <Link href="/practice/mastery" style={{ color: 'var(--accent)' }}>Mastery map</Link> · <Link href="/practice" style={{ color: 'var(--accent)' }}>Back to Practice</Link></p>
        </>
      ) : q ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
            <span>Quiz · {chosen.map(name).join(' + ')} · {LENS_NAME[q.lens as keyof typeof LENS_NAME]}</span>
            <span data-testid="progress">Question {at + 1} of {round!.length}</span>
          </div>
          <h1 style={{ margin: 'clamp(24px,3vw,36px) 0 0', fontSize: 'clamp(21px,2.4vw,28px)', fontWeight: 500, lineHeight: 1.35 }} data-testid="question">{q.text}</h1>
          <div role="group" aria-label="Options" style={{ display: 'grid', gap: '10px', marginTop: '22px' }}>
            {q.options.map((o) => {
              const isRight = locked && o.id === q.correct;
              const isWrong = locked && o.id === locked && o.id !== q.correct;
              const on = (locked ?? picked) === o.id;
              return (
                <button key={o.id} type="button" data-testid={`option-${o.id}`} aria-pressed={on} disabled={!!locked} onClick={() => setPicked(o.id)}
                  style={{ textAlign: 'left', padding: '15px 18px', borderRadius: '12px', border: `1px solid ${isRight ? 'var(--accent)' : isWrong ? '#e5605a' : on ? 'var(--accent)' : 'rgba(var(--line-rgb),.18)'}`, background: isRight ? 'rgba(126,224,195,.10)' : isWrong ? 'rgba(229,96,90,.10)' : 'var(--panel)', color: 'inherit', fontSize: '16px', lineHeight: 1.5, cursor: locked ? 'default' : 'pointer' }}>
                  <span style={{ fontFamily: MONO, marginRight: '10px', color: 'var(--mute)' }}>{o.id.toUpperCase()}</span>{o.text}
                </button>
              );
            })}
          </div>
          {!locked ? (
            <div style={{ marginTop: '20px' }}><button type="button" data-testid="confirm" style={{ ...primary, opacity: picked ? 1 : 0.5 }} disabled={!picked} onClick={confirm}>Confirm answer</button></div>
          ) : (
            <>
              <section data-testid="correction" style={{ ...card, marginTop: '22px' }}>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{locked === q.correct ? 'Right' : 'Not quite'}</h2>
                <p style={{ margin: '10px 0 0', lineHeight: 1.6 }}><strong>The correct answer.</strong> {q.correction}</p>
                {locked !== q.correct && q.book.length > 0 ? (
                  <p style={{ margin: '14px 0 0', lineHeight: 1.7 }}>
                    Read more: {q.book.map((b, i) => <span key={b.href}>{i ? ', ' : ''}<Link href={b.href} data-testid="book-link" style={{ color: 'var(--accent)' }}>{b.label}</Link></span>)} (in the Book)
                  </p>
                ) : null}
              </section>
              <div style={{ marginTop: '20px' }}><button type="button" data-testid="next" style={primary} onClick={next}>{at + 1 < round!.length ? 'Next question' : 'See the result'}</button></div>
            </>
          )}
        </>
      ) : null}
    </main>
  );
}
