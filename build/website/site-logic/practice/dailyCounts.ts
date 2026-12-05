import { redisPipeline } from '../common/redis';

// The daily question's tally (R-PRACTICE-006): one Redis hash for each UTC day with two counters, answered and right,
// each moved by one atomic increment, the same Upstash store and the same best-effort contract as the 2am board.
// The hash expires after 40 days. Unconfigured or failing Redis returns null, and the page shows no share.

const TTL_S = 40 * 86400;
const keyOf = (day: number) => `daily:${day}`;

export type DailyCounts = { answered: number; right: number };

function read(reply: { result?: unknown } | undefined): DailyCounts | null {
  const list = reply?.result;
  if (!Array.isArray(list)) return null;
  return { answered: Number(list[0]) || 0, right: Number(list[1]) || 0 };
}

export async function readDaily(day: number): Promise<DailyCounts | null> {
  const r = await redisPipeline([['HMGET', keyOf(day), 'answered', 'right']]);
  return r ? read(r[0]) : null;
}

export async function recordDaily(day: number, right: boolean): Promise<DailyCounts | null> {
  const k = keyOf(day);
  const cmds: (string | number)[][] = [['HINCRBY', k, 'answered', 1]];
  if (right) cmds.push(['HINCRBY', k, 'right', 1]);
  cmds.push(['EXPIRE', k, TTL_S], ['HMGET', k, 'answered', 'right']);
  const r = await redisPipeline(cmds);
  return r ? read(r[r.length - 1]) : null;
}
