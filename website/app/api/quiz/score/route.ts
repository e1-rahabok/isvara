import { recordScore } from '@/site-logic/practice/quizScores';
import { percentileOf, ROUND } from '@/site-logic/practice/round.mjs';

// The quiz's one request (R-PRACTICE-005, R-PRACTICE-015): a finished round's topic and score, nothing else. Answers the share of stored rounds that scored lower,
// or null with fewer than 20. No sign-in, no profile.
export const runtime = 'nodejs';

export async function POST(req: Request) {
  let body: { topic?: unknown; score?: unknown } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  const { topic, score } = body;
  if (typeof topic !== 'string' || !/^[a-z0-9/-]{1,80}$/.test(topic) || typeof score !== 'number' || !Number.isInteger(score) || score < 0 || score > ROUND) {
    return Response.json({ ok: false }, { status: 400 });
  }
  const counts = await recordScore(topic, score);
  return Response.json(counts ? { ok: true, percentile: percentileOf(counts, score) } : { ok: false, percentile: null });
}
