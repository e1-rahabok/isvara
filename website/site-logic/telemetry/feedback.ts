import { redisPipeline } from '../common/redis';

// Answer feedback: thumbs up/down on Ask answers, kept in Upstash Redis (atomic counters + a capped
// list of recent votes with their question, so the admin digest can see WHERE answers land badly).
// Same store and best-effort contract as the question log's read-index; nothing here is on the chat
// response path.

const UP = 'fb:up';
const DOWN = 'fb:down';
const RECENT = 'fb:recent'; // LPUSH'd JSON entries, newest first, trimmed to RECENT_CAP
const RECENT_CAP = 100;

export type FeedbackVote = 'up' | 'down';
export type FeedbackEntry = { q: string; v: FeedbackVote; ts: string };

// Record one vote. Best-effort: returns false when Redis is unconfigured or the write fails.
export async function recordFeedback(question: string, vote: FeedbackVote): Promise<boolean> {
  const entry: FeedbackEntry = { q: question.trim().slice(0, 500), v: vote, ts: new Date().toISOString() };
  const res = await redisPipeline([
    ['INCR', vote === 'up' ? UP : DOWN],
    ['LPUSH', RECENT, JSON.stringify(entry)],
    ['LTRIM', RECENT, 0, RECENT_CAP - 1],
  ]);
  return !!res && !res.some((x) => x != null && x.error !== undefined);
}

export type FeedbackDigest = { up: number; down: number; recent: FeedbackEntry[] };

// The admin digest read. Returns null when Redis is unconfigured/unavailable (the section hides).
export async function readFeedback(limit = 30): Promise<FeedbackDigest | null> {
  const res = await redisPipeline([
    ['GET', UP],
    ['GET', DOWN],
    ['LRANGE', RECENT, 0, limit - 1],
  ]);
  if (!res || res.some((x) => x != null && x.error !== undefined)) return null;
  const recent: FeedbackEntry[] = [];
  for (const raw of (res[2]?.result as string[] | undefined) ?? []) {
    try {
      const e = JSON.parse(raw) as FeedbackEntry;
      if (e && (e.v === 'up' || e.v === 'down')) recent.push(e);
    } catch {
      /* skip malformed */
    }
  }
  return { up: Number(res[0]?.result) || 0, down: Number(res[1]?.result) || 0, recent };
}
