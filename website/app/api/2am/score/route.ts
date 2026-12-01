import { submitScore, readBoard } from '@/site-logic/practice/gameBoard';

// The 2am game's score endpoint. POST records a completed shift (handle + shift score) into
// tonight's Redis board and returns the player's rank, the band distribution and the top of the
// board; GET is a read-only snapshot. Both are best-effort in the site's usual way: when Redis is
// unconfigured (local dev) or failing, the response is { ok: false } — never an error — and the
// game shows its scripted sample board instead. Scores are self-reported by the client; the board
// is a fun leaderboard, not an audit trail, so validation clamps rather than authenticates.
export const runtime = 'nodejs';

const clampInt = (v: unknown, lo: number, hi: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;
};

export async function POST(req: Request) {
  let body: { handle?: unknown; score?: unknown; reads?: unknown; solved?: unknown };
  try {
    body = await req.json();
  } catch {
    return Response.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }
  // JSON.parse("null") succeeds, so a body of `null` gets past the catch — guard before the
  // property reads below throw outside it (the route's contract is { ok: false }, never a 500).
  if (!body || typeof body !== 'object') {
    return Response.json({ ok: false, error: 'bad_json' }, { status: 400 });
  }
  const score = clampInt(body.score, 0, 100);
  const reads = clampInt(body.reads, 0, 99);
  const solved = clampInt(body.solved, 0, 3);
  const board = await submitScore(body.handle, score, { reads, solved });
  if (!board) return Response.json({ ok: false });
  return Response.json({ ok: true, ...board });
}

export async function GET() {
  const board = await readBoard();
  if (!board) return Response.json({ ok: false });
  return Response.json({ ok: true, ...board });
}
