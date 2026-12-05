import { redisPipeline } from '../common/redis';
import { dayKey, pairsToMap } from './downloadLog';
import { PLAYS } from '../practice/gameBoard';

// The counters behind site-logic/telemetry/usage.ts: atomic Redis hashes, the same store and best-effort contract as
// the download and visit counters (a failure here never reaches the visitor). One all-time hash and
// one hash per UTC day (kept 40 days, for "this week"), each field `<tool>:<event>`.

const ALL = 'use:all';
const DAY = (d: string) => `use:day:${d}`;
const KEEP_S = 40 * 24 * 3600;
const WEEK = 7;

/** Best-effort. Returns false when Redis is unconfigured (local dev) or the write fails. */
export async function recordUse(tool: string, event: string): Promise<boolean> {
  const field = `${tool}:${event}`;
  const day = DAY(dayKey());
  const res = await redisPipeline([
    ['HINCRBY', ALL, field, 1],
    ['HINCRBY', day, field, 1],
    ['EXPIRE', day, KEEP_S],
  ]);
  return !!res && !res.some((x) => x != null && x.error !== undefined);
}

/** Counts by `<tool>:<event>`: all time, and the last seven UTC days (today included). */
export type UsageDigest = { all: Record<string, number>; week: Record<string, number>; plays2am: number };

/** The admin digest read. Returns null when Redis is unconfigured, so the section can hide. */
export async function readUsage(): Promise<UsageDigest | null> {
  const days = Array.from({ length: WEEK }, (_, i) => dayKey(new Date(Date.now() - i * 24 * 3600 * 1000)));
  const res = await redisPipeline([['HGETALL', ALL], ['GET', PLAYS], ...days.map((d) => ['HGETALL', DAY(d)])]);
  if (!res || res.some((x) => x != null && x.error !== undefined)) return null;
  const week: Record<string, number> = {};
  for (const r of res.slice(2)) {
    for (const [k, n] of Object.entries(pairsToMap(r?.result))) week[k] = (week[k] ?? 0) + n;
  }
  return { all: pairsToMap(res[0]?.result), week, plays2am: Number(res[1]?.result) || 0 };
}
