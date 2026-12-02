import { after } from 'next/server';
import { getVercelOidcToken } from '@vercel/oidc';
import { guardQuestion } from './askGuard';
import { sampleAnswer } from './sampleAnswers';
import { scanInjection } from './injectionScan';
import { cutDegenerate } from './loopGuard';
import { makeModelGuard } from './guardTurn.mjs';
import { startJob, readJob, refusalOf } from './agentE2.mjs';
import { makeAskLog, redisLogStore } from './askLog.mjs';
import { LOOP_NOTICE } from './askFlow.mjs';
import bookMap from '@/book/book-map.json';
import { redisRaw } from '../common/redis';
import { logQuestion, newQuestionId, type QuestionRecord } from '../telemetry/questionLog';

// The real parts the Ask routes hand to askFlow.mjs (R-ASK-001 to 013). Everything outside the process is named here once.

const askLog = makeAskLog(redisLogStore(redisRaw));

type Rec = { id: string; ts: string; question: string; turn: number; chapter: string | null; status: string; answer?: string; model?: string; outcome?: string; tokens?: number; injection?: QuestionRecord['injection']; rating?: string };

// The admin digest keeps reading its own record; the Ask log of R-ASK-009 is the one that holds the answer, the trace and the rating.
function digestRecord(r: Rec): QuestionRecord {
  return {
    id: r.id, ts: r.ts, question: r.question, chapter: r.chapter, turn: r.turn,
    status: r.status === 'answered' ? 'answered' : r.status === 'asked' ? 'asked' : 'error',
    answerChars: r.answer?.length ?? 0, tools: [], citations: { read: false, techdocs: false },
    model: r.model ?? 'agent-e2', finishReason: r.outcome ?? (r.status === 'asked' ? null : r.status),
    usage: { inputTokens: null, outputTokens: r.tokens ?? null }, injection: r.injection,
  };
}

const log = {
  async write(rec: Rec) {
    await askLog.write(rec);
    if (rec.id && rec.ts && rec.question) await logQuestion(digestRecord(rec));
  },
};

/** Writes after the response is sent where the platform allows, else before it returns. */
export async function later(work: () => Promise<unknown>) {
  try { after(work); } catch { await work(); }
}

// The section of the Book the course map names for a knowledge file, when it names one (R-ASK-004, R-CONTENT-024): a point of the map
// may list `files`, the knowledge file IDs it covers; its first section is the one. The map names none today.
type Pt = { files?: string[]; sections?: { book: string; page: string }[] };
export function sectionFor(id: string): string | null {
  const p = ((bookMap as { points?: Pt[] }).points ?? []).find((x) => x.files?.includes(id));
  const s = p?.sections?.[0];
  return s ? `/read/${s.book}/${s.page}` : null;
}

export const askDeps = {
  sectionFor,
  guard: (req: Request) => (q: Parameters<typeof guardQuestion>[1]) => guardQuestion(req, q),
  sampleAnswer,
  scan: (t: string) => scanInjection(t),
  modelGuard: makeModelGuard({ token: () => getVercelOidcToken().catch(() => '') }),
  e2: { startJob: (t: Parameters<typeof startJob>[0]) => startJob(t), readJob: (j: string) => readJob(j), refusalOf },
  log,
  newId: newQuestionId,
  // The same limits as the streamed answers of the past, applied to the whole text (R-ASK-013).
  cut: (text: string) => {
    const c = cutDegenerate(text);
    return c.tripped ? { text: `${c.text.trimEnd()}\n\n${LOOP_NOTICE}`, tripped: c.tripped } : { text, tripped: null };
  },
  askLog,
};
