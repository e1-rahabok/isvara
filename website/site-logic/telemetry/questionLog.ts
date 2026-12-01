import { after } from 'next/server';
import { put, list } from '@vercel/blob';
import { randomUUID } from 'node:crypto';
import { redisRaw, redisPipeline, type RedisReply } from '../common/redis';

// Usage logging: every question asked of iO is written as its own immutable JSON blob under
// analytics/questions/. One blob per question (no read-modify-write) so there is no race and no
// stale-read problem: writes are independent and the count is just the number of records. This is
// internal telemetry ("how is the site being used"), read only by the key-gated /admin/questions
// digest, never linked from the main site.

const PREFIX = 'analytics/questions/';
const MAX_Q = 2000; // cap stored question length

export type QuestionRecord = {
  id: string; // q_<epochMs>_<uuid8>
  ts: string; // ISO 8601 UTC
  question: string; // the latest user message, trimmed and capped
  chapter: string | null; // grounding context from the reader (book/section), or null
  turn: number; // number of user messages in the thread (1 = first question)
  // 'asked' is the baseline written when the question arrives; onFinish/onError overwrite it with
  // the outcome. A record still 'asked' means the client disconnected mid-stream (abandoned).
  status: 'asked' | 'answered' | 'error';
  answerChars: number; // length of the answer (0 on error)
  tools: string[]; // tool names invoked, e.g. ["searchTechDocs","computeOpsScore"]
  citations: { read: boolean; techdocs: boolean }; // what the answer cited
  model: string;
  finishReason: string | null;
  usage: { inputTokens: number | null; outputTokens: number | null };
  // Prompt-injection pre-scan result (site-logic/answering/injectionScan). Optional so older records stay valid.
  // `flagged` = high-precision hit that was routed to the sturdy model and counts as an attack;
  // `suspect` = single-side match, logged only. `patterns` are the matched slugs, for the digest.
  injection?: { flagged: boolean; suspect: boolean; patterns: string[] };
};

export function newQuestionId(nowMs: number): string {
  return `q_${nowMs}_${randomUUID().slice(0, 8)}`;
}

export function capQuestion(text: string): string {
  return text.trim().slice(0, MAX_Q);
}

// Best-effort write. Never let a logging failure affect the chat response.
// allowOverwrite: each question writes the same key up to twice — an 'asked' baseline when the
// request arrives, then the outcome record from onFinish/onError. Both are blind writes of the
// full record (no read-modify-write), so the stale-CDN-read hazard does not apply.
async function blobPut(rec: QuestionRecord): Promise<void> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return;
  try {
    await put(`${PREFIX}${rec.id}.json`, JSON.stringify(rec), {
      access: 'public',
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: 'application/json',
      cacheControlMaxAge: 0,
      token,
    });
  } catch {
    /* telemetry is best-effort */
  }
}

export async function logQuestion(rec: QuestionRecord): Promise<void> {
  // Two independent, best-effort stores written together: the durable Blob archive and the fast Redis
  // read-index (see below). allSettled so neither can throw into or delay the other, preserving
  // logQuestion's never-throw contract for the chat route. Both are keyed by rec.id, so the
  // asked -> outcome overwrite upserts the same record in place in both stores.
  await Promise.allSettled([blobPut(rec), indexQuestion(rec)]);
}

