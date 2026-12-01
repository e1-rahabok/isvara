'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import type { UIMessage } from 'ai';
import { useAgent } from '@/user-interface/ask/AgentProvider';
import { QUESTIONS, bandOf, citesOf, hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { Caret, MONO, PulseDot } from '../frame/ui';

const Answer = dynamic(() => import('../ask/Answer'), { ssr: false });

// Ask iO, wired to the real agent: the thread is the site's one AgentProvider thread (so it carries
// over from the ⌘I modal on other pages), answers stream from /api/chat, and the four suggested
// questions are served from the pre-generated answer cache. Citations open the prototype's reader.
function textOf(m: UIMessage): string {
  // A tool round-trip splits an answer into [text, tool, text] parts; join on a paragraph break.
  return m.parts.filter((p) => p.type === 'text').map((p) => (p as { text: string }).text).join('\n\n');
}
type ScoreOutput = { label: string; value: number; unit: string; score: number; band: string };
type Vote = 'up' | 'down';

// A tool call still waiting on its result: the stream can sit still for several seconds while a
// live techdocs lookup runs, so the status line names what iO is doing instead of "Writing…".
const TOOL_STATUS: Record<string, string> = {
  searchTechDocs: 'Checking the Broadcom docs…',
  computeOpsScore: 'Scoring your reading…',
};
function pendingTool(m: UIMessage): string | null {
  for (const p of m.parts as { type: string; state?: string }[]) {
    if (p.type.startsWith('tool-') && (p.state === 'input-streaming' || p.state === 'input-available')) return p.type.slice(5);
  }
  return null;
}

const ioMark = (
  <span style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '6px', background: 'var(--accent-fill)', color: '#0e1014', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: '11px', fontWeight: '600' }}>iO</span>
);
const LINE = '1px solid rgba(var(--line-rgb),.14)';
const pill: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '6px', height: '30px', padding: '0 12px', border: LINE, borderRadius: '999px', background: 'none', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)', whiteSpace: 'nowrap' };
const svgProps = { width: 13, height: 13, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

// Copy the answer as the reader sees it (the old panel's behaviour): rendered text, so Markdown
// syntax and /read link targets drop out and a citation copies as its label. The numbered chips
// beside citations are hidden for the read, so they do not fuse onto the label ("CPU ready1").
function CopyAnswer() {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const onClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    const md = e.currentTarget.closest('[data-bot-msg]')?.querySelector<HTMLElement>('.sig-md');
    if (!md) return;
    const chips = Array.from(md.querySelectorAll<HTMLElement>('[data-cite-chip]'));
    const shown = chips.map((c) => c.style.display);
    chips.forEach((c) => { c.style.display = 'none'; });
    const txt = md.innerText.trim();
    chips.forEach((c, i) => { c.style.display = shown[i]; });
    if (!txt) return;
    try {
      await navigator.clipboard.writeText(txt);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };
  return (
    <button type="button" onClick={onClick} aria-label={copied ? 'Answer copied' : 'Copy answer'} className="h-accent" style={{ ...pill, color: copied ? 'var(--accent)' : 'var(--mute)' }}>
      {copied ? <svg {...svgProps} strokeWidth="2.4"><path d="M20 6 9 17l-5-5" /></svg> : <svg {...svgProps} strokeWidth="2"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

// Thumbs on a finished answer, as in the old panel: one vote per answer, the chosen thumb fills
// and the other fades.
const THUMB: Record<Vote, [label: string, path: string]> = {
  up: ['Good answer', 'M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z'],
  down: ['Poor answer', 'M17 14V2M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z'],
};
function Thumbs({ voted, onVote }: { voted: Vote | undefined; onVote: (v: Vote) => void }) {
  return (
    <>
      {(['up', 'down'] as const).map((v) => {
        const [label, path] = THUMB[v];
        const on = voted === v;
        return (
          <button
            key={v}
            type="button"
            onClick={() => onVote(v)}
            disabled={!!voted}
            aria-label={label}
            aria-pressed={on}
            title={voted ? 'Thanks for the feedback' : label}
            className={voted ? undefined : 'h-accent'}
            style={{ display: 'inline-grid', placeItems: 'center', width: '30px', height: '30px', padding: '0', border: on ? '1px solid color-mix(in oklch, var(--accent-fill) 55%, transparent)' : LINE, borderRadius: '999px', background: 'none', color: on ? 'var(--accent)' : 'var(--mute)', opacity: voted && !on ? 0.35 : 1 }}
          >
            <svg {...svgProps} fill={on ? 'currentColor' : 'none'} strokeWidth="1.9"><path d={path} /></svg>
          </button>
        );
      })}
      {voted && <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' }}>Thanks for the feedback</span>}
    </>
  );
}

export function Ask() {
  const { S, set, ask, busy, askRef, showRoute } = useSig();
  // Messages are stored as sent: with an estate's names swapped for stand-ins (site-logic/answering/aliases.ts).
  // Everything shown or put back in a field goes through showNames, so the reader sees their own.
  const { messages, error, newChat, edit, showNames } = useAgent();
  const router = useRouter();
  const lastUserRef = useRef<HTMLDivElement>(null);
  const onNavigate = useCallback((href: string) => router.push(hrefFor(href)), [router]);

  // Arriving from ⌘I, the FAB or a calculator's hand-off: put the cursor in the composer.
  useEffect(() => {
    if (!S.focusAsk) return;
    askRef.current?.focus();
    set({ focusAsk: false });
  }, [S.focusAsk, askRef, set]);

  const last = messages[messages.length - 1];
  const lastRole = last?.role;
  const thinking = busy && lastRole === 'user';

  // A new question scrolls its bubble to the top of the view, so the answer streams in below it.
  useEffect(() => {
    if (lastRole === 'user') lastUserRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [messages.length, lastRole]);

  const retry = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUser) edit(lastUser.id, showNames(textOf(lastUser)), undefined, true);
  };

  // Edit an earlier question: edit() truncates the thread to just before it and re-asks.
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const saveEdit = () => {
    const t = editing?.text.trim();
    if (!editing || !t || busy) return;
    edit(editing.id, t);
    setEditing(null);
  };

  // Vote on an answer: remember it (one vote per answer) and fire-and-forget the same payload the
  // old panel sent, { q: the question that produced it, vote }, so the admin digest keeps counting.
  // Telemetry only: a failed POST is swallowed and never touches the thread.
  const sent = useRef(new Set<string>());
  const vote = (mi: number, id: string, v: Vote) => {
    if (S.votes[id] || sent.current.has(id)) return;
    sent.current.add(id);
    set((s) => ({ votes: { ...s.votes, [id]: v } }));
    let q = '';
    for (let i = mi - 1; i >= 0; i--) {
      if (messages[i].role === 'user') { q = textOf(messages[i]); break; }
    }
    try {
      fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ q, vote: v }),
      }).catch(() => { /* telemetry only */ });
    } catch {
      /* telemetry only */
    }
  };


  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(24px,4vw,56px)', maxWidth: '1360px', margin: '0 auto', padding: 'clamp(28px,4vw,48px) clamp(18px,4vw,56px) 0', alignItems: 'flex-start' }}>
      {/* One readable column: answers run long, and a full-width line is hard to follow. */}
      <div style={{ flex: '1 1 620px', minWidth: '0', maxWidth: '920px', margin: '0 auto', display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 140px)' }}>
        {messages.length === 0 && (
          <div style={{ padding: 'clamp(24px,6vw,72px) 0 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: MONO, fontSize: '12.5px', color: 'var(--accent)' }}>
              <PulseDot />
              iO · ready
            </div>
            <h1 style={{ margin: '18px 0 0', fontSize: 'clamp(40px,5vw,64px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1' }}>What are you trying to fix?</h1>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,200px),1fr))', gap: '10px', marginTop: '32px' }}>
              {QUESTIONS.map((q, i) => (
                <button key={q} type="button" onClick={() => ask(q)} disabled={busy} className="h-tint-border60" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '18px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px', background: 'var(--panel)', fontSize: '15px', lineHeight: '1.45', textAlign: 'left' }}>
                  <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{'0' + (i + 1)}</span>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: '22px', padding: '8px 0 24px' }}>
          {messages.map((m, mi) => {
            if (m.role === 'user') {
              const isLastUser = !messages.slice(mi + 1).some((x) => x.role === 'user');
              if (editing?.id === m.id) {
                return (
                  <div key={m.id} ref={isLastUser ? lastUserRef : undefined} style={{ alignSelf: 'flex-end', flex: 'none', width: 'min(560px,100%)', display: 'flex', flexDirection: 'column', gap: '10px', scrollMarginTop: '96px' }}>
                    <textarea
                      autoFocus
                      value={editing.text}
                      onChange={(e) => setEditing({ id: m.id, text: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') { e.stopPropagation(); setEditing(null); }
                        else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) { e.preventDefault(); saveEdit(); }
                      }}
                      rows={2}
                      aria-label="Edit your question"
                      style={{ width: '100%', boxSizing: 'border-box', minHeight: '56px', resize: 'vertical', padding: '14px 18px', border: '1px solid color-mix(in oklch, var(--accent-fill) 55%, transparent)', borderRadius: '14px 14px 4px 14px', outline: '0', background: 'var(--panel2)', color: 'var(--ink)', font: 'inherit', fontSize: '16px', lineHeight: '1.5' }}
                    />
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                      <span style={{ marginRight: 'auto', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' }}>Resends from here</span>
                      <button type="button" onClick={() => setEditing(null)} className="h-accent" style={pill}>Cancel</button>
                      <button type="button" onClick={saveEdit} disabled={busy || !editing.text.trim()} className="h-fill" style={{ height: '30px', padding: '0 14px', border: '0', borderRadius: '999px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '13.5px', fontWeight: '600' }}>Update</button>
                    </div>
                  </div>
                );
              }
              return (
                <div key={m.id} ref={isLastUser ? lastUserRef : undefined} style={{ alignSelf: 'flex-end', flex: 'none', display: 'flex', alignItems: 'center', gap: '8px', maxWidth: '96%', scrollMarginTop: '96px', animation: 'isv-rise .3s ease both' }}>
                  {!busy && (
                    <button type="button" onClick={() => setEditing({ id: m.id, text: showNames(textOf(m)) })} aria-label="Edit this question" title="Edit this question" className="h-accent" style={{ flex: 'none', display: 'grid', placeItems: 'center', width: '30px', height: '30px', padding: '0', border: LINE, borderRadius: '8px', background: 'none', color: 'var(--mute)' }}>
                      <svg {...svgProps} strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                    </button>
                  )}
                  <div style={{ minWidth: '0', maxWidth: '560px', boxSizing: 'border-box', padding: '14px 18px', borderRadius: '14px 14px 4px 14px', background: 'var(--raised)', fontSize: '16px', lineHeight: '1.5', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                    {showNames(textOf(m))}
                  </div>
                </div>
              );
            }
            const text = showNames(textOf(m));
            const streaming = busy && m.id === last?.id;
            const cites = citesOf(text);
            const scores = m.parts.filter((p) => p.type === 'tool-computeOpsScore' && 'output' in p && (p as { output?: unknown }).output).map((p) => (p as { output: ScoreOutput }).output);
            const asked = mi > 0 ? textOf(messages[mi - 1]) : '';
            const qi = QUESTIONS.indexOf(asked.trim());
            const tool = streaming ? pendingTool(m) : null;
            const status = tool ? (TOOL_STATUS[tool] ?? 'Working…') : streaming ? (text ? 'Writing…' : 'Reading the guide…') : cites.length ? `Answered from ${cites.length} ${cites.length === 1 ? 'source' : 'sources'}` : 'iO';
            return (
              <div key={m.id} data-bot-msg="" style={{ display: 'flex', flex: 'none', gap: '14px', animation: 'isv-rise .3s ease both' }}>
                {ioMark}
                <div style={{ flex: '1', minWidth: '0' }}>
                  <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>{status}</div>
                  <div style={{ marginTop: '10px' }}>
                    {text && <Answer text={text} onNavigate={onNavigate} />}
                    {streaming && <Caret />}
                  </div>
                  {scores.map((o, i) => {
                    const color = bandOf(o.score)[1];
                    return (
                      <div key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginTop: '12px', padding: '7px 12px', border: `1px solid ${color}`, borderRadius: '999px', fontFamily: MONO, fontSize: '12px' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '2px', background: color }} />
                        {o.label}: {o.value}{o.unit} → <b style={{ color }}>{o.score}/100</b> · {o.band}
                      </div>
                    );
                  })}
                  {!streaming && cites.length > 0 && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px', animation: 'isv-rise .3s ease both' }}>
                      {cites.map((c) => (
                        <button key={c.href} type="button" onClick={() => onNavigate(c.href)} className="h-accent" style={{ display: 'flex', gap: '8px', alignItems: 'center', maxWidth: '100%', padding: '7px 12px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', background: 'none', fontSize: '13px', color: 'var(--ink3)' }}>
                          <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>{c.n}</span>
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.label}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {!streaming && text.trim() && (
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 8px', marginTop: '16px' }}>
                      <CopyAnswer />
                      <Thumbs voted={S.votes[m.id]} onVote={(v) => vote(mi, m.id, v)} />
                    </div>
                  )}
                  {!streaming && qi >= 0 && (
                    <button type="button" onClick={() => showRoute('q' + qi)} className="h-ink" style={{ marginTop: '14px', padding: '0', border: '0', background: 'none', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>
                      See the route on the guide map →
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {thinking && (
            <div style={{ display: 'flex', flex: 'none', gap: '14px', animation: 'isv-rise .3s ease both' }}>
              {ioMark}
              <div style={{ flex: '1', minWidth: '0' }}>
                <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>Reading the guide…</div>
                <div style={{ marginTop: '10px' }}><Caret /></div>
              </div>
            </div>
          )}

          {/* Nothing came back and nothing is streaming (a model error before any text): offer a retry
              on the sturdy model, as the site's own panel does. */}
          {!busy && lastRole === 'user' && (
            <div style={{ display: 'flex', flex: 'none', gap: '14px' }}>
              {ioMark}
              <div>
                <p style={{ margin: '4px 0 0', fontSize: '15px', lineHeight: '1.55', color: 'var(--ink3)' }}>That one didn’t come back, sorry: usually a brief model hiccup, nothing you did.</p>
                <button type="button" onClick={retry} className="h-tint10" style={{ marginTop: '10px', padding: '8px 14px', border: '1px solid color-mix(in oklch, var(--accent-fill) 50%, transparent)', borderRadius: '999px', background: 'none', fontSize: '13.5px', fontWeight: '500', color: 'var(--accent)' }}>Try again</button>
              </div>
            </div>
          )}
          {error && lastRole !== 'user' && (
            <div role="alert" style={{ padding: '10px 14px', border: '1px solid color-mix(in oklch, var(--red) 45%, transparent)', borderRadius: '10px', fontFamily: MONO, fontSize: '12px', color: 'var(--red)' }}>
              Something went wrong reaching the model. Try again in a moment.
            </div>
          )}
        </div>

        <div style={{ position: 'sticky', bottom: '0', marginTop: 'auto', padding: '16px 0 24px', background: 'linear-gradient(transparent,var(--bg) 30%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 8px 8px 20px', border: '1px solid color-mix(in oklch, var(--accent-fill) 50%, transparent)', borderRadius: '10px', background: 'var(--panel2)', boxShadow: '0 0 0 6px color-mix(in oklch, var(--accent-fill) 6%, transparent)' }}>
            <span style={{ fontFamily: MONO, fontSize: '18px', color: 'var(--accent)' }}>›</span>
            <input
              ref={askRef}
              value={S.draft}
              onChange={(e) => set({ draft: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) ask(S.draft); }}
              placeholder="Ask iO a question"
              aria-label="Ask iO a question"
              style={{ flex: '1', minWidth: '0', padding: '12px 0', border: '0', outline: '0', background: 'none', fontSize: '17px' }}
            />
            <button type="button" onClick={() => ask(S.draft)} disabled={busy || !S.draft.trim()} className="h-fill" style={{ padding: '12px 20px', border: '0', borderRadius: '7px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600' }}>Ask</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'flex-end', marginTop: '10px', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' }}>
            <button type="button" onClick={() => { newChat(); set({ draft: '' }); setEditing(null); }} disabled={busy} className="h-ink" style={{ padding: '0', border: '0', background: 'none', color: 'var(--mute)', whiteSpace: 'nowrap' }}>New chat</button>
          </div>
        </div>
      </div>
    </main>
  );
}
