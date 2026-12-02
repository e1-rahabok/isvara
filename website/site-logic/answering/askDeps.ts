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
import { newQuestionId } from '../telemetry/questionLog';

// The real parts the Ask routes hand to askFlow.mjs (R-ASK-001 to 013). Everything outside the process is named here once.

const askLog = makeAskLog(redisLogStore(redisRaw));

// The Ask log of R-ASK-009 is the only record of a question: Redis, 30 days. No question writes to the Blob store from M5 on.
const log = askLog;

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
