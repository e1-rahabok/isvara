import { handleJob } from '@/site-logic/answering/askFlow.mjs';
import { askDeps } from '@/site-logic/answering/askDeps';

// One read of an answer job (R-ASK-002). The browser asks once every 10 seconds.
export const runtime = 'nodejs';
export const maxDuration = 30;

export async function POST(req: Request) {
  let body: unknown;
  try { body = await req.json(); } catch { return Response.json({ error: 'The request could not be read.' }, { status: 400 }); }
  try {
    return await handleJob(body, askDeps);
  } catch (err) {
    console.error('ask job error', err);
    return Response.json({ state: 'unreachable', error: { reason: 'unavailable', message: 'Agent E2 is unavailable. Try again in a moment.' } });
  }
}
