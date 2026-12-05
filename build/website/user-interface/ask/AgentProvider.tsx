'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { nameBook, type NameKind } from '@/site-logic/answering/aliases';

// The site's one Ask thread: a question goes to Agent E2 as a job and is read every 10 seconds until it ends (R-ASK-001, R-ASK-002).
// The thread outlives the screens, so the ⌘I hand-off, a calculator's question and the Ask screen share it. The estate's names stay
// here (R-ASK-009): a question leaves with stand-ins, and `showNames` swaps them back for display.

export const POLL_MS = 10_000;

export type Source = { id: string; title: string; book: string | null };
export type Answer = { type: 'answer' | 'clarify'; content: string; questions: string[]; sources: Source[]; looped?: boolean; traceId?: string | null };
export type FileMeta = { name: string; type: string; size: number };
export type Payload = { name: string; type: string; data: string };
export type Turn = {
  id: string;
  question: string;
  files: FileMeta[];
  status: 'sending' | 'working' | 'done' | 'failed';
  startedAt: number;
  stage: string;
  stale: boolean;
  answer?: Answer;
  /** A reply that never reached Agent E2 (a refused or limited question), shown in the answer's place. */
  notice?: string;
  error?: { kind: string; message: string; file?: string | null };
  job?: string;
  qid?: string;
  ts?: string;
  cached?: boolean;
  /** The question and Agent E2's questions of the clarifying round this turn answers (R-ASK-011). */
  round?: { first: string; questions: string };
  chapter?: string;
  payload?: Payload[];
};

export type AskOptions = { attachments?: Payload[]; confirmed?: boolean };

type AgentValue = {
  turns: Turn[];
  busy: boolean;
  isOpen: boolean;
  seed: string;
  open: (seed?: string) => void;
  close: () => void;
  /** Send a question. Falls back to the active chapter context for grounding. */
  ask: (text: string, chapter?: string, opts?: AskOptions) => void;
  /** Edit an earlier question: drop it and everything after, then send the new text. */
  edit: (id: string, text: string, chapter?: string) => void;
  /** Send a turn again, optionally without one of its files. */
  retry: (id: string, withoutFile?: string) => void;
  newChat: () => void;
  /** Reader pages register their chapter so questions carry context. */
  setChapter: (chapter?: string) => void;
  /** Names that must not leave the browser (the health check's estate): from now on every question
   *  goes out with them swapped for stand-ins, and `showNames` swaps the stand-ins back for display. */
  addNames: (names: Iterable<[NameKind, string]>) => void;
  showNames: (text: string) => string;
  /** The hidden field of the bot check (R-PROTECT-002): a person leaves it empty. */
  hidden: React.MutableRefObject<string>;
};

const Ctx = createContext<AgentValue | null>(null);

export function useAgent() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAgent must be used within <AgentProvider>');
  return c;
}

const post = (url: string, body: unknown) =>
  fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

