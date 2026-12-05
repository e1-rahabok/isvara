// A durable visitor tally backed by an atomic Redis counter (Upstash free tier) over its REST API.
// One INCR per page load: atomic and always fresh, so there is no race and no stale read. This
// replaces the old Blob read-modify-write, whose reads came back stale from the CDN and lost (or
// reversed) increments.
//
// Configure by connecting Upstash Redis (or Vercel KV, which is Upstash-backed) to the project;
// that sets UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN (KV_REST_API_* are also accepted).
// Without them the route returns no count and the header pill simply hides — EXCEPT in local dev,
// where a small file-backed fallback keeps the pill visible (the real KV vars are Production/Preview
// scoped, so `npm run dev` has none; using the real ones would inflate the live counter).
import fs from 'node:fs';
import path from 'node:path';

export const runtime = 'nodejs';

const KEY = 'visits:total';

// Dev-only local tally (NEVER used in production: prod either has KV or intentionally hides the pill).
const DEV_FILE = path.join(process.cwd(), '.visits-dev.json');
function devVisit(incr: boolean): number {
  let n = 0;
  try {
    n = JSON.parse(fs.readFileSync(DEV_FILE, 'utf-8')).count || 0;
  } catch {}
  if (incr) {
    n += 1;
    try {
      fs.writeFileSync(DEV_FILE, JSON.stringify({ count: n }));
    } catch {}
  }
  return n;
}
const devFallback = () => process.env.NODE_ENV !== 'production';

function redisEnv(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

// Run one Redis command through the Upstash REST endpoint (POST a JSON array, get { result }).
// Returns null when the store is unconfigured or the call fails, so callers can degrade.
async function redis(command: string[]): Promise<number | null> {
  const env = redisEnv();
  if (!env) return null;
  try {
    const res = await fetch(env.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.token}`, 'content-type': 'application/json' },
      body: JSON.stringify(command),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: unknown };
    const n = Number(data.result);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const count = await redis(['GET', KEY]);
  if (count == null && devFallback()) return Response.json({ count: devVisit(false) });
  return Response.json({ count: count ?? 0 });
}

export async function POST() {
  const count = await redis(['INCR', KEY]);
  if (count == null && devFallback()) return Response.json({ count: devVisit(true) });
  return Response.json(count == null ? {} : { count });
}
