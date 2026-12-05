import { randomUUID } from 'node:crypto';

// The shape the admin digest draws, and the id of a question. The record of a question is the Ask log of R-ASK-009
// (site-logic/answering/askLog.mjs, Redis, 30 days). No question is written to the Blob store.

export type QuestionRecord = {
  id: string; // q_<epochMs>_<uuid8>
  ts: string; // ISO 8601 UTC
  question: string;
  chapter: string | null; // grounding context from the reader (book/section), or null
  turn: number; // number of user messages in the thread (1 = first question)
  // 'asked' is the baseline written when the question arrives; the outcome overwrites it. A record still 'asked' means the visitor left mid-answer.
  status: 'asked' | 'answered' | 'error';
  answerChars: number; // length of the answer (0 on error)
  sources: number; // knowledge files the answer listed
  rating: 'up' | 'down' | null;
  attachments: number;
  model: string;
  finishReason: string | null;
  tokens: number | null;
  // The guard's pre-scan: `flagged` is a high-precision hit; `suspect` is a single-side match; `patterns` are the matched slugs.
  injection?: { flagged: boolean; suspect: boolean; patterns: string[] };
};

export function newQuestionId(nowMs: number): string {
  return `q_${nowMs}_${randomUUID().slice(0, 8)}`;
}
