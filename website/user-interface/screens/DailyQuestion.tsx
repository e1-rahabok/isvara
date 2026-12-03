'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { shareLine } from '@/site-logic/practice/dailyQuestion.mjs';
import { isRight } from '@/site-logic/practice/questions.mjs';
import { MONO } from '../frame/ui';

type Q = { id: string; scenario: string; options: { letter: string; text: string }[]; answers: string[]; explanation: string; file: string | null; fileTitle: string | null };
type Counts = { answered: number; right: number };

const remembered = (day: number): string[] | null => {
  try {
    const v = window.localStorage.getItem(`isvara:daily:${day}`);
    return v === null ? null : v.split(',').filter(Boolean);
  } catch {
    return null;
  }
};

/** Text of Agent E2's question as written: lines that start with a dash are list items, a fenced block (three backticks) is a code block, the rest are paragraphs. */
function Lines({ text, size }: { text: string; size: string }) {
  const out: React.ReactNode[] = [];
  let items: string[] = [];
  const flush = () => {
    if (items.length) out.push(<ul key={`u${out.length}`} style={{ margin: '0 0 12px', paddingLeft: '22px', fontSize: size, lineHeight: 1.6, color: 'var(--ink2)' }}>{items.map((t, i) => <li key={i}>{t}</li>)}</ul>);
    items = [];
  };
  let code: string[] | null = null;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*```/.test(line)) {
      if (code === null) {
        flush();
        code = [];
      } else {
        out.push(<pre key={`c${out.length}`} data-code style={{ margin: '0 0 12px', padding: '12px 14px', overflowX: 'auto', maxWidth: '100%', borderRadius: '8px', border: '1px solid rgba(var(--line-rgb),.18)', background: 'var(--panel)', fontFamily: MONO, fontSize: '13px', lineHeight: 1.5, color: 'var(--ink)', whiteSpace: 'pre' }} tabIndex={0}><code>{code.join('\n')}</code></pre>);
        code = null;
      }
      continue;
    }
    if (code !== null) {
      code.push(line);
      continue;
    }
    const m = /^\s*[-*]\s+(.*\S)\s*$/.exec(line);
    if (m) items.push(m[1]);
    else {
      flush();
      if (line.trim()) out.push(<p key={`p${out.length}`} style={{ margin: '0 0 12px', fontSize: size, lineHeight: 1.6, color: 'var(--ink)' }}>{line.trim()}</p>);
    }
  }
  if (code !== null) out.push(<pre key={`c${out.length}`} data-code style={{ margin: '0 0 12px', padding: '12px 14px', overflowX: 'auto', maxWidth: '100%', fontFamily: MONO, fontSize: '13px', lineHeight: 1.5, color: 'var(--ink)', whiteSpace: 'pre' }}><code>{code.join('\n')}</code></pre>);
  flush();
  return <>{out}</>;
}

/** One question for everyone on a UTC day (R-PRACTICE-006), one of Agent E2's questions with every option that is right to be ticked (R-PRACTICE-009).
 *  It counts right only when the ticked options are exactly the right ones. The answer stays in this browser, so a reload shows the result and counts it once. */
export function DailyQuestion({ day, date, q }: { day: number; date: string; q: Q }) {
  const [ticked, setTicked] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const [counts, setCounts] = useState<Counts | null>(null);

  useEffect(() => {
    const was = remembered(day);
    if (was !== null) {
      setTicked(was);
      setDone(true);
    }
    fetch(`/api/daily?day=${day}`).then((r) => r.json()).then((j) => j.ok && setCounts({ answered: j.answered, right: j.right })).catch(() => {});
  }, [day]);

  const toggle = (letter: string) => {
    if (done) return;
    setTicked((t) => (t.includes(letter) ? t.filter((x) => x !== letter) : [...t, letter]));
  };

  const submit = () => {
    if (done || ticked.length === 0) return;
    setDone(true);
    try {
      window.localStorage.setItem(`isvara:daily:${day}`, ticked.join(','));
    } catch {
      /* the answer still shows; it just is not remembered */
    }
    fetch('/api/daily', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ day, right: isRight(q.answers, ticked) }) })
      .then((r) => r.json())
      .then((j) => j.ok && setCounts({ answered: j.answered, right: j.right }))
      .catch(() => {});
  };

  const right = done && isRight(q.answers, ticked);
  const share = shareLine(counts);
  return (
    <main style={{ maxWidth: '780px', margin: '0 auto', padding: 'clamp(28px,4vw,56px) clamp(18px,4vw,40px) clamp(64px,8vw,104px)' }}>
      <p style={{ fontFamily: MONO, fontSize: '12px', letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--accent)', margin: '0 0 14px' }}>Daily question · {date}</p>
      <div data-scenario>
        <Lines text={q.scenario} size="17px" />
      </div>
      <p style={{ margin: '0 0 14px', color: 'var(--mute)', fontSize: '15px' }}>Tick every option that is right, then check your answer. It counts only when you tick all the right ones and no other.</p>
      <div role="group" aria-label="Options" style={{ display: 'grid', gap: '10px' }}>
        {q.options.map((o) => {
          const isOn = ticked.includes(o.letter);
          const isCorrect = q.answers.includes(o.letter);
          const mark = done ? (isCorrect ? 'var(--accent)' : isOn ? 'var(--red)' : 'transparent') : isOn ? 'var(--accent)' : 'transparent';
          return (
            <button
              key={o.letter}
              type="button"
              data-option={o.letter}
              data-ticked={isOn ? 'yes' : 'no'}
              data-state={done ? (isCorrect ? 'right' : isOn ? 'wrong' : 'other') : 'open'}
              aria-pressed={isOn}
              disabled={done}
              onClick={() => toggle(o.letter)}
              className="sig-btn"
              style={{ textAlign: 'left', padding: '14px 16px', borderRadius: '10px', border: `1px solid ${mark === 'transparent' ? 'rgba(var(--line-rgb),.18)' : mark}`, background: 'var(--panel)', color: 'var(--ink)', fontSize: '16px', lineHeight: 1.5, cursor: done ? 'default' : 'pointer' }}
            >
              <b style={{ fontFamily: MONO, marginRight: '10px' }}>{isOn ? '☑' : '☐'} {o.letter}.</b>
              {o.text}
            </button>
          );
        })}
      </div>
      {!done && (
        <button type="button" data-check disabled={ticked.length === 0} onClick={submit} className="sig-btn" style={{ marginTop: '18px', padding: '12px 22px', borderRadius: '10px', border: '1px solid var(--accent)', background: 'var(--panel)', color: 'var(--ink)', fontSize: '16px', cursor: ticked.length === 0 ? 'default' : 'pointer' }}>
          Check my answer
        </button>
      )}
      {done && (
        <section aria-live="polite" data-result style={{ marginTop: '26px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '18px', fontWeight: 600, color: right ? 'var(--accent)' : 'var(--ink)' }}>{right ? 'Right.' : 'Not quite.'}</p>
          <p data-answers style={{ margin: '0 0 12px', fontSize: '16px', lineHeight: 1.6, color: 'var(--ink2)' }}>The right options: {q.answers.join(', ')}.</p>
          {share && <p data-share style={{ margin: '0 0 12px', color: 'var(--mute)', fontSize: '15px' }}>{share}</p>}
          <div data-explanation>
            <Lines text={q.explanation} size="15px" />
          </div>
          {q.file && (
            <p style={{ margin: 0, fontSize: '15px' }}>
              <Link href={`/knowledge/${q.file}`} style={{ color: 'var(--accent)' }}>Read more: {q.fileTitle ?? q.file}</Link>
            </p>
          )}
        </section>
      )}
    </main>
  );
}