let counter = 0;
const newId = () => `t${Date.now().toString(36)}${(counter++).toString(36)}`;

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const turnsRef = useRef<Turn[]>([]);
  const [book] = useState(nameBook);
  const hidden = useRef('');
  const addNames = useCallback((names: Iterable<[NameKind, string]>) => book.add(names), [book]);
  const showNames = useCallback((text: string) => book.show(text), [book]);

  const [isOpen, setIsOpen] = useState(false);
  const [seed, setSeed] = useState('');
  const [chapter, setChapterState] = useState<string | undefined>(undefined);

  const commit = useCallback((f: (t: Turn[]) => Turn[]) => {
    turnsRef.current = f(turnsRef.current);
    setTurns(turnsRef.current);
  }, []);
  const patch = useCallback((id: string, p: Partial<Turn>) => commit((ts) => ts.map((t) => (t.id === id ? { ...t, ...p } : t))), [commit]);

  const busy = turns.some((t) => t.status === 'sending' || t.status === 'working');

  const send = useCallback(async (t: Turn) => {
    const prior = turnsRef.current.slice(0, turnsRef.current.findIndex((x) => x.id === t.id));
    // The earlier turns of the topic, oldest first; a clarifying round counts as one turn of its first question.
    const history = prior.filter((x) => x.status === 'done' && x.answer?.type === 'answer' && !x.cached).map((x) => ({ question: x.round?.first ?? x.question, answer: x.answer!.content }));
    const turns = t.round ? [t.round.first, t.round.questions, t.question] : undefined;
    try {
      const res = await post('/api/ask', {
        question: t.question, history, turns, chapter: t.chapter, attachments: t.payload, confirmed: Boolean(t.payload?.length), hp: hidden.current,
        escalate: false,
      });
      const j = await res.json().catch(() => ({}));
      if (res.status === 403) return patch(t.id, { status: 'failed', error: { kind: 'bot', message: j.error ?? 'The check that you are not a bot did not pass. Reload the page and ask again.' } });
      if (!res.ok) return patch(t.id, { status: 'failed', error: { kind: j.kind ?? (res.status === 429 ? 'limit' : 'unavailable'), message: j.error ?? 'Agent E2 is unavailable. Try again in a moment.', file: j.file } });
      if (j.kind === 'sample') return patch(t.id, { status: 'done', cached: true, answer: { type: 'answer', content: j.answer, questions: [], sources: [] }, payload: undefined });
      if (j.reply && !j.job) return patch(t.id, { status: 'done', notice: j.reply, payload: undefined });
      patch(t.id, { status: 'working', stage: 'Waiting for Agent E2 to start', job: j.job, qid: j.id, ts: j.ts, startedAt: Date.now() });
    } catch {
      patch(t.id, { status: 'failed', error: { kind: 'unavailable', message: 'Agent E2 is unavailable. Try again in a moment.' } });
    }
  }, [patch]);

  // One read of the working job every 10 seconds, and never more often (R-ASK-002).
  const working = turns.find((t) => t.status === 'working' && t.job);
  const workingId = working?.id;
  useEffect(() => {
    if (!workingId) return;
    let reading = false;
    const read = async () => {
      const t = turnsRef.current.find((x) => x.id === workingId);
      if (!t || t.status !== 'working' || reading) return;
      reading = true;
      try {
        const res = await post('/api/ask/job', { job: t.job, id: t.qid, ts: t.ts, question: t.question, turn: turnsRef.current.indexOf(t) + 1, chapter: t.chapter, attachments: t.files });
        const j = await res.json();
        if (j.state === 'done') patch(t.id, { status: 'done', stage: '', stale: false, answer: j.answer, payload: undefined });
        else if (j.state === 'failed') patch(t.id, { status: 'failed', stale: false, error: { kind: j.error?.reason ?? 'failed', message: j.error?.message ?? 'Agent E2 could not answer.' } });
        else if (j.state === 'unreachable') patch(t.id, { status: 'failed', stale: false, error: { kind: 'unavailable', message: j.error?.message ?? 'Agent E2 is unavailable. Try again in a moment.' } });
        else patch(t.id, { stage: j.stage ?? t.stage, stale: j.stale === true });
      } catch {
        patch(t.id, { status: 'failed', error: { kind: 'unavailable', message: 'Agent E2 is unavailable. Try again in a moment.' } });
      } finally {
        reading = false;
      }
    };
    const timer = window.setInterval(read, POLL_MS);
    return () => window.clearInterval(timer);
  }, [workingId, patch]);

  const open = useCallback((s?: string) => {
    if (s !== undefined) setSeed(s);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => {
    setIsOpen(false);
    setSeed(''); // the seed is one-shot: never re-fill the input with a stale reader prefix
  }, []);
  const setChapter = useCallback((c?: string) => setChapterState(c), []);

  const start = useCallback((text: string, ch: string | undefined, opts?: AskOptions) => {
    const q = book.hide(text.trim());
    if (!q) return;
    const last = turnsRef.current[turnsRef.current.length - 1];
    // A reply to Agent E2's clarifying questions goes back with the round, so the answer comes in the same thread (R-ASK-011).
    const round = last?.status === 'done' && last.answer?.type === 'clarify' ? { first: last.round?.first ?? last.question, questions: last.answer.questions.join('\n') } : undefined;
    const t: Turn = {
      id: newId(), question: q, files: (opts?.attachments ?? []).map((a) => ({ name: a.name, type: a.type, size: Math.floor(a.data.length * 0.75) })),
      status: 'sending', startedAt: Date.now(), stage: 'Sending your question', stale: false, round, chapter: ch ?? chapter, payload: opts?.attachments,
    };
    commit((ts) => [...ts, t]);
    void send(t);
  }, [book, chapter, commit, send]);

  const ask = useCallback((text: string, ch?: string, opts?: AskOptions) => {
    if (turnsRef.current.some((t) => t.status === 'sending' || t.status === 'working')) return;
    start(text, ch, opts);
  }, [start]);

  const edit = useCallback((id: string, text: string, ch?: string) => {
    if (!text.trim() || turnsRef.current.some((t) => t.status === 'sending' || t.status === 'working')) return; // never edit mid-answer
    const idx = turnsRef.current.findIndex((t) => t.id === id);
    if (idx !== -1) commit((ts) => ts.slice(0, idx));
    start(text, ch);
  }, [commit, start]);

  const retry = useCallback((id: string, withoutFile?: string) => {
    const t = turnsRef.current.find((x) => x.id === id);
    if (!t || turnsRef.current.some((x) => x.status === 'sending' || x.status === 'working')) return;
    const payload = t.payload?.filter((p) => p.name !== withoutFile);
    commit((ts) => ts.filter((x) => x.id !== id));
    const text = book.show(t.question);
    start(text, t.chapter, { attachments: payload, confirmed: true });
  }, [book, commit, start]);

  const newChat = useCallback(() => {
    commit(() => []);
    setSeed('');
  }, [commit]);

  // (Escape handling lives in the modal, which can see whether the search palette is stacked on
  // top; a window-level listener here closed the modal even when Escape was meant for the palette.)

  return (
    <Ctx.Provider value={{ turns, busy, isOpen, seed, open, close, ask, edit, retry, newChat, setChapter, addNames, showNames, hidden }}>
      {children}
    </Ctx.Provider>
  );
}
