'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Link from '@/user-interface/frame/PageLink';
import { useRouter } from 'next/navigation';
import { useAgent, type Turn, type Payload } from '@/user-interface/ask/AgentProvider';
import { ATTACH, csvHasAddress, kindOf, refuseAttachments } from '@/site-logic/answering/attachments.mjs';
import { QUESTIONS, citesOf, hrefFor } from '../frame/model';
import { useSig } from '../frame/store';
import { useWording } from '@/site-logic/wording/WordingProvider';
import { Caret, MONO, PulseDot } from '../frame/ui';

const Answer = dynamic(() => import('../ask/Answer'), { ssr: false });

// Ask, wired to Agent E2: a question is sent as a job and read every 10 seconds (the thread is the site's one AgentProvider thread, so
// it carries over from the ⌘I modal on other pages), the time so far counts up in the browser, and the four suggested questions are
// served from the pre-generated answer cache. A source opens the knowledge file it names (R-ASK-004).
type Vote = 'up' | 'down';

/** Re-renders every second while `on`, so the time so far counts up with no call to Agent E2 (R-ASK-002). */
function useTick(on: boolean) {
  const [, setN] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = window.setInterval(() => setN((n) => n + 1), 1000);
    return () => window.clearInterval(t);
  }, [on]);
}

function Mark() {
  const wording = useWording();
  return (
    <span style={{ flex: 'none', width: '30px', height: '30px', borderRadius: '6px', background: 'var(--accent-fill)', color: '#0e1014', display: 'grid', placeItems: 'center', fontFamily: MONO, fontSize: '11px', fontWeight: '600' }}>{wording('ask', 'mark')}</span>
  );
}
const LINE = '1px solid rgba(var(--line-rgb),.14)';
const pill: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: '6px', height: '30px', padding: '0 12px', border: LINE, borderRadius: '999px', background: 'none', fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute)', whiteSpace: 'nowrap' };
const svgProps = { width: 13, height: 13, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true } as const;

// Copy the answer as the reader sees it (the old panel's behaviour): rendered text, so Markdown
// syntax and /read link targets drop out and a citation copies as its label. The numbered chips
// beside citations are hidden for the read, so they do not fuse onto the label ("CPU ready1").
function CopyAnswer() {
  const wording = useWording();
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
    <button type="button" onClick={onClick} aria-label={copied ? wording('ask', 'copied-label') : wording('ask', 'copy-label')} className="h-accent" style={{ ...pill, color: copied ? 'var(--accent)' : 'var(--mute)' }}>
      {copied ? <svg {...svgProps} strokeWidth="2.4"><path d="M20 6 9 17l-5-5" /></svg> : <svg {...svgProps} strokeWidth="2"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></svg>}
      {copied ? wording('ask', 'copied') : wording('ask', 'copy')}
    </button>
  );
}

// Thumbs on a finished answer, as in the old panel: one vote per answer, the chosen thumb fills
// and the other fades.
const THUMB: Record<Vote, string> = {
  up: 'M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z',
  down: 'M17 14V2M9 18.12 10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88Z',
};
function Thumbs({ voted, onVote }: { voted: Vote | undefined; onVote: (v: Vote) => void }) {
  const wording = useWording();
  return (
    <>
      {(['up', 'down'] as const).map((v) => {
        const path = THUMB[v];
        const label = v === 'up' ? wording('ask', 'vote-up') : wording('ask', 'vote-down');
        const on = voted === v;
        return (
          <button
            key={v}
            type="button"
            onClick={() => onVote(v)}
            disabled={!!voted}
            aria-label={label}
            aria-pressed={on}
            title={voted ? wording('ask', 'vote-thanks') : label}
            className={voted ? undefined : 'h-accent'}
            style={{ display: 'inline-grid', placeItems: 'center', width: '30px', height: '30px', padding: '0', border: on ? '1px solid color-mix(in oklch, var(--accent-fill) 55%, transparent)' : LINE, borderRadius: '999px', background: 'none', color: on ? 'var(--accent)' : 'var(--mute)', opacity: voted && !on ? 0.35 : 1 }}
          >
            <svg {...svgProps} fill={on ? 'currentColor' : 'none'} strokeWidth="1.9"><path d={path} /></svg>
          </button>
        );
      })}
      {voted && <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' }}>{wording('ask', 'vote-thanks')}</span>}
    </>
  );
}

const small: React.CSSProperties = { fontFamily: MONO, fontSize: '11.5px', color: 'var(--mute2)' };
const fillBtn: React.CSSProperties = { height: '30px', padding: '0 14px', border: '0', borderRadius: '999px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '13.5px', fontWeight: '600' };

type Picked = Payload & { size: number; address: boolean };

const toBase64 = (buf: ArrayBuffer) => {
  let s = '';
  const b = new Uint8Array(buf);
  for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000));
  return btoa(s);
};