// Read the most recent records (admin only): list the prefix, fetch the newest `limit` blobs, parse.
// Records are immutable, so their public URLs are safely cacheable.
export async function readQuestions(limit = 1000): Promise<QuestionRecord[]> {
  const token = process.env.BLOB_READ_WRITE_TOKEN;
  if (!token) return [];
  const metas: { url: string; uploadedAt: Date }[] = [];
  let cursor: string | undefined;
  try {
    do {
      const res = await list({ prefix: PREFIX, limit: 1000, cursor, token });
      for (const b of res.blobs) metas.push({ url: b.url, uploadedAt: b.uploadedAt });
      cursor = res.hasMore ? res.cursor : undefined;
    } while (cursor);
  } catch {
    return [];
  }
  metas.sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
  // Fetch the newest `limit` record bodies in bounded batches rather than firing all at once.
  const top = metas.slice(0, limit);
  const out: QuestionRecord[] = [];
  const BATCH = 12;
  for (let i = 0; i < top.length; i += BATCH) {
    const batch = await Promise.all(
      top.slice(i, i + BATCH).map(async (m) => {
        try {
          const r = await fetch(m.url, { cache: 'no-store' });
          return r.ok ? ((await r.json()) as QuestionRecord) : null;
        } catch {
          return null;
        }
      }),
    );
    for (const rec of batch) if (rec) out.push(rec);
  }
  return out;
}

// --- Fast Redis read-index -------------------------------------------------------------------------
// The admin digest used to fetch every record body from Blob on each view (O(N) round trips, ~3s).
// We now mirror each record into Upstash Redis and read the newest ones back in ~2-3 round trips,
// while Blob stays the durable archive AND the source of truth. Keyed by question id so the
// asked -> outcome overwrite is a blind last-write-wins upsert (final state wins, never double-counted,
// no read-modify-write, so the stale-CDN hazard that retired the Blob counter cannot occur). The read
// path always falls back to Blob whenever the fast path is empty or degraded and repairs the index in
// the background, so no divergence between the index and the archive can ever render a wrong digest.
const Z = 'ql:z'; // ZSET: score = ts epoch ms, member = question id (ordering, one entry per question)
const HAGG = 'ql:agg'; // HASH: id -> compact JSON of the fields the aggregates read
const HQ = 'ql:q'; // HASH: id -> question text (only the newest rows are shown, so it is read lazily)
const SEED_LOCK = 'ql:seed_lock';
const TRIM_CAP = 5000; // start evicting only once the index grows past this many records...
const TRIM_KEEP = 4000; // ...down to the newest this many (kept well above any read window)

// Compact projection stored in HAGG: everything the digest aggregates, minus the question text (kept
// separately in HQ) and the fields the digest never renders (answerChars, finishReason, usage). Short
// keys keep the HMGET of up to 2000 records well under Upstash's ~1MB response cap.
type Agg = {
  t: number; // ts as epoch ms
  c: string | null; // chapter / grounding context
  u: number; // turn
  s: QuestionRecord['status'];
  k: string[]; // tools
  r: 0 | 1; // cited a book (/read/)
  d: 0 | 1; // cited techdocs
  m: string; // model
  i?: 0 | 1; // injection flagged (routed up + counted as attack)
  sp?: 0 | 1; // injection suspect (single-side match, logged only)
  ip?: string[]; // matched injection pattern slugs
};
const project = (x: QuestionRecord): Agg => ({
  t: Date.parse(x.ts) || Date.now(),
  c: x.chapter,
  u: x.turn,
  s: x.status,
  k: x.tools,
  r: x.citations.read ? 1 : 0,
  d: x.citations.techdocs ? 1 : 0,
  m: x.model,
  i: x.injection?.flagged ? 1 : 0,
  sp: x.injection?.suspect ? 1 : 0,
  ip: x.injection?.patterns ?? [],
});
const expand = (id: string, a: Agg, question: string): QuestionRecord => ({
  id,
  ts: new Date(a.t).toISOString(),
  question,
  chapter: a.c,
  turn: a.u,
  status: a.s,
  answerChars: 0,
  tools: a.k ?? [],
  citations: { read: a.r === 1, techdocs: a.d === 1 },
  model: a.m ?? '',
  finishReason: null,
  usage: { inputTokens: null, outputTokens: null },
  injection: { flagged: a.i === 1, suspect: a.sp === 1, patterns: a.ip ?? [] },
});

