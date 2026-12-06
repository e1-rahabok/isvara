'use client';

import Link from '@/user-interface/frame/PageLink';
import { useEffect, useState } from 'react';
import { summarise } from '@/site-logic/practice/mastery.mjs';
import { LENSES, topicName } from '@/site-logic/practice/topics.mjs';
import { MIN_TOPIC } from '@/site-logic/practice/round.mjs';
import { MONO } from '../frame/ui';
import { readQuiz } from './quizStore';

// The mastery map (R-PRACTICE-004): topics against the four lenses, each cell coloured by the share of its answered questions that were right, blank where nothing was
// answered. It reads the answers kept in this browser (R-PRACTICE-014) and calls no service. Each cell links to the round on that crossing.
type Cell = { questions: number; answered: number; right: number };
type Row = { topic: string; questions: number; answered: number; right: number; cells: Record<string, Cell> };

// Colour is never the only sign: every answered cell also says "right of answered".
function tint(c: Cell): string {
  if (!c.answered) return 'transparent';
  const s = c.right / c.answered;
  return s >= 0.75 ? 'rgba(126,224,195,.22)' : s >= 0.4 ? 'rgba(240,190,90,.22)' : 'rgba(229,96,90,.22)';
}

export function Mastery({ pool }: { pool: { id: string; topic: string; lens: string | null }[] }) {
  const [results, setResults] = useState<Record<string, boolean>>({});
  useEffect(() => { setResults(readQuiz().results); }, []);
  const { rows, sentence } = summarise(pool, results) as { rows: Row[]; sentence: string };
  return (
    <main style={{ maxWidth: '960px', margin: '0 auto', padding: 'clamp(36px,5vw,64px) clamp(16px,4vw,40px) clamp(64px,8vw,104px)' }}>
      <h1 style={{ margin: 0, fontSize: 'clamp(30px,4.5vw,56px)', fontWeight: 500, letterSpacing: '-.03em' }}>Mastery map</h1>
      <p style={{ margin: '14px 0 0', maxWidth: '640px', fontSize: '17px', lineHeight: 1.6, color: 'var(--mute)' }}>
        Each row is a topic and each column is a lens: how it works, how it is measured, how it fails and how it is managed. A cell fills in as you answer quiz questions on it. Open a cell to play a round on it.
      </p>
      <p data-testid="sentence" style={{ margin: '18px 0 0', fontSize: '18px', fontWeight: 500 }}>{sentence || 'Answer some quiz questions and this page will say where you are strong and where to study next.'}</p>
      <div style={{ display: 'grid', gap: '12px', marginTop: '22px' }} data-testid="grid">
        {rows.map((r) => (
          <section key={r.topic} data-testid={`row-${r.topic}`} style={{ padding: '16px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '12px', background: 'var(--panel)' }}>
            <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 600 }}>{topicName(r.topic)} <span style={{ fontWeight: 400, fontSize: '13.5px', color: 'var(--mute)' }}>{r.answered} of {r.questions} answered</span>{r.questions >= MIN_TOPIC ? <Link href={`/practice/quiz?topic=${encodeURIComponent(r.topic)}`} data-testid={`play-${r.topic}`} style={{ marginLeft: '12px', fontSize: '13.5px', fontWeight: 500, color: 'var(--accent)' }}>Play a round on {topicName(r.topic)}</Link> : null}</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '8px', marginTop: '10px' }}>
              {LENSES.map((l: { id: string; label: string }) => {
                const c = r.cells[l.id];
                const body = (
                  <>
                    <span style={{ display: 'block', fontSize: '13.5px' }}>{l.label}</span>
                    <span style={{ display: 'block', fontFamily: MONO, fontSize: '12px', color: 'var(--mute)', marginTop: '4px' }}>{c.questions === 0 ? 'no questions' : c.answered ? `${c.right} right of ${c.answered}` : `${c.questions} not answered`}</span>
                  </>
                );
                const style: React.CSSProperties = { display: 'block', padding: '10px 12px', borderRadius: '9px', border: '1px solid rgba(var(--line-rgb),.14)', background: tint(c), color: 'inherit', textDecoration: 'none' };
                return c.questions >= 1 && r.questions >= MIN_TOPIC ? (
                  <Link key={l.id} href={`/practice/quiz?topic=${encodeURIComponent(r.topic)}&lens=${l.id}`} data-testid={`cell-${l.id}`} data-answered={c.answered} data-right={c.right} style={style}>{body}</Link>
                ) : <div key={l.id} data-testid={`cell-${l.id}`} data-answered={0} data-right={0} style={style}>{body}</div>;
              })}
            </div>
            {r.questions < MIN_TOPIC ? <p style={{ margin: '8px 0 0', fontSize: '12.5px', color: 'var(--mute)' }}>Fewer than {MIN_TOPIC} questions: no round of its own yet.</p> : null}
          </section>
        ))}
      </div>
      <p style={{ margin: '28px 0 0', fontSize: '13.5px', lineHeight: 1.6, color: 'var(--mute)' }}>This record lives only in this browser and goes when its data is cleared. Nothing about it is sent anywhere.</p>
    </main>
  );
}
