import { redisPipeline } from '../common/redis';

// The 2am game's score board: Redis sorted sets, the same Upstash store and the same best-effort
// contract as visits/feedback/downloads. One ZSET per UTC day (the incident draw is random per
// load; the board simply ranks all shifts completed that UTC day, whatever was drawn), member =
// the player's handle exactly as entered (sanitised), score = shift score 0-100. ZADD GT means a
// handle's BEST shift of the day is what ranks — replays can only improve a standing, and the same
// handle never appears twice. Day keys expire after 9 days; `g2:plays` and the capped recent list
// stay for the admin view. Everything returns null when Redis is unconfigured (local dev), and the
// game falls back to its scripted sample board.

const DAY_TTL_S = 9 * 86400;
const RECENT = 'g2:recent';
const RECENT_CAP = 100;
export const PLAYS = 'g2:plays';

/** Same day number the game uses to seed its run (Math.floor(Date.now()/864e5), i.e. the UTC day). */
export function boardDay(now = Date.now()): number {
  return Math.floor(now / 86400000);
}

function boardKey(day: number): string {
  return `g2:board:${day}`;
}

/** Handle exactly as the player entered it, minus anything that could break rendering or keys. */
export function sanitizeHandle(raw: unknown): string {
  const s = String(raw ?? '')
    .replace(/[\u0000-\u001f\u007f<>{}|\\`]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 24);
  return s || 'guest';
}

export type BoardBands = { green: number; yellow: number; orange: number; red: number };
export type BoardRow = { handle: string; score: number };
export type BoardResult = {
  /** Players on tonight's board (distinct handles). */
  total: number;
  /** 1-based rank of this handle's best score tonight. */
  rank: number;
  /** The handle's standing score (best of the day; >= the score just submitted). */
  best: number;
  /** Percentage of other players tonight scoring strictly below this handle's best. */
  beaten: number;
  bands: BoardBands;
  /** Top of tonight's board, descending. */
  top: BoardRow[];
  /** Completed shifts ever, across all days. */
  playsAllTime: number;
};

function flatToRows(flat: unknown): BoardRow[] {
  const rows: BoardRow[] = [];
  if (Array.isArray(flat)) {
    for (let i = 0; i + 1 < flat.length; i += 2) {
      rows.push({ handle: String(flat[i]), score: Number(flat[i + 1]) || 0 });
    }
  }
  return rows;
}

const bad = (x: { error?: string } | null | undefined) => x != null && x.error !== undefined;

/**
 * Record a completed shift and return tonight's board around it.
 * Best-effort: null when Redis is unconfigured or any call fails — the caller shows sample data.
 */
export async function submitScore(
  rawHandle: unknown,
  score: number,
  extras: { reads: number; solved: number },
): Promise<BoardResult | null> {
  const handle = sanitizeHandle(rawHandle);
  const day = boardDay();
  const key = boardKey(day);
  const entry = JSON.stringify({ h: handle, score, reads: extras.reads, solved: extras.solved, ts: new Date().toISOString() });

  // Round trip 1: the writes, plus ZSCORE so we learn the handle's standing best (GT may have kept
  // an earlier, higher run — that is the score that ranks).
  const w = await redisPipeline([
    ['ZADD', key, 'GT', score, handle],
    ['EXPIRE', key, DAY_TTL_S],
    ['INCR', PLAYS],
    ['LPUSH', RECENT, entry],
    ['LTRIM', RECENT, 0, RECENT_CAP - 1],
    ['ZSCORE', key, handle],
  ]);
  if (!w || w.some(bad)) return null;
  const best = Number(w[5]?.result);
  if (!Number.isFinite(best)) return null;

  // Round trip 2: everything the shift report renders.
  const r = await redisPipeline([
    ['ZCARD', key],
    ['ZREVRANK', key, handle],
    ['ZCOUNT', key, 75, 100],
    ['ZCOUNT', key, 50, 74],
    ['ZCOUNT', key, 25, 49],
    ['ZCOUNT', key, 0, 24],
    ['ZCOUNT', key, '-inf', `(${best}`],
    ['ZREVRANGE', key, 0, 4, 'WITHSCORES'],
  ]);
  if (!r || r.some(bad)) return null;

  const total = Number(r[0]?.result) || 0;
  const revRank = Number(r[1]?.result);
  const below = Number(r[6]?.result) || 0;
  if (!total || !Number.isFinite(revRank)) return null;

  return {
    total,
    rank: revRank + 1,
    best,
    beaten: total <= 1 ? 0 : Math.round((below / (total - 1)) * 100),
    bands: {
      green: Number(r[2]?.result) || 0,
      yellow: Number(r[3]?.result) || 0,
      orange: Number(r[4]?.result) || 0,
      red: Number(r[5]?.result) || 0,
    },
    top: flatToRows(r[7]?.result),
    playsAllTime: Number(w[2]?.result) || 0,
  };
}

export type BoardSnapshot = { total: number; bands: BoardBands; top: BoardRow[] };

/** Read-only view of tonight's board (no submission). Null when Redis is unconfigured or failing. */
export async function readBoard(): Promise<BoardSnapshot | null> {
  const key = boardKey(boardDay());
  const r = await redisPipeline([
    ['ZCARD', key],
    ['ZCOUNT', key, 75, 100],
    ['ZCOUNT', key, 50, 74],
    ['ZCOUNT', key, 25, 49],
    ['ZCOUNT', key, 0, 24],
    ['ZREVRANGE', key, 0, 4, 'WITHSCORES'],
  ]);
  if (!r || r.some(bad)) return null;
  return {
    total: Number(r[0]?.result) || 0,
    bands: {
      green: Number(r[1]?.result) || 0,
      yellow: Number(r[2]?.result) || 0,
      orange: Number(r[3]?.result) || 0,
      red: Number(r[4]?.result) || 0,
    },
    top: flatToRows(r[5]?.result),
  };
}
