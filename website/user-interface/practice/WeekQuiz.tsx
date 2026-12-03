'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { currentWeek } from '@/site-logic/practice/quoteWeek.mjs';
import { weekQuestions, parseWeekId } from '@/site-logic/practice/weekQuiz.mjs';
import { topicName } from '@/site-logic/practice/topics.mjs';
import { reasonsByLetter } from '@/site-logic/practice/explain.mjs';
import { isRight } from '@/site-logic/practice/questions.mjs';
import { percentileLine } from '@/site-logic/practice/round.mjs';
import { MONO } from '../frame/ui';
import { DesktopInvitation } from '../frame/DesktopInvitation';
import type { QuizQuestion } from './Quiz';

// The quiz of the week (R-PRACTICE-008): five questions chosen from the week alone, so every visitor and every load gets the same five in the same order.
// The week and its topic come from the quote schedule (R-SITE-013); the draw is a pure function of the ISO week (site-logic/practice/weekQuiz.mjs).
// The page calls no service but the one score record of a finished quiz (R-PRACTICE-015); answers stay in this browser (R-PRACTICE-014).
type Answers = Record<string, string[]>;
const card: React.CSSProperties = { padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' };
const primary: React.CSSProperties = { padding: '13px 22px', border: '0', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600', cursor: 'pointer' };
const keyOf = (id: string) => `isvara:week:${id}`;

export function WeekQuiz({ pool, topics, quote }: { pool: QuizQuestion[]; topics: string[]; quote: { subject: string }[] }) {
  const [week, setWeek] = useState<{ id: string; topic: string; index: number } | null>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [ticked, setTicked] = useState<string[]>([]);
  const [shown, setShown] = useState<string | null>(null);
  const [pct, setPct] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const w = currentWeek(new Date(), topics.length) as { index: number; id: string };
    setWeek({ id: w.id, topic: topics[w.index], index: w.index });
    try { const raw = window.localStorage.getItem(keyOf(w.id)); if (raw) setAnswers(JSON.parse(raw)); } catch {}
  }, [topics]);

  if (!week) return <main style={{ padding: '48px' }} />;
  const drawn = weekQuestions(pool, week.topic, parseWeekId(week.id)) as { questions: QuizQuestion[]; topic: string };
  const qs = drawn.questions;
  const done = qs.filter((q) => answers[q.id]).length;
  const finished = done === qs.length;
  const current = shown && answers[shown] ? qs.find((q) => q.id === shown) ?? null : finished ? null : qs[done];
  const locked = current ? answers[current.id] : undefined;
  const right = qs.filter((q) => answers[q.id] && isRight(q.answers, answers[q.id])).length;
  const scope = drawn.topic === 'any' ? 'all topics' : topicName(drawn.topic);

  const save = (next: Answers) => { setAnswers(next); try { window.localStorage.setItem(keyOf(week.id), JSON.stringify(next)); } catch {} };
  const check = () => {
    if (!current || !ticked.length) return;
    const next = { ...answers, [current.id]: ticked };
    setShown(current.id);
    save(next);
    if (qs.every((q) => next[q.id])) {
      const score = qs.filter((q) => isRight(q.answers, next[q.id])).length;
      let sent = false;
      try { sent = window.localStorage.getItem(`${keyOf(week.id)}:sent`) === '1'; window.localStorage.setItem(`${keyOf(week.id)}:sent`, '1'); } catch {}
      if (!sent) {
        fetch('/api/quiz/score', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic: `week-${week.id}`, score }) })
          .then((r) => r.json()).then((d) => setPct(typeof d?.percentile === 'number' ? d.percentile : null)).catch(() => setPct(null));
      }
    }
  };
  const next = () => { setShown(null); setTicked([]); };
  const toggle = (letter: string) => setTicked((t) => (t.includes(letter) ? t.filter((x) => x !== letter) : [...t, letter]));
  const shareText = `I got ${right} of ${qs.length} right on the Isvara quiz of the week.${pct !== null ? ` That is higher than ${pct}% of the rounds played.` : ''}`;

  return (
    <>
      <DesktopInvitation name="The quiz of the week" what="Five multiple-choice questions, the same for every visitor this week. You tick every option that applies, then read why each is right or wrong." shot="/practice-quiz-shot.png" path="/practice/week" />
      <div className="desktop-only"><main style={{ maxWidth: '860px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
        {current ? (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
              <span>Quiz of the week · {scope}</span>
              <span data-testid="progress">Question {qs.indexOf(current) + 1} of {qs.length}</span>
            </div>
            <h1 style={{ margin: 'clamp(24px,3vw,36px) 0 0', fontSize: 'clamp(19px,2.2vw,24px)', fontWeight: 500, lineHeight: 1.4, whiteSpace: 'pre-wrap' }} data-testid="question">{current.scenario}</h1>
            <p style={{ margin: '10px 0 0', fontSize: '14px', color: 'var(--mute)' }}>Tick every option that applies.</p>
            <div role="group" aria-label="Options" style={{ display: 'grid', gap: '10px', marginTop: '16px' }}>
              {current.options.map((o) => {
                const sel = (locked ?? ticked).includes(o.letter);
                const correct = current.answers.includes(o.letter);
                const mark = locked ? (correct ? 'var(--accent)' : sel ? '#e5605a' : 'rgba(var(--line-rgb),.18)') : sel ? 'var(--accent)' : 'rgba(var(--line-rgb),.18)';
                return (
                  <button key={o.letter} type="button" role="checkbox" aria-checked={sel} data-testid={`option-${o.letter}`} disabled={!!locked} onClick={() => toggle(o.letter)}
                    style={{ textAlign: 'left', padding: '15px 18px', borderRadius: '12px', border: `1px solid ${mark}`, background: locked && correct ? 'rgba(126,224,195,.10)' : locked && sel ? 'rgba(229,96,90,.10)' : 'var(--panel)', color: 'inherit', fontSize: '16px', lineHeight: 1.5, cursor: locked ? 'default' : 'pointer' }}>
                    <span style={{ fontFamily: MONO, marginRight: '10px', color: 'var(--mute)' }}>{o.letter}</span>{o.text}
                  </button>
                );
              })}
            </div>
            {!locked ? (
              <div style={{ marginTop: '20px' }}><button type="button" data-testid="confirm" style={{ ...primary, opacity: ticked.length ? 1 : 0.5 }} disabled={!ticked.length} onClick={check}>Check my answer</button></div>
            ) : (
              <>
                <section data-testid="correction" style={{ ...card, marginTop: '22px' }}>
                  <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{isRight(current.answers, locked) ? 'Right' : 'Not quite'}</h2>
                  <Reasons q={current} ticked={locked} />
                  {current.knowledge.length > 0 ? (
                    <p style={{ margin: '14px 0 0', lineHeight: 1.7, fontSize: '14.5px' }}>
                      Knowledge files behind it: {current.knowledge.map((k, i) => <span key={k.id}>{i ? ', ' : ''}<Link href={`/knowledge/${k.id}`} data-testid="source-link" style={{ color: 'var(--accent)' }}>{k.title}</Link></span>)}
                    </p>
                  ) : null}
                </section>
                <div style={{ marginTop: '20px' }}><button type="button" data-testid="next" style={primary} onClick={next}>{qs.every((q) => answers[q.id]) ? 'See the result' : 'Next question'}</button></div>
              </>
            )}
          </>
        ) : (
          <>
            <h1 style={{ margin: 0, fontSize: 'clamp(34px,4.5vw,56px)', fontWeight: 500, letterSpacing: '-.03em' }}>Quiz of the week</h1>
            <p style={{ margin: '16px 0 0', maxWidth: '640px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>Five questions for the week. This week&rsquo;s quote: {quote[week.index]?.subject}. The questions come from {scope}.</p>
            <div style={{ ...card, marginTop: '24px' }} data-testid="round-result">
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>{right} of {qs.length} right</h2>
              <p style={{ margin: '8px 0 0', color: 'var(--mute)' }} data-testid="percentile">{percentileLine(pct)}</p>
              <ul style={{ margin: '14px 0 0', paddingLeft: '20px', lineHeight: 1.7 }} data-testid="answers">
                {qs.map((q) => (
                  <li key={q.id}>{answers[q.id] && isRight(q.answers, answers[q.id]) ? 'Right' : 'Not quite'}: {q.title || q.scenario.split('\n')[0]}. Correct: {q.answers.join(', ')}.</li>
                ))}
              </ul>
              <div data-testid="share-card" style={{ marginTop: '14px', padding: '14px 16px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '10px' }}>
                <p style={{ margin: 0, lineHeight: 1.5 }}>{shareText}</p>
                <button type="button" data-testid="share-copy" style={{ ...primary, marginTop: '10px', padding: '9px 16px', fontSize: '14px' }} onClick={() => { try { navigator.clipboard.writeText(shareText); setCopied(true); } catch {} }}>{copied ? 'Copied' : 'Copy this result'}</button>
              </div>
            </div>
            <p style={{ margin: '28px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }}>Your answers stay in this browser and go when its data is cleared. <Link href={`/week/${week.id}`} style={{ color: 'var(--accent)' }}>Read this week&rsquo;s quote</Link>.</p>
          </>
        )}
      </main></div>
    </>
  );
}

function Reasons({ q, ticked }: { q: QuizQuestion; ticked: string[] }) {
  const why = reasonsByLetter(q.explanation) as Record<string, string>;
  const shownFor = q.options.filter((o) => q.answers.includes(o.letter) || ticked.includes(o.letter));
  return (
    <ul style={{ margin: '12px 0 0', paddingLeft: '20px', lineHeight: 1.6 }}>
      {shownFor.map((o) => (
        <li key={o.letter} data-testid={`why-${o.letter}`}><strong>{o.letter} is {q.answers.includes(o.letter) ? 'correct' : 'wrong'}.</strong> {why[o.letter] ?? ''}</li>
      ))}
    </ul>
  );
}