// True only if the pipeline round-tripped AND every command succeeded. Upstash returns HTTP 200 with a
// per-command { error } element on a command-level failure, so a bare truthy check is not enough.
function pipelineOk(res: RedisReply[] | null): res is RedisReply[] {
  return !!res && !res.some((x) => x != null && x.error !== undefined);
}

// Mirror one record into the Redis index. Best-effort, one pipeline, never throws. The three writes
// land together, so a completed live write never leaves an id without its body.
async function indexQuestion(rec: QuestionRecord): Promise<void> {
  try {
    const score = Date.parse(rec.ts) || Date.now();
    await redisPipeline([
      ['ZADD', Z, String(score), rec.id],
      ['HSET', HAGG, rec.id, JSON.stringify(project(rec))],
      ['HSET', HQ, rec.id, rec.question || ''],
    ]);
  } catch {
    /* telemetry is best-effort */
  }
}

// The newest `limit` records from the index. Returns null when Redis is unconfigured, a call fails, or
// the index is degraded (ids present but their bodies are missing) so the caller repairs from Blob;
// [] only when the index is reachable and genuinely empty.
export async function readQuestionsFast(limit = 2000): Promise<QuestionRecord[] | null> {
  const p1 = await redisPipeline([
    ['ZREVRANGE', Z, '0', String(limit - 1)], // newest first
    ['ZCARD', Z],
  ]);
  if (!pipelineOk(p1)) return null;
  const ids = (p1[0]?.result as string[] | undefined) ?? [];
  if (ids.length === 0) return [];
  const total = Number(p1[1]?.result) || ids.length;

  const TABLE = 120; // only the rows the table renders need their (up to 2000-char) question text
  // Split the body reads so neither response approaches the ~1MB cap, and run them concurrently so it
  // is still a single round trip of latency.
  const [pAgg, pQ] = await Promise.all([
    redisPipeline([['HMGET', HAGG, ...ids]]),
    redisPipeline([['HMGET', HQ, ...ids.slice(0, TABLE)]]),
  ]);
  if (!pipelineOk(pAgg) || !pipelineOk(pQ)) return null;
  const aggs = (pAgg[0]?.result as (string | null)[] | undefined) ?? [];
  const qs = (pQ[0]?.result as (string | null)[] | undefined) ?? [];

  if (total > TRIM_CAP) void trim(total); // bound storage growth, off the hot path

  const out: QuestionRecord[] = [];
  const parsed: (Agg | null)[] = [];
  ids.forEach((id, i) => {
    const raw = aggs[i];
    if (!raw) { parsed.push(null); return; } // id present but body missing (a rare mid-write gap); skip
    let a: Agg;
    try {
      a = JSON.parse(raw) as Agg;
    } catch {
      parsed.push(null);
      return;
    }
    parsed.push(a);
    out.push(expand(id, a, i < TABLE ? qs[i] ?? '' : ''));
  });

  // The digest's "recent injection attempts" panel exists to show the actual attack text, but a
  // flagged question older than the newest TABLE rows was expanded with an empty question. Fetch the
  // text for just those ids (there are very few) so the panel is never blank for an older attack.
  const lateFlagged = ids
    .map((id, i) => ({ id, i }))
    .filter(({ i }) => i >= TABLE && parsed[i]?.i === 1);
  if (lateFlagged.length) {
    const pLate = await redisPipeline([['HMGET', HQ, ...lateFlagged.map((x) => x.id)]]);
    if (pipelineOk(pLate)) {
      const texts = (pLate[0]?.result as (string | null)[] | undefined) ?? [];
      lateFlagged.forEach(({ id }, k) => {
        const rec = out.find((r) => r.id === id);
        if (rec && texts[k]) rec.question = texts[k] as string;
      });
    }
  }
  // Any id that did not resolve to a body means the index is degraded (bodies evicted, or a partial
  // seed). A complete index always resolves every id, because a live write lands all three keys in one
  // pipeline. Signal non-authoritative so the caller repairs from Blob rather than rendering an
  // under-counted digest.
  if (out.length < ids.length) return null;
  return out;
}

