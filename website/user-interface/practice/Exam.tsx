'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { scoreExam, shareCardSvg } from '@/site-logic/practice/exam.mjs';
import { MONO } from '../frame/ui';

// The exam (R-EXAM-001 to R-EXAM-016). The questions, marks and reasoning come in as props from the exam data file; this
// component keeps the answers in the reader's browser and calls no service except the one record on finishing (R-EXAM-007).
export type ExamModel = {
  set: string;
  mark: number;
  penalty: number;
  questions: {
    id: string;
    text: string;
    correct: string;
    options: { id: string; text: string; why: string }[];
    book: { href: string; label: string }[];
    files: { href: string; label: string }[];
  }[];
};
type Saved = { answers: Record<string, string>; name: string; recorded: boolean; percent: number | null; n: number | null };
const EMPTY: Saved = { answers: {}, name: '', recorded: false, percent: null, n: null };
const NOT_CERT = 'Not a Broadcom or VMware certification.';
const card: React.CSSProperties = { padding: '22px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '14px', background: 'var(--panel)' };
const primary: React.CSSProperties = { padding: '13px 22px', border: '0', borderRadius: '9px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600', cursor: 'pointer' };
const quiet: React.CSSProperties = { padding: '13px 22px', border: '1px solid rgba(var(--line-rgb),.25)', borderRadius: '9px', background: 'none', color: 'inherit', fontSize: '15px', cursor: 'pointer' };

export function Exam({ model }: { model: ExamModel }) {
  const storeKey = `isvara:exam:${model.set}`;
  const [saved, setSaved] = useState<Saved>(EMPTY);
  const [picked, setPicked] = useState<string | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  const [ready, setReady] = useState(false);
  const total = model.questions.length;

  // Progress lives in this browser (R-EXAM-016). Every read and write is guarded: a private window or blocked storage must not break the page.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storeKey);
      if (raw) setSaved({ ...EMPTY, ...JSON.parse(raw) });
    } catch {}
    setReady(true);
  }, [storeKey]);
  const save = (next: Saved) => {
    setSaved(next);
    try { localStorage.setItem(storeKey, JSON.stringify(next)); } catch {}
  };

  const answered = model.questions.filter((q) => saved.answers[q.id] !== undefined).length;
  const idx = viewing ?? Math.min(answered, total - 1);
  const q = model.questions[idx];
  const locked = saved.answers[q.id];
  const done = ready && answered === total && viewing === null;
  const result = scoreExam({ questions: model.questions, mark: model.mark, penalty: model.penalty }, saved.answers);

  // One anonymous record on finishing: the set's date and the total, nothing else (R-EXAM-007).
  useEffect(() => {
    if (!done || saved.recorded) return;
    let live = true;
    fetch('/api/exam/score', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ set: model.set, total: result.total }) })
      .then((r) => r.json())
      .catch(() => ({ ok: false }))
      .then((p) => {
        if (!live) return;
        save({ ...saved, recorded: true, percent: p.ok && !p.tooFew ? p.percent : null, n: p.ok ? p.n : null });
      });
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, saved.recorded]);

  const confirm = () => { if (picked) { save({ ...saved, answers: { ...saved.answers, [q.id]: picked } }); setPicked(null); setViewing(idx); } };
  const skip = () => { save({ ...saved, answers: { ...saved.answers, [q.id]: 'skip' } }); setPicked(null); setViewing(idx); };
  const next = () => { setViewing(null); setPicked(null); if (typeof window !== 'undefined') window.scrollTo({ top: 0 }); };
  const restart = () => { save(EMPTY); setViewing(null); setPicked(null); };

  const frame = (children: React.ReactNode) => (
    <main style={{ maxWidth: '860px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      <style>{`.exam-phone{display:none}@media (max-width:767px){.exam-body{display:none}.exam-phone{display:block}}`}</style>
      <div className="exam-phone" style={{ ...card }}>
        <h1 style={{ margin: 0, fontSize: '26px', fontWeight: 500 }}>The exam is built for a desktop</h1>
        <p style={{ margin: '12px 0 0', lineHeight: 1.6, color: 'var(--mute)' }}>Ten short questions that test how well you understand how a private cloud works. Open this page on a larger screen to take it. On a phone you can read the Book and take a quiz round.</p>
        <p style={{ margin: '16px 0 0' }}><Link href="/learn" style={{ color: 'var(--accent)' }}>Read the Book</Link></p>
      </div>
      <div className="exam-body">{children}</div>
    </main>
  );

  if (done) {
    const cardSvg = shareCardSvg({ total: result.total, max: result.max, set: model.set, percent: saved.percent ?? undefined, name: saved.name.trim() || undefined });
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(cardSvg)}`;
    return frame(
      <>
        <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>Exam · set of {model.set}</div>
        <h1 style={{ margin: '20px 0 0', fontSize: 'clamp(34px,4.5vw,56px)', fontWeight: 500, letterSpacing: '-.03em' }} data-testid="result-total">{result.total} of {result.max}</h1>
        <p style={{ margin: '12px 0 0', fontSize: '17px', color: 'var(--mute)' }} data-testid="result-counts">
          {result.correct} correct, {result.wrong} wrong, {result.unanswered} unanswered. Each correct answer adds {model.mark}, each wrong answer takes away {model.penalty}, and a question left unanswered adds 0.
        </p>
        <p style={{ margin: '16px 0 0', fontSize: '18px' }} data-testid="result-percentile">
          {saved.percent !== null ? `You scored higher than ${saved.percent}% of visitors.` : 'Too few have taken this set to compare.'}
        </p>
        <div style={{ ...card, marginTop: '28px' }}>
          <label style={{ display: 'block', fontSize: '14px', color: 'var(--mute)' }}>
            Add a name to the card (optional)
            <input data-testid="card-name" value={saved.name} maxLength={30} onChange={(e) => save({ ...saved, name: e.target.value })} style={{ display: 'block', marginTop: '8px', padding: '10px 12px', width: '260px', maxWidth: '100%', borderRadius: '8px', border: '1px solid rgba(var(--line-rgb),.25)', background: 'var(--bg)', color: 'inherit' }} />
          </label>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-testid="share-card" src={dataUrl} alt={`Result card: ${result.total} of ${result.max}, set of ${model.set}`} style={{ display: 'block', marginTop: '18px', width: '100%', maxWidth: '600px', borderRadius: '10px' }} />
          <p style={{ margin: '14px 0 0' }}><a href={dataUrl} download={`isvara-exam-${model.set}.svg`} style={{ color: 'var(--accent)' }}>Download the card</a></p>
        </div>
        <p style={{ margin: '24px 0 0', fontSize: '14px', color: 'var(--mute)' }}>{NOT_CERT}</p>
        <div style={{ display: 'flex', gap: '12px', marginTop: '24px', flexWrap: 'wrap' }}>
          <button type="button" style={quiet} onClick={() => setViewing(0)}>Review the questions</button>
          <button type="button" style={quiet} onClick={restart}>Take it again</button>
          <Link href="/practice" style={{ ...quiet, textDecoration: 'none', display: 'inline-block' }}>Back to Practice</Link>
        </div>
      </>,
    );
  }

  const chosen = locked ?? picked;
  const wrongChoice = locked && locked !== 'skip' && locked !== q.correct ? q.options.find((o) => o.id === locked) : null;
  const right = q.options.find((o) => o.id === q.correct)!;
  return frame(
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
        <span>Exam · set of {model.set}</span>
        <span data-testid="progress">Question {idx + 1} of {total}</span>
      </div>
      <div style={{ height: '3px', marginTop: '14px', borderRadius: '2px', background: 'rgba(var(--line-rgb),.08)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${((idx + (locked ? 1 : 0)) / total) * 100}%`, background: 'var(--accent-fill)' }} />
      </div>
      <h1 style={{ margin: 'clamp(28px,3.5vw,44px) 0 0', fontSize: 'clamp(22px,2.6vw,30px)', fontWeight: 500, lineHeight: 1.3 }} data-testid="question">{q.text}</h1>
      <div role="group" aria-label="Options" style={{ display: 'grid', gap: '10px', marginTop: '24px' }}>
        {q.options.map((o) => {
          const isRight = locked && o.id === q.correct;
          const isWrong = locked && o.id === locked && o.id !== q.correct;
          return (
            <button
              key={o.id}
              type="button"
              data-testid={`option-${o.id}`}
              aria-pressed={chosen === o.id}
              disabled={!!locked}
              onClick={() => setPicked(o.id)}
              style={{ textAlign: 'left', padding: '16px 18px', borderRadius: '12px', border: `1px solid ${isRight ? 'var(--accent)' : isWrong ? '#e5605a' : chosen === o.id ? 'var(--accent)' : 'rgba(var(--line-rgb),.18)'}`, background: isRight ? 'rgba(126,224,195,.10)' : isWrong ? 'rgba(229,96,90,.10)' : 'var(--panel)', color: 'inherit', fontSize: '16px', lineHeight: 1.5, cursor: locked ? 'default' : 'pointer' }}
            >
              <span style={{ fontFamily: MONO, marginRight: '10px', color: 'var(--mute)' }}>{o.id.toUpperCase()}</span>
              {o.text}
              {isRight ? <span style={{ marginLeft: '10px', color: 'var(--accent)' }}> (correct)</span> : null}
              {isWrong ? <span style={{ marginLeft: '10px', color: '#e5605a' }}> (your answer)</span> : null}
            </button>
          );
        })}
      </div>
      {!locked ? (
        <div style={{ display: 'flex', gap: '12px', marginTop: '22px', flexWrap: 'wrap' }}>
          <button type="button" data-testid="confirm" style={{ ...primary, opacity: picked ? 1 : 0.5 }} disabled={!picked} onClick={confirm}>Confirm answer</button>
          <button type="button" data-testid="skip" style={quiet} onClick={skip}>Skip</button>
        </div>
      ) : (
        <section data-testid="reasoning" style={{ ...card, marginTop: '24px' }}>
          <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{locked === 'skip' ? 'You skipped this question (0 marks)' : locked === q.correct ? `Correct (+${model.mark})` : `Wrong (−${model.penalty})`}</h2>
          <p style={{ margin: '12px 0 0', lineHeight: 1.6 }}><strong>Why {right.id.toUpperCase()} is right.</strong> {right.why}</p>
          {wrongChoice ? <p style={{ margin: '12px 0 0', lineHeight: 1.6 }}><strong>Why {wrongChoice.id.toUpperCase()} is wrong.</strong> {wrongChoice.why}</p> : null}
          <p style={{ margin: '16px 0 0', fontSize: '14px', color: 'var(--mute)' }}>Where this is explained:</p>
          <ul style={{ margin: '6px 0 0', paddingLeft: '20px', lineHeight: 1.7 }}>
            {q.book.map((b) => <li key={b.href}><Link href={b.href} style={{ color: 'var(--accent)' }}>{b.label}</Link> (in the Book)</li>)}
            {q.files.map((f) => <li key={f.href}><Link href={f.href} style={{ color: 'var(--accent)' }}>{f.label}</Link> (the file Agent E2 reads)</li>)}
          </ul>
        </section>
      )}
      {locked ? (
        <div style={{ marginTop: '22px' }}>
          <button type="button" data-testid="next" style={primary} onClick={next}>{idx + 1 < total ? 'Next question' : 'See the result'}</button>
        </div>
      ) : null}
      <p style={{ margin: '28px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }}>
        Ten questions, no time limit. A correct answer adds {model.mark}, a wrong one takes away {model.penalty}, and a question you skip adds 0, so a guess does not pay. Your answers stay in this browser and go when its data is cleared.
        <br />{NOT_CERT}
      </p>
    </>,
  );
}