/** The line under a working answer: the stage in words and the time so far (R-ASK-002). */
function Working({ t, onRetry }: { t: Turn; onRetry: () => void }) {
  const wording = useWording();
  useTick(true);
  const secs = Math.max(0, Math.floor((Date.now() - t.startedAt) / 1000));
  return (
    <>
      <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }} data-stage>{t.stage} {wording('ask', 'dot')} <span data-elapsed>{wording('ask', 'seconds', { n: secs })}</span></div>
      <div style={{ marginTop: '10px' }}><Caret /></div>
      {t.stale && (
        <div role="alert" data-stale style={{ marginTop: '12px' }}>
          <p style={{ margin: '0 0 8px', fontSize: '15px', color: 'var(--ink3)' }}>{wording('ask', 'not-responding')}</p>
          <button type="button" onClick={onRetry} className="h-tint10" style={{ padding: '8px 14px', border: '1px solid color-mix(in oklch, var(--accent-fill) 50%, transparent)', borderRadius: '999px', background: 'none', fontSize: '13.5px', fontWeight: '500', color: 'var(--accent)' }}>{wording('ask', 'try-again')}</button>
        </div>
      )}
    </>
  );
}

export function Ask() {
  const wording = useWording();
  const { S, set, ask, busy, askRef, showRoute } = useSig();
  // Questions are stored as sent: with an estate's names swapped for stand-ins (site-logic/answering/aliases.ts).
  // Everything shown or put back in a field goes through showNames, so the reader sees their own.
  const { turns, newChat, edit, retry, showNames, hidden, ask: agentAsk } = useAgent();
  const router = useRouter();
  const lastUserRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const onNavigate = useCallback((href: string) => router.push(hrefFor(href)), [router]);
  const [files, setFiles] = useState<Picked[]>([]);
  const [confirmed, setConfirmed] = useState(false);
  const [problem, setProblem] = useState('');

  // Arriving from ⌘I, the header or a calculator's hand-off: put the cursor in the composer.
  useEffect(() => {
    if (!S.focusAsk) return;
    askRef.current?.focus();
    set({ focusAsk: false });
  }, [S.focusAsk, askRef, set]);

  const last = turns[turns.length - 1];
  const answeredFrom = (n: number) => (n === 0 ? wording('ask', 'agent-name') : n === 1 ? wording('ask', 'answered-one', { n }) : wording('ask', 'answered-many', { n }));
  // A new question scrolls its bubble to the top of the view, so the answer shows in below it.
  useEffect(() => {
    lastUserRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [turns.length]);

  // Attach files (R-ASK-003): each one is checked before it is read, and the first refused is told with its reason.
  const pick = async (list: FileList | null) => {
    if (!list) return;
    let next = files.slice();
    let why = '';
    for (const f of Array.from(list)) {
      const buf = await f.arrayBuffer();
      const kind = kindOf(f.name, new Uint8Array(buf.slice(0, 16)));
      const entry = { name: f.name, kind, size: f.size };
      const refused = refuseAttachments([...next.map((n) => ({ name: n.name, kind: kindOf(n.name, new Uint8Array(atob(n.data.slice(0, 24)).split('').map((c) => c.charCodeAt(0)))), size: n.size })), entry]);
      if (refused) { why = refused; continue; }
      const address = kind === 'csv' && csvHasAddress(new TextDecoder().decode(buf));
      next = [...next, { name: f.name, type: kind === 'png' ? 'image/png' : kind === 'jpeg' ? 'image/jpeg' : 'text/csv', data: toBase64(buf), size: f.size, address }];
    }
    setFiles(next);
    setProblem(why);
    setConfirmed(false);
    if (fileRef.current) fileRef.current.value = '';
  };

  const canSend = !busy && !!S.draft.trim() && (files.length === 0 || confirmed);
  const submit = () => {
    if (!canSend) return;
    agentAsk(S.draft, undefined, files.length ? { attachments: files.map(({ name, type, data }) => ({ name, type, data })), confirmed } : undefined);
    set({ draft: '' });
    setFiles([]);
    setConfirmed(false);
    setProblem('');
  };

  // Edit an earlier question: edit() truncates the thread to just before it and re-asks.
  const [editing, setEditing] = useState<{ id: string; text: string } | null>(null);
  const saveEdit = () => {
    const t = editing?.text.trim();
    if (!editing || !t || busy) return;
    edit(editing.id, t);
    setEditing(null);
  };

  // Vote on an answer: remember it (one vote per answer) and fire-and-forget the question's ID and the vote, so the record keeps its rating.
  // Telemetry only: a failed POST is swallowed and never touches the thread.
  const sent = useRef(new Set<string>());
  const vote = (t: Turn, v: Vote) => {
    if (S.votes[t.id] || sent.current.has(t.id)) return;
    sent.current.add(t.id);
    set((s) => ({ votes: { ...s.votes, [t.id]: v } }));
    try {
      fetch('/api/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ q: t.question, vote: v, id: t.qid }),
      }).catch(() => { /* telemetry only */ });
    } catch {
      /* telemetry only */
    }
  };

  return (
    <main style={{ display: 'flex', flexWrap: 'wrap', gap: 'clamp(24px,4vw,56px)', maxWidth: '1360px', margin: '0 auto', padding: 'clamp(28px,4vw,48px) clamp(18px,4vw,56px) 0', alignItems: 'flex-start' }}>
      {/* One readable column: answers run long, and a full-width line is hard to follow. */}
      <div style={{ flex: '1 1 620px', minWidth: '0', maxWidth: '920px', margin: '0 auto', display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 140px)' }}>
        {turns.length === 0 && (
          <div style={{ padding: 'clamp(24px,6vw,72px) 0 32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontFamily: MONO, fontSize: '12.5px', color: 'var(--accent)' }}>
              <PulseDot />
              {wording('ask', 'ready')}
            </div>
            <h1 style={{ margin: '18px 0 0', fontSize: 'clamp(40px,5vw,64px)', fontWeight: '500', letterSpacing: '-.04em', lineHeight: '1' }}>{wording('ask', 'title')}</h1>
            <p data-agent-e2 style={{ margin: '14px 0 0', maxWidth: '620px', fontSize: '15px', lineHeight: 1.5, color: 'var(--ink3)' }}>{wording('ask', 'intro')}</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,200px),1fr))', gap: '10px', marginTop: '32px' }}>
              {QUESTIONS.map((q, i) => (
                <button key={q} type="button" data-sample onClick={() => ask(q)} disabled={busy} className="h-tint-border60" style={{ display: 'flex', flexDirection: 'column', gap: '10px', padding: '18px', border: '1px solid rgba(var(--line-rgb),.12)', borderRadius: '10px', background: 'var(--panel)', fontSize: '15px', lineHeight: '1.45', textAlign: 'left' }}>
                  <span style={{ fontFamily: MONO, fontSize: '11.5px', color: 'var(--dim)' }}>{'0' + (i + 1)}</span>
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <div aria-live="polite" style={{ display: 'flex', flexDirection: 'column', gap: '22px', padding: '8px 0 24px' }}>
          {turns.map((t, ti) => {
            const isLast = ti === turns.length - 1;
            const text = t.answer ? showNames(t.answer.content) : '';
            const cites = citesOf(text);
            const qi = QUESTIONS.indexOf(t.question.trim());
            const live = t.status === 'sending' || t.status === 'working';
            return (
              <div key={t.id} style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
                {editing?.id === t.id ? (
                  <div ref={isLast ? lastUserRef : undefined} style={{ alignSelf: 'flex-end', flex: 'none', width: 'min(560px,100%)', display: 'flex', flexDirection: 'column', gap: '10px', scrollMarginTop: '96px' }}>
                    <textarea
                      autoFocus
                      value={editing.text}
                      onChange={(e) => setEditing({ id: t.id, text: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Escape') { e.stopPropagation(); setEditing(null); }
                        else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey) && !e.nativeEvent.isComposing) { e.preventDefault(); saveEdit(); }
                      }}
                      rows={2}
                      aria-label={wording('ask', 'edit-field')}
                      style={{ width: '100%', boxSizing: 'border-box', minHeight: '56px', resize: 'vertical', padding: '14px 18px', border: '1px solid color-mix(in oklch, var(--accent-fill) 55%, transparent)', borderRadius: '14px 14px 4px 14px', outline: '0', background: 'var(--panel2)', color: 'var(--ink)', font: 'inherit', fontSize: '16px', lineHeight: '1.5' }}
                    />
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                      <span style={{ marginRight: 'auto', ...small }}>{wording('ask', 'edit-resends')}</span>
                      <button type="button" onClick={() => setEditing(null)} className="h-accent" style={pill}>{wording('ask', 'edit-cancel')}</button>
                      <button type="button" onClick={saveEdit} disabled={busy || !editing.text.trim()} className="h-fill" style={fillBtn}>{wording('ask', 'edit-update')}</button>
                    </div>
                  </div>
                ) : (
                  <div data-user-msg ref={isLast ? lastUserRef : undefined} style={{ alignSelf: 'flex-end', flex: 'none', display: 'flex', alignItems: 'center', gap: '8px', maxWidth: '96%', scrollMarginTop: '96px', animation: 'isv-rise .3s ease both' }}>
                    {!busy && (
                      <button type="button" onClick={() => setEditing({ id: t.id, text: showNames(t.question) })} aria-label={wording('ask', 'edit-question')} title={wording('ask', 'edit-question')} className="h-accent" style={{ flex: 'none', display: 'grid', placeItems: 'center', width: '30px', height: '30px', padding: '0', border: LINE, borderRadius: '8px', background: 'none', color: 'var(--mute)' }}>
                        <svg {...svgProps} strokeWidth="2"><path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
                      </button>
                    )}
                    <div style={{ minWidth: '0', maxWidth: '560px', boxSizing: 'border-box', padding: '14px 18px', borderRadius: '14px 14px 4px 14px', background: 'var(--raised)', fontSize: '16px', lineHeight: '1.5', whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
                      {showNames(t.question)}
                      {t.files.length > 0 && <div style={{ marginTop: '8px', ...small }} data-sent-files>{t.files.map((f) => f.name).join(` ${wording('ask', 'dot')} `)}</div>}
                    </div>
                  </div>
                )}

                <div data-bot-msg="" style={{ display: 'flex', flex: 'none', gap: '14px', animation: 'isv-rise .3s ease both' }}>
                  <Mark />
                  <div style={{ flex: '1', minWidth: '0' }}>
                    {live ? <Working t={t} onRetry={() => retry(t.id)} /> : (
                      <>
                        <div style={{ fontFamily: MONO, fontSize: '12px', color: 'var(--mute)' }}>
                          {answeredFrom(t.status === 'failed' ? 0 : t.answer?.sources.length || cites.length)}
                        </div>
                        {t.notice && <p data-notice style={{ margin: '10px 0 0', fontSize: '15px', lineHeight: '1.55', color: 'var(--ink3)' }}>{t.notice}</p>}
                        {t.status === 'failed' && t.error && (
                          <div role="alert" data-failed style={{ marginTop: '10px' }}>
                            <p style={{ margin: '4px 0 0', fontSize: '15px', lineHeight: '1.55', color: 'var(--ink3)' }}>
                              {t.error.file ? wording('ask', 'error-with-file', { file: t.error.file, message: t.error.message }) : t.error.message}
                            </p>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
                              {t.error.kind === 'rejected' && t.error.file && (
                                <button type="button" data-send-without onClick={() => retry(t.id, t.error?.file ?? undefined)} className="h-tint10" style={{ padding: '8px 14px', border: '1px solid color-mix(in oklch, var(--accent-fill) 50%, transparent)', borderRadius: '999px', background: 'none', fontSize: '13.5px', fontWeight: '500', color: 'var(--accent)' }}>{wording('ask', 'send-without', { file: t.error.file })}</button>
                              )}
                              {t.error.kind !== 'bot' && t.error.kind !== 'limit' && (
                                <button type="button" onClick={() => retry(t.id)} className="h-tint10" style={{ padding: '8px 14px', border: '1px solid color-mix(in oklch, var(--accent-fill) 50%, transparent)', borderRadius: '999px', background: 'none', fontSize: '13.5px', fontWeight: '500', color: 'var(--accent)' }}>{wording('ask', 'try-again')}</button>
                              )}
                            </div>
                          </div>
                        )}
                        {t.answer && (
                          <div style={{ marginTop: '10px' }}>
                            {text && <Answer text={text} onNavigate={onNavigate} />}
                            {t.answer.type === 'clarify' && t.answer.questions.length > 0 && (
                              <ul data-clarify style={{ margin: '12px 0 0', paddingLeft: '20px' }}>
                                {t.answer.questions.map((q, i) => <li key={i}>{showNames(q)}</li>)}
                              </ul>
                            )}
                            {t.answer.type === 'clarify' && <p style={{ margin: '12px 0 0', ...small }}>{wording('ask', 'clarify-reply')}</p>}
                          </div>
                        )}
                        {t.answer && (t.answer.sources.length > 0 || cites.length > 0) && (
                          <div data-sources style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '16px', animation: 'isv-rise .3s ease both' }}>
                            {t.answer.sources.map((s, i) => (
                              <span key={s.id} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', maxWidth: '100%', padding: '7px 12px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', fontSize: '13px', color: 'var(--ink3)' }}>
                                <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>{i + 1}</span>
                                <Link href={`/knowledge/${s.id}`} data-source-link className="h-text-accent" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</Link>
                                {s.book && <Link href={s.book} data-source-book className="h-text-accent" style={{ whiteSpace: 'nowrap' }}>{wording('ask', 'source-book')}</Link>}
                              </span>
                            ))}
                            {t.answer.sources.length === 0 && cites.map((c) => (
                              <button key={c.href} type="button" onClick={() => onNavigate(c.href)} className="h-accent" style={{ display: 'flex', gap: '8px', alignItems: 'center', maxWidth: '100%', padding: '7px 12px', border: '1px solid rgba(var(--line-rgb),.14)', borderRadius: '999px', background: 'none', fontSize: '13px', color: 'var(--ink3)' }}>
                                <span style={{ fontFamily: MONO, fontSize: '11px', color: 'var(--accent)' }}>{c.n}</span>
                                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.label}</span>
                              </button>
                            ))}
                          </div>
                        )}
                        {t.answer && text.trim() && (
                          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 8px', marginTop: '16px' }}>
                            <CopyAnswer />
                            <Thumbs voted={S.votes[t.id]} onVote={(v) => vote(t, v)} />
                          </div>
                        )}
                        {t.answer && qi >= 0 && (
                          <button type="button" onClick={() => showRoute('q' + qi)} className="h-ink" style={{ marginTop: '14px', padding: '0', border: '0', background: 'none', fontFamily: MONO, fontSize: '12px', color: 'var(--accent)' }}>
                            {wording('ask', 'route-link')}
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          {last && null}
        </div>

        <div style={{ position: 'sticky', bottom: '0', marginTop: 'auto', padding: '16px 0 24px', background: 'linear-gradient(transparent,var(--bg) 30%)' }}>
          {files.length > 0 && (
            <div data-attachments style={{ marginBottom: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {files.map((f) => (
                  <span key={f.name} style={{ ...pill, height: 'auto', padding: '6px 12px' }}>
                    {f.name}
                    <button type="button" aria-label={wording('ask', 'remove-file', { name: f.name })} onClick={() => { setFiles(files.filter((x) => x !== f)); setConfirmed(false); }} style={{ padding: '0', border: '0', background: 'none', color: 'var(--mute)' }}>×</button>
                  </span>
                ))}
              </div>
              {files.filter((f) => f.address).map((f) => (
                <p key={f.name} data-address-reminder style={{ margin: '0', fontSize: '13.5px', color: 'var(--ink3)' }}>{wording('ask', 'address-reminder', { name: f.name })}</p>
              ))}
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13.5px', color: 'var(--ink3)' }}>
                <input type="checkbox" data-confirm-files checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} />
                {wording('ask', 'confirm-files')}
              </label>
            </div>
          )}
          {problem && <p role="alert" data-attach-problem style={{ margin: '0 0 10px', fontSize: '13.5px', color: 'var(--red)' }}>{problem}</p>}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', padding: '8px 8px 8px 20px', border: '1px solid color-mix(in oklch, var(--accent-fill) 50%, transparent)', borderRadius: '10px', background: 'var(--panel2)', boxShadow: '0 0 0 6px color-mix(in oklch, var(--accent-fill) 6%, transparent)' }}>
            <span style={{ fontFamily: MONO, fontSize: '18px', color: 'var(--accent)' }}>›</span>
            <input
              ref={askRef}
              value={S.draft}
              onChange={(e) => set({ draft: e.target.value })}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) submit(); }}
              placeholder={wording('ask', 'ask-placeholder')}
              aria-label={wording('ask', 'ask-label')}
              style={{ flex: '1', minWidth: '0', padding: '12px 0', border: '0', outline: '0', background: 'none', fontSize: '17px' }}
            />
            <input
              type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" data-hp
              onChange={(e) => { hidden.current = e.target.value; }}
              style={{ position: 'absolute', left: '-10000px', width: '1px', height: '1px', opacity: 0 }}
            />
            <input ref={fileRef} type="file" multiple accept="image/png,image/jpeg,.csv,text/csv" data-file-input onChange={(e) => { void pick(e.target.files); }} style={{ display: 'none' }} />
            <button type="button" onClick={() => fileRef.current?.click()} disabled={busy} aria-label={wording('ask', 'attach-label')} title={wording('ask', 'attach-title', { images: ATTACH.images, csvs: ATTACH.csvs })} className="h-accent" style={pill}>{wording('ask', 'attach')}</button>
            <button type="button" onClick={submit} disabled={!canSend} className="h-fill" style={{ padding: '12px 20px', border: '0', borderRadius: '7px', background: 'var(--accent-fill)', color: '#0e1014', fontSize: '15px', fontWeight: '600' }}>{wording('ask', 'send')}</button>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'flex-end', marginTop: '10px', ...small }}>
            <button type="button" onClick={() => { newChat(); set({ draft: '' }); setEditing(null); setFiles([]); setConfirmed(false); setProblem(''); }} disabled={busy} className="h-ink" style={{ padding: '0', border: '0', background: 'none', color: 'var(--mute)', whiteSpace: 'nowrap' }}>{wording('ask', 'new-chat')}</button>
          </div>
        </div>
      </div>
    </main>
  );
}
