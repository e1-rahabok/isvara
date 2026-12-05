import { redisPipeline } from '../common/redis';

// Download telemetry: what people actually take away. Atomic Redis counters, the same store and the
// same best-effort contract as the feedback and visit counters - a failure here must never affect
// the download itself, which is why the route fires this from `after()` and ignores the result.
//
// Counters only, no per-event blob: a download has nothing to record but its slug and the hour, and
// INCR cannot lose a count the way a read-modify-write would.

const TOTAL = 'dl:total';
const BY_SLUG = 'dl:slug'; // hash: slug -> count
const BY_DAY = 'dl:day'; // hash: YYYY-MM-DD -> count
const RECENT = 'dl:recent'; // LPUSH'd JSON, newest first
const RECENT_CAP = 60;
const DAYS_KEPT = 30;

export type DownloadEntry = { slug: string; ts: string };

/** Slugs the route serves. Anything else is a 404 and is not counted. */
export function dayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

/** Best-effort. Returns false when Redis is unconfigured (local dev) or the write fails. */
export async function recordDownload(slug: string): Promise<boolean> {
  const entry: DownloadEntry = { slug, ts: new Date().toISOString() };
  const res = await redisPipeline([
    ['INCR', TOTAL],
    ['HINCRBY', BY_SLUG, slug, 1],
    ['HINCRBY', BY_DAY, dayKey(), 1],
    ['LPUSH', RECENT, JSON.stringify(entry)],
    ['LTRIM', RECENT, 0, RECENT_CAP - 1],
  ]);
  return !!res && !res.some((x) => x != null && x.error !== undefined);
}

export type DownloadDigest = {
  total: number;
  /** Descending by count. */
  bySlug: { slug: string; count: number }[];
  /** Oldest first, one entry per day, gaps filled with 0 so the sparkline is honest. */
  byDay: { day: string; count: number }[];
  recent: DownloadEntry[];
};

/** Upstash returns a hash as a flat [field, value, field, value, ...] array. */
export function pairsToMap(flat: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  if (Array.isArray(flat)) {
    for (let i = 0; i + 1 < flat.length; i += 2) out[String(flat[i])] = Number(flat[i + 1]) || 0;
  } else if (flat && typeof flat === 'object') {
    // Some Upstash responses come back already shaped as an object.
    for (const [k, v] of Object.entries(flat as Record<string, unknown>)) out[k] = Number(v) || 0;
  }
  return out;
}

/** The admin digest read. Returns null when Redis is unconfigured, so the section can hide. */
export async function readDownloads(recentLimit = 24): Promise<DownloadDigest | null> {
  const res = await redisPipeline([
    ['GET', TOTAL],
    ['HGETALL', BY_SLUG],
    ['HGETALL', BY_DAY],
    ['LRANGE', RECENT, 0, recentLimit - 1],
  ]);
  if (!res || res.some((x) => x != null && x.error !== undefined)) return null;

  const slugMap = pairsToMap(res[1]?.result);
  const dayMap = pairsToMap(res[2]?.result);

  const recent: DownloadEntry[] = [];
  for (const raw of (res[3]?.result as string[] | undefined) ?? []) {
    try {
      const e = JSON.parse(raw) as DownloadEntry;
      if (e && typeof e.slug === 'string') recent.push(e);
    } catch { /* skip malformed */ }
  }

  // Walk the last DAYS_KEPT days rather than the keys present, so a quiet day reads as 0 instead of
  // being dropped and making the trend look denser than it was.
  const byDay: { day: string; count: number }[] = [];
  for (let i = DAYS_KEPT - 1; i >= 0; i--) {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - i);
    const key = dayKey(d);
    byDay.push({ day: key, count: dayMap[key] ?? 0 });
  }

  return {
    total: Number(res[0]?.result) || 0,
    bySlug: Object.entries(slugMap).map(([slug, count]) => ({ slug, count })).sort((a, b) => b.count - a.count),
    byDay,
    recent,
  };
}
