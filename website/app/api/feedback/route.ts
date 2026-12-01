import { recordFeedback } from '@/site-logic/telemetry/feedback';

// Answer feedback: the thumbs on each iO answer POST here. Telemetry only (same trust level as the
// visits counter): no auth, atomic Redis writes, and it always answers ok so the UI never surfaces a
// telemetry failure to the reader.
export const runtime = 'nodejs';

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as { q?: unknown; vote?: unknown };
    const vote = body.vote === 'up' || body.vote === 'down' ? body.vote : null;
    const q = typeof body.q === 'string' ? body.q : '';
    if (!vote || !q.trim()) return Response.json({ ok: false }, { status: 400 });
    await recordFeedback(q, vote);
  } catch {
    /* malformed body / store down: telemetry is best-effort */
  }
  return Response.json({ ok: true });
}
