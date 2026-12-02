'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { drawRound, roundKey, poolFor, offersRound, ROUND, MIN_TOPIC, percentileLine } from '@/site-logic/practice/round.mjs';
import { topicName, lensPhrase, LENSES } from '@/site-logic/practice/topics.mjs';
import { reasonsByLetter } from '@/site-logic/practice/explain.mjs';
import { isRight } from '@/site-logic/practice/questions.mjs';
import { MONO } from '../frame/ui';
import { DesktopInvitation } from '../frame/DesktopInvitation';
import { readQuiz, writeQuiz, type QuizRecord, type RoundOn, EMPTY_QUIZ } from './quizStore';

// The quiz (R-PRACTICE-002, 010, 011, 014, 015): a round of questions from Agent E2's short Level 4 set, every option that applies ticked, counted right only on the exact set.
// Questions, options, marks and reasoning come from the page's own data; the page calls no service. The round and its answers are kept in this browser.
export type QuizQuestion = {
  id: string;
  topic: string; // the first three segments of the main knowledge id
  lens: string | null; // measured, works, fails, managed, or none
  title: string;
  scenario: string;
  options: { letter: string; text: string }[];
  answers: string[];
  explanation: string;
  knowledge: { id: string; title: string }[];
};
const card: React.CSSProperties = { padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' };
const primary: React.CSSProperties = { padding: '13px 22px', border: '0', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600', cursor: 'pointer' };

export function Quiz({ pool }: { pool: QuizQuestion[] }) {
  const [rec, setRec] = useState<QuizRecord>(EMPTY_QUIZ);
  const [ready, setReady] = useState(false);
  const [ticked, setTicked] = useState<string[]>([]);
  const [pct, setPct] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  useEffect(() => { setRec(readQuiz()); setReady(true); }, []);
  // The mastery map links here with ?topic=<id>&lens=<id>: the round on that crossing starts at once.
  const [wanted, setWanted] = useState<RoundOn | null>(null);
  useEffect(() => {
    try {
      const p = new URLSearchParams(window.location.search);
      const topic = p.get('topic'); const lens = p.get('lens');
      if (topic) setWanted({ topic, ...(lens ? { lens } : {}) });
    } catch {}
  }, []);

  const byId = new Map(pool.map((q) => [q.id, q]));
  const round = rec.round.map((id) => byId.get(id)).filter((q): q is QuizQuestion => !!q);
  const done = round.filter((q) => rec.answers[q.id]).length;
  const finished = round.length > 0 && done === round.length;
  const q = round.length > 0 && !finished ? round[done] : null;

  // The topics of the pool with the number of questions in each, and in each lens of it; a topic offers a round at 3 questions (R-PRACTICE-002).
  const all = [...new Set(pool.map((x) => x.topic))].map((topic) => ({
    topic, n: poolFor(pool, { topic }).length,
    lenses: LENSES.map((l: { id: string; label: string }) => ({ id: l.id, label: l.label, n: poolFor(pool, { topic, lens: l.id }).length })).filter((l: { n: number }) => l.n > 0),
  })).sort((a, b) => b.n - a.n || a.topic.localeCompare(b.topic));
  const topics = all.filter((t) => offersRound(pool, { topic: t.topic }));
  const small = all.filter((t) => !offersRound(pool, { topic: t.topic }));

  const commit = (next: QuizRecord) => { setRec(next); writeQuiz(next); };
  const start = (want: RoundOn) => {
    let on = want;
    let r = drawRound(pool, on, { seen: rec.seen[roundKey(on)] ?? {} }) as { questions?: QuizQuestion[]; offer?: RoundOn };
    if (r.offer) { on = r.offer; r = drawRound(pool, on, { seen: rec.seen[roundKey(on)] ?? {} }); } // a crossing with fewer than 3 questions plays its topic's round
    const key = roundKey(on);
    const questions = r.questions ?? [];
    // a Map and a computed key in an object literal: no assignment to a property named by data (a topic comes from the address)
    const counts = new Map(Object.entries(rec.seen[key] ?? {}));
    for (const x of questions) counts.set(x.id, (counts.get(x.id) ?? 0) + 1);
    const seen = { ...rec.seen, [key]: Object.fromEntries(counts) };
    setTicked([]);
    setLastChecked(null);
    commit({ round: questions.map((x) => x.id), on, answers: {}, seen, results: rec.results, reported: false });
  };
  useEffect(() => {
    if (!ready || !wanted) return;
    setWanted(null);
    try { window.history.replaceState(null, '', '/practice/quiz'); } catch {}
    if (offersRound(pool, { topic: wanted.topic })) start(wanted);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, wanted]);
  const toggle = (letter: string) => setTicked((t) => (t.includes(letter) ? t.filter((x) => x !== letter) : [...t, letter]));
  const check = () => { if (q && ticked.length) { commit({ ...rec, answers: { ...rec.answers, [q.id]: ticked }, results: { ...rec.results, [q.id]: isRight(q.answers, ticked) } }); } };

  // The question on screen: the one in play; right after checking it, the same one shows locked until "Next".
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const current = lastChecked && byId.get(lastChecked) && rec.answers[lastChecked] ? byId.get(lastChecked)! : q;
  const locked = current ? rec.answers[current.id] : undefined;
  const right = round.filter((x) => rec.answers[x.id] && isRight(x.answers, rec.answers[x.id])).length;

  // The one request of a played round (R-PRACTICE-015): its topic and score, once, when the last answer is checked. The record keeps that it was sent.
  useEffect(() => {
    if (!finished || rec.reported) return;
    const next = { ...rec, reported: true };
    commit(next);
    fetch('/api/quiz/score', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ topic: rec.on?.topic ?? 'all', score: right }) })
      .then((r) => r.json()).then((d) => setPct(typeof d?.percentile === 'number' ? d.percentile : null)).catch(() => setPct(null));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  if (!ready) return <main style={{ padding: '48px' }} />;
  const onName = rec.on?.topic ? (rec.on.lens ? lensPhrase(rec.on.topic, rec.on.lens) : topicName(rec.on.topic)) : '';
  const shareText = `I got ${right} of ${round.length} right on the Isvara quiz${onName ? ` on ${onName}` : ''}.${pct !== null ? ` That is higher than ${pct}% of the rounds played.` : ''}`;
  return (
    <>
      <DesktopInvitation name="The quiz" what="Rounds of ten multiple-choice questions on running a private cloud. You tick every option that applies, then read why each is right or wrong." shot="/practice-quiz-shot.png" path="/practice/quiz" />
      <div className="desktop-only"><main style={{ maxWidth: '860px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      {!current || (finished && !lastChecked) ? (
        <>
          <h1 style={{ margin: 0, fontSize: 'clamp(34px,4.5vw,56px)', fontWeight: 500, letterSpacing: '-.03em' }}>Quiz</h1>
          {finished ? (
            <div style={{ ...card, marginTop: '24px' }} data-testid="round-result">
              <h2 style={{ margin: 0, fontSize: '20px', fontWeight: 600 }}>{right} of {round.length} right</h2>
              <p style={{ margin: '8px 0 0', color: 'var(--mute)' }} data-testid="percentile">{percentileLine(pct)}</p>
              <div data-testid="share-card" style={{ marginTop: '14px', padding: '14px 16px', border: '1px solid rgba(var(--line-rgb),.18)', borderRadius: '10px' }}>
                <p style={{ margin: 0, lineHeight: 1.5 }}>{shareText}</p>
                <button type="button" data-testid="share-copy" style={{ ...primary, marginTop: '10px', padding: '9px 16px', fontSize: '14px' }} onClick={() => { try { navigator.clipboard.writeText(shareText); setCopied(true); } catch {} }}>{copied ? 'Copied' : 'Copy this result'}</button>
              </div>
            </div>
          ) : null}
          <p style={{ margin: '16px 0 0', maxWidth: '640px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>
            A round is {ROUND} questions. Each question has several options, and you tick every one that applies. It counts as right only when the options you tick are exactly the correct ones. After you check an answer, it shows why each option is right or wrong, and the answer is locked.
          </p>
          {finished && rec.on ? (
            <div style={{ marginTop: '22px' }}><button type="button" data-testid="start-again" style={primary} onClick={() => start(rec.on!)}>Another round on {rec.on.lens ? lensPhrase(rec.on.topic, rec.on.lens) : topicName(rec.on.topic)}</button></div>
          ) : null}
          <h2 style={{ margin: '30px 0 0', fontSize: '18px', fontWeight: 600 }}>Choose a topic</h2>
          <div style={{ display: 'grid', gap: '14px', marginTop: '14px' }} data-testid="topics">
            {topics.map((t) => (
              <section key={t.topic} style={card} data-testid={`topic-${t.topic}`}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
                  <div><strong style={{ fontSize: '17px' }}>{topicName(t.topic)}</strong> <span style={{ color: 'var(--mute)', fontSize: '14px' }} data-testid="topic-count">{t.n} questions</span></div>
                  <button type="button" data-testid="start" style={{ ...primary, padding: '9px 18px', fontSize: '14px' }} onClick={() => start({ topic: t.topic })}>Start a round on {topicName(t.topic)}</button>
                </div>
                {t.lenses.length ? (
                  <p style={{ margin: '12px 0 0', fontSize: '14px', lineHeight: 1.9, color: 'var(--mute)' }}>
                    Or one lens of it:{' '}
                    {t.lenses.map((l) => (
                      <button key={l.id} type="button" data-testid={`crossing-${l.id}`} data-count={l.n} onClick={() => start({ topic: t.topic, lens: l.id })}
                        style={{ margin: '0 8px 4px 0', padding: '5px 12px', borderRadius: '999px', border: '1px solid rgba(var(--line-rgb),.22)', background: 'transparent', color: 'inherit', fontSize: '13.5px', cursor: 'pointer' }}>
                        {l.label}, {l.n} {l.n === 1 ? 'question' : 'questions'}{l.n < MIN_TOPIC ? `, plays the ${topicName(t.topic)} round` : ''}
                      </button>
                    ))}
                  </p>
                ) : null}
              </section>
            ))}
          </div>
          {small.length ? (
            <p style={{ margin: '16px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }} data-testid="small-topics">
              Topics with fewer than {MIN_TOPIC} questions have no round yet: {small.map((t) => `${topicName(t.topic)} (${t.n})`).join(', ')}.
            </p>
          ) : null}
          <p style={{ margin: '28px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }}>Your answers stay in this browser and go when its data is cleared. There is no time limit.</p>
        </>
      ) : (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
            <span>Quiz</span>
            <span data-testid="progress">Question {round.indexOf(current) + 1} of {round.length}</span>
          </div>
          <h1 style={{ margin: 'clamp(24px,3vw,36px) 0 0', fontSize: 'clamp(19px,2.2vw,24px)', fontWeight: 500, lineHeight: 1.4, whiteSpace: 'pre-wrap' }} data-testid="question">{current.scenario}</h1>
          <p style={{ margin: '10px 0 0', fontSize: '14px', color: 'var(--mute)' }}>Tick every option that applies.</p>
          <div role="group" aria-label="Options" style={{ display: 'grid', gap: '10px', marginTop: '16px' }}>
            {current.options.map((o) => {
              const sel = (locked ?? ticked).includes(o.letter);
              const correct = current.answers.includes(o.letter);
              const mark = locked ? (correct ? 'var(--accent)' : sel ? '#e5605a' : 'rgba(var(--line-rgb),.18)') : sel ? 'var(--accent)' : 'rgba(var(--line-rgb),.18)';
              return (
                <button key={o.letter} type="button" role="checkbox" aria-checked={sel} data-testid={`option-${o.letter}`} data-state={locked ? (correct ? 'correct' : sel ? 'wrong' : 'plain') : sel ? 'ticked' : 'plain'}
                  disabled={!!locked} onClick={() => toggle(o.letter)}
                  style={{ textAlign: 'left', padding: '15px 18px', borderRadius: '12px', border: `1px solid ${mark}`, background: locked && correct ? 'rgba(126,224,195,.10)' : locked && sel ? 'rgba(229,96,90,.10)' : 'var(--panel)', color: 'inherit', fontSize: '16px', lineHeight: 1.5, cursor: locked ? 'default' : 'pointer' }}>
                  <span style={{ fontFamily: MONO, marginRight: '10px', color: 'var(--mute)' }}>{o.letter}</span>{o.text}
                </button>
              );
            })}
          </div>
          {!locked ? (
            <div style={{ marginTop: '20px' }}><button type="button" data-testid="confirm" style={{ ...primary, opacity: ticked.length ? 1 : 0.5 }} disabled={!ticked.length} onClick={() => { setLastChecked(current.id); check(); }}>Check my answer</button></div>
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
              <div style={{ marginTop: '20px' }}><button type="button" data-testid="next" style={primary} onClick={() => { setLastChecked(null); setTicked([]); }}>{done < round.length ? 'Next question' : 'See the result'}</button></div>
            </>
          )}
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
