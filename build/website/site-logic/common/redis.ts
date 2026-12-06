// A tiny Upstash Redis REST client for server-side telemetry. The visits counter
// (app/api/visits/route.ts) has its own inline version; this generalises it to arbitrary commands and
// pipelines so the question log can keep a fast Redis read-index. Every function returns null when the
// store is unconfigured (local dev has no KV vars) or a call fails, so callers can degrade to their
// durable Blob fallback rather than throw.

function redisEnv(): { url: string; token: string } | null {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url: url.replace(/\/$/, ''), token } : null;
}

/** True where a store is connected: the same settings that every read and write of the store uses (R-CONTENT-030, R-DEPLOY-003). */
export function storeConnected(): boolean {
  return redisEnv() !== null;
}

// One Redis command over the REST endpoint (POST a JSON array, get back { result }). Returns the raw
// result (number, string, array, or null) or null on any failure. Note 0 / "" / [] pass through.
export async function redisRaw(command: (string | number)[]): Promise<unknown | null> {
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
    return data.result ?? null;
  } catch {
    return null;
  }
}

export type RedisReply = { result?: unknown; error?: string };

// A pipeline of commands in a single round trip (POST to /pipeline, get back an array of { result }).
// Returns the reply array, or null if the store is unconfigured or the call fails.
export async function redisPipeline(commands: (string | number)[][]): Promise<RedisReply[] | null> {
  const env = redisEnv();
  if (!env) return null;
  try {
    const res = await fetch(`${env.url}/pipeline`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.token}`, 'content-type': 'application/json' },
      body: JSON.stringify(commands),
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return (await res.json()) as RedisReply[];
  } catch {
    return null;
  }
}
