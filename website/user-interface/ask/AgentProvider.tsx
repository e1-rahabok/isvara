'use client';

import { createContext, lazy, Suspense, useCallback, useContext, useRef, useState } from 'react';
import type { UIMessage } from 'ai';
import { nameBook, type NameKind } from '@/site-logic/answering/aliases';
import type { ChatApi } from './ChatCore';

// The chat library (useChat, the transport, zod) is about 50 kB of script that only a visitor who asks needs, so it is loaded when the
// first question is sent or edited, never with a Book page (R-PERF-002). Until then the thread is empty and idle, which is the truth.
const ChatCore = lazy(() => import('./ChatCore'));
const IDLE: ChatApi = { messages: [], status: 'ready', error: undefined, send: () => {}, setMessages: () => {}, clearError: () => {} };

type AgentValue = {
  messages: UIMessage[];
  busy: boolean;
  error?: Error;
  isOpen: boolean;
  seed: string;
  open: (seed?: string) => void;
  close: () => void;
  /** Send a question. Falls back to the active chapter context for grounding. */
  ask: (text: string, chapter?: string) => void;
  /** Edit an earlier user message: drop it and everything after, then resend the new text.
   *  escalate=true (the panel's retry button) asks the server for the sturdy model outright. */
  edit: (id: string, text: string, chapter?: string, escalate?: boolean) => void;
  newChat: () => void;
  /** Reader pages register their chapter so docked questions carry context. */
  setChapter: (chapter?: string) => void;
  /** Names that must not leave the browser (the health check's estate): from now on every question
   *  goes out with them swapped for stand-ins, and `showNames` swaps the stand-ins back for display. */
  addNames: (names: Iterable<[NameKind, string]>) => void;
  showNames: (text: string) => string;
};

const Ctx = createContext<AgentValue | null>(null);

export function useAgent() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAgent must be used within <AgentProvider>');
  return c;
}

// One shared chat instance, used by the home inline panel, the ⌘I modal, and the reader
// FAB — so they all read and write the same thread. Mirrors the transport wiring of the
// old CopilotRail (passes `chapter` in the request body for chapter-aware grounding).
export function AgentProvider({ children }: { children: React.ReactNode }) {
  // The loaded chat publishes its state here; a question asked before it has loaded waits in `pending` and is sent when it has.
  const [chat, setChat] = useState<ChatApi>(IDLE);
  const [wanted, setWanted] = useState(false);
  const pending = useRef<((c: ChatApi) => void)[]>([]);
  const chatRef = useRef<ChatApi>(IDLE);
  const onChat = useCallback((c: ChatApi) => {
    chatRef.current = c;
    setChat(c);
    const queued = pending.current;
    pending.current = [];
    queued.forEach((f) => f(c));
  }, []);
  const withChat = useCallback((f: (c: ChatApi) => void) => {
    if (chatRef.current !== IDLE) f(chatRef.current);
    else { pending.current.push(f); setWanted(true); }
  }, []);
  const { messages, status, error } = chat;
  const sendMessage = useCallback((m: { text: string }, o: { body: object }) => withChat((c) => c.send(m, o)), [withChat]);
  const setMessages = useCallback((m: UIMessage[]) => withChat((c) => c.setMessages(m)), [withChat]);
  const clearError = useCallback(() => chatRef.current.clearError(), []);

  // The estate's names stay here: questions are stored and sent with stand-ins (site-logic/answering/aliases.ts).
  const [book] = useState(nameBook);
  const addNames = useCallback((names: Iterable<[NameKind, string]>) => book.add(names), [book]);
  const showNames = useCallback((text: string) => book.show(text), [book]);

  const [isOpen, setIsOpen] = useState(false);
  const [seed, setSeed] = useState('');
  const [chapter, setChapterState] = useState<string | undefined>(undefined);

  const busy = status === 'submitted' || status === 'streaming';

  const open = useCallback((s?: string) => {
    if (s !== undefined) setSeed(s);
    setIsOpen(true);
  }, []);
  const close = useCallback(() => {
    setIsOpen(false);
    setSeed(''); // the seed is one-shot: never re-fill the input with a stale reader prefix
  }, []);
  const setChapter = useCallback((c?: string) => setChapterState(c), []);

  const ask = useCallback(
    (text: string, ch?: string) => {
      const t = text.trim();
      if (!t) return;
      sendMessage({ text: book.hide(t) }, { body: { chapter: ch ?? chapter } });
    },
    [sendMessage, chapter, book],
  );

  // Edit-and-resend: truncate the thread to just before the edited user message, then send the
  // new text as a fresh turn. setMessages updates the chat store synchronously, so the subsequent
  // sendMessage appends onto the truncated history and the agent re-answers from the new question.
  const edit = useCallback(
    (id: string, text: string, ch?: string, escalate?: boolean) => {
      const t = text.trim();
      if (!t || status === 'submitted' || status === 'streaming') return; // never edit mid-stream
      const idx = messages.findIndex((m) => m.id === id);
      if (idx !== -1) setMessages(messages.slice(0, idx));
      sendMessage({ text: book.hide(t) }, { body: { chapter: ch ?? chapter, ...(escalate ? { escalate: true } : {}) } });
    },
    [messages, setMessages, sendMessage, chapter, status, book],
  );

  const newChat = useCallback(() => {
    clearError();
    setMessages([]);
    setSeed('');
  }, [clearError, setMessages]);

  // (Escape handling lives in AskIoModal, which can see whether the search palette is stacked on
  // top; a window-level listener here closed the modal even when Escape was meant for the palette.)

  return (
    <Ctx.Provider
      value={{ messages, busy, error, isOpen, seed, open, close, ask, edit, newChat, setChapter, addNames, showNames }}
    >
      {children}
      {wanted && <Suspense fallback={null}><ChatCore onChat={onChat} /></Suspense>}
    </Ctx.Provider>
  );
}
