import { after } from 'next/server';
import { isUsage } from '@/site-logic/telemetry/usage';
import { recordUse } from '@/site-logic/telemetry/usageLog';

// Tool usage beacon (site-logic/telemetry/usage.ts `track`). Answers at once and counts after the response, so a slow
// or failing Redis is never felt; only pairs on the allowlist are counted.
export async function POST(req: Request) {
  let tool = '';
  let event = '';
  try {
    const b = (await req.json()) as { t?: unknown; e?: unknown };
    tool = String(b?.t ?? '');
    event = String(b?.e ?? '');
  } catch {
    /* not JSON: nothing to count */
  }
  if (isUsage(tool, event)) after(() => recordUse(tool, event));
  return new Response(null, { status: 204 });
}
