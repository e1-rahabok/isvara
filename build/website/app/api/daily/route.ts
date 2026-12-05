import { utcDay } from '@/site-logic/practice/dailyQuestion.mjs';
import { readDaily, recordDaily } from '@/site-logic/practice/dailyCounts';

// The daily question's tally (R-PRACTICE-006). Telemetry-grade, like the visits counter: no sign-in, no profile, one atomic
// increment for each answer. Only today's UTC day takes an answer; a day that is not today is read, never written.
export const runtime = 'nodejs';

export async function GET(req: Request) {
  const day = Number(new URL(req.url).searchParams.get('day'));
  if (!Number.isInteger(day) || Math.abs(day - utcDay()) > 40) return Response.json({ ok: false }, { status: 400 });
  const counts = await readDaily(day);
  return Response.json(counts ? { ok: true, ...counts } : { ok: false });
}

export async function POST(req: Request) {
  let body: { day?: unknown; right?: unknown } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }
  if (typeof body.right !== 'boolean' || body.day !== utcDay()) return Response.json({ ok: false }, { status: 400 });
  const counts = await recordDaily(body.day, body.right);
  return Response.json(counts ? { ok: true, ...counts } : { ok: false });
}