// Seed / repair the index from records already read out of Blob. Lock-guarded so concurrent views do
// not all seed at once, and best-effort. Writes the bodies (agg + question) BEFORE the ZSET ordering,
// so a mid-seed failure leaves the ordering (and ZCARD) unchanged and the next view simply retries;
// every write is an idempotent upsert by id, so re-seeding only ever repairs. Never throws.
async function seedIndex(records: QuestionRecord[]): Promise<void> {
  try {
    if (records.length === 0) return;
    const lock = await redisRaw(['SET', SEED_LOCK, '1', 'NX', 'EX', '120']);
    if (lock === null) return; // another view is seeding, or Redis is unavailable
    try {
      // Pass 1: bodies. 50 records / pipeline keeps the request under the ~1MB cap even for long
      // multibyte questions. Bail (leaving the lock to expire) on any failure, before touching order.
      for (let i = 0; i < records.length; i += 50) {
        const batch = records.slice(i, i + 50);
        const res = await redisPipeline(
          batch.flatMap((r) => [
            ['HSET', HAGG, r.id, JSON.stringify(project(r))],
            ['HSET', HQ, r.id, r.question || ''],
          ]),
        );
        if (!pipelineOk(res)) return;
      }
      // Pass 2: ordering, added only after every body is in (so an id in the ZSET always resolves to a
      // body). All-or-nothing: if any chunk fails to apply, clear the ordering so the index reads as
      // empty and the next view re-seeds cleanly, rather than leaving a silently partial (under-counting)
      // ZSET that reads as authoritative.
      let ordered = true;
      for (let i = 0; i < records.length; i += 500) {
        const chunk = records.slice(i, i + 500).map((r) => ['ZADD', Z, String(Date.parse(r.ts) || Date.now()), r.id]);
        if (!pipelineOk(await redisPipeline(chunk))) ordered = false;
      }
      if (!ordered) await redisRaw(['DEL', Z]);
    } finally {
      await redisRaw(['DEL', SEED_LOCK]);
    }
  } catch {
    /* best-effort */
  }
}

// Evict the oldest records once the index passes TRIM_CAP, keeping the newest TRIM_KEEP. Best-effort,
// fire-and-forget from the (infrequent) admin read, never on the write path.
async function trim(total: number): Promise<void> {
  try {
    const removeCount = total - TRIM_KEEP;
    if (removeCount <= 0) return;
    const oldest = await redisRaw(['ZRANGE', Z, '0', String(removeCount - 1)]); // oldest ids, ascending
    const ids = Array.isArray(oldest) ? (oldest as string[]) : [];
    for (let i = 0; i < ids.length; i += 500) {
      const chunk = ids.slice(i, i + 500);
      if (!chunk.length) break;
      await redisPipeline([
        ['ZREM', Z, ...chunk],
        ['HDEL', HAGG, ...chunk],
        ['HDEL', HQ, ...chunk],
      ]);
    }
  } catch {
    /* best-effort */
  }
}

// The admin digest read: the fast Redis index when it holds data, otherwise the durable Blob archive
// (the source of truth), seeding / repairing the index in the background for next time. Because it
// falls back to Blob whenever the fast path is empty or degraded, a lost / partial / never-seeded index
// can never render a wrong empty digest; the first view after a deploy just pays the old ~3s Blob scan
// once while the background seed makes every later view fast. Same QuestionRecord[] shape either way,
// so the page's aggregate maths is unchanged.
export async function readQuestionsForDigest(limit = 2000): Promise<QuestionRecord[]> {
  const fast = await readQuestionsFast(limit);
  if (fast && fast.length > 0) return fast;
  const records = await readQuestions(limit); // durable source of truth (returns [] if unavailable)
  if (records.length > 0) {
    // Seed in the background so this render is not delayed; after() keeps the function alive for it.
    try {
      after(() => seedIndex(records));
    } catch {
      void seedIndex(records);
    }
  }
  return records;
}
