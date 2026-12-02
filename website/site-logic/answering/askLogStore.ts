import { makeAskLog, redisLogStore } from './askLog.mjs';
import { redisRaw } from '../common/redis';
import type { QuestionRecord } from '../telemetry/questionLog';

// The deployment's Ask log (R-ASK-009): Redis, 30 days. The only record of a question.
export const askLog = makeAskLog(redisLogStore(redisRaw));

type Rec = { id: string; ts: string; question: string; turn?: number; chapter?: string | null; status: string; answer?: string; model?: string; outcome?: string; tokens?: number; injection?: QuestionRecord['injection']; rating?: string; sources?: unknown[]; attachments?: unknown[] };

/** The records of the last 30 days, newest first, in the shape the admin digest draws. */
export async function readAskRecords(n = 2000): Promise<QuestionRecord[]> {
  const recs = (await askLog.recent(n)) as Rec[];
  return recs.map((r): QuestionRecord => ({
    id: r.id, ts: r.ts, question: r.question ?? '', chapter: r.chapter ?? null, turn: r.turn ?? 1,
    status: r.status === 'asked' ? ('asked' as const) : r.status === 'error' ? ('error' as const) : ('answered' as const),
    answerChars: r.answer?.length ?? 0, sources: Array.isArray(r.sources) ? r.sources.length : 0,
    rating: r.rating === 'up' || r.rating === 'down' ? r.rating : null,
    attachments: Array.isArray(r.attachments) ? r.attachments.length : 0,
    model: r.model ?? 'agent-e2', finishReason: r.outcome ?? null, tokens: r.tokens ?? null, injection: r.injection,
  })).sort((a, b) => (a.ts < b.ts ? 1 : -1));
}
