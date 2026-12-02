import { redisPipeline } from '../common/redis';

// The quiz's anonymous score record (R-PRACTICE-005, R-PRACTICE-015): one Redis hash for each topic, the field a score, the value how many rounds had it, each moved
// by one atomic increment. Nothing else is stored: no answer, no name, no address. The same Upstash store and best-effort contract as the 2am board; an unconfigured or
// failing store returns null, and the page says too few rounds have been played.

const key = (topic: string) => `quiz:scores:${topic}`;

export async function recordScore(topic: string, score: number): Promise<Record<string, number> | null> {
  const k = key(topic);
  const r = await redisPipeline([['HINCRBY', k, String(score), 1], ['HGETALL', k]]);
  const list = r?.[1]?.result;
  if (!Array.isArray(list)) return null;
  const counts: Record<string, number> = {};
  for (let i = 0; i + 1 < list.length; i += 2) counts[String(list[i])] = Number(list[i + 1]) || 0;
  return counts;
}
