import { redisPipeline } from '../common/redis';
import { percentile } from './exam.mjs';

// The exam's anonymous record (R-EXAM-007, R-EXAM-014): one count for each total of a set, in a Redis hash that holds
// the set's date and the totals and nothing else, so no answer, name or address is stored. Best-effort, as the site's other
// counters: null when Redis is unconfigured or failing, and the result then says too few have taken the set to compare.
const key = (set: string) => `exam:${set}`;
const bad = (x: { error?: string } | null | undefined) => x != null && x.error !== undefined;

export type ExamPercentile = { tooFew: true; n: number } | { tooFew: false; n: number; percent: number };

/** Count one finished exam of a set on its total, and return where the total stands. */
export async function recordExam(set: string, total: number): Promise<ExamPercentile | null> {
  const r = await redisPipeline([['HINCRBY', key(set), String(total), 1], ['HGETALL', key(set)]]);
  if (!r || r.some(bad)) return null;
  const flat = r[1]?.result;
  if (!Array.isArray(flat)) return null;
  const counts: Record<string, number> = {};
  for (let i = 0; i + 1 < flat.length; i += 2) counts[String(flat[i])] = Number(flat[i + 1]) || 0;
  return percentile(total, counts) as ExamPercentile;
}
