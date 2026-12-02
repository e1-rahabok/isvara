import { handleAsk } from '@/site-logic/answering/askFlow.mjs';
import { askDeps } from '@/site-logic/answering/askDeps';

// A question to Agent E2 as a job (R-ASK-001). The checks, the guard and the call are in askFlow.mjs.
export const runtime = 'nodejs';
export const maxDuration = 60;

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return Response.json({ error: 'The question could not be read.' }, { status: 400 }); }
  try {
    return await handleAsk(body, { ...askDeps, guard: askDeps.guard(req) });
  } catch (err) {
    console.error('ask route error', err);
    return Response.json({ error: 'Agent E2 is unavailable. Try again in a moment.' }, { status: 503 });
  }
}
