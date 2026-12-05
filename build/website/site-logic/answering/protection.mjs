// The checks that stand before every question to Ask (R-PROTECT-002, R-PROTECT-003). Plain JavaScript with the
// clock, the store and the bot check handed in, so a unit test can move the clock and stub the check. No model is
// called here: a question that fails any check is answered here and never reaches Agent E2.

export const LIMITS = { perHour: 10, perDay: 30, maxChars: 4000, minLetters: 3, repeats: 3 };

const HOUR = 3600_000;
const DAY = 86_400_000;

export const REPLIES = {
  empty: 'Type a question first.',
  short: 'That is too short to answer. Ask with at least three letters.',
  long: `That question is over ${LIMITS.maxChars} characters. Shorten it and ask again.`,
  repeated: 'That is the same question three times in a row. Change it or read the answer above.',
};

/** The fixed reply for a question that never reaches Agent E2, or null when the question may go on. */
export function filterQuestion(text, earlier = []) {
  const t = String(text ?? '').trim();
  if (!t) return REPLIES.empty;
  if (t.length > LIMITS.maxChars) return REPLIES.long;
  if ((t.match(/\p{L}/gu) ?? []).length < LIMITS.minLetters) return REPLIES.short;
  const same = earlier.slice(-(LIMITS.repeats - 1)).map((e) => String(e ?? '').trim().toLowerCase());
  if (same.length === LIMITS.repeats - 1 && same.every((e) => e === t.toLowerCase())) return REPLIES.repeated;
  return null;
}

/** A store of question times per address, in memory; a deployment's own store may replace it. */
export function memoryStore() {
  const m = new Map();
  return {
    async get(key) { return m.get(key) ?? []; },
    async set(key, times) { m.set(key, times); },
  };
}

/** Counts each address's questions over the last hour and the last day. */
export function makeLimiter({ now = () => Date.now(), store = memoryStore(), perHour = LIMITS.perHour, perDay = LIMITS.perDay } = {}) {
  return {
    async take(address) {
      const t = now();
      const times = (await store.get(address)).filter((x) => t - x < DAY);
      const lastHour = times.filter((x) => t - x < HOUR);
      if (lastHour.length >= perHour) return { ok: false, scope: 'hour', retryAt: lastHour[0] + HOUR };
      if (times.length >= perDay) return { ok: false, scope: 'day', retryAt: times[0] + DAY };
      times.push(t);
      await store.set(address, times);
      return { ok: true };
    },
  };
}

/** Says when a refused question may be asked again, in words. */
export function limitMessage(r, now = Date.now()) {
  const mins = Math.max(1, Math.ceil((r.retryAt - now) / 60000));
  const when = mins >= 120 ? `${Math.ceil(mins / 60)} hours` : `${mins} minute${mins === 1 ? '' : 's'}`;
  return `The limit of ${r.scope === 'hour' ? LIMITS.perHour + ' questions an hour' : LIMITS.perDay + ' questions a day'} is reached. Ask again in about ${when}.`;
}

/**
 * The bot check of a question, the first or any later one: the hidden field must be empty and the platform's check (Vercel BotID, DEPENDENCY-4)
 * must call the request a person's. `verify()` answers true for a person; the route hands in BotID's server check.
 */
export async function checkBot({ hidden }, verify) {
  if (hidden) return { ok: false, why: 'hidden field filled' };
  let person = false;
  try { person = (await verify()) === true; } catch { person = false; }
  return person ? { ok: true } : { ok: false, why: 'bot check failed' };
}

const sharedLimiter = makeLimiter();

export function addressOf(req) {
  const f = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return f || req.headers.get('x-real-ip') || 'unknown';
}

/**
 * The route's use of the checks above: a Response to send back, or null when the question may go on. Every turn
 * passes the bot check (`deps.verify`, Vercel BotID in the route), whatever history the body holds, a forged assistant
 * message included (R-PROTECT-002); the filter and the limits run on every turn too.
 */
export async function guardQuestion(req, q, deps = {}) {
  if (deps.verify) {
    const r = await checkBot({ hidden: q.hidden }, deps.verify);
    if (!r.ok) return Response.json({ error: 'The check that you are not a bot did not pass. Reload the page and ask again.' }, { status: 403 });
  }
  const fixed = filterQuestion(q.text, q.earlier ?? []);
  if (fixed) return Response.json({ reply: fixed, refused: 'filter' }, { status: 200 });
  const taken = await (deps.limiter ?? sharedLimiter).take(addressOf(req));
  if (!taken.ok) return Response.json({ error: limitMessage(taken, deps.now?.()), scope: taken.scope, retryAt: new Date(taken.retryAt).toISOString() }, { status: 429 });
  return null;
}

/**
 * What a question does first: a sample question is answered from the cache, outside the bot check and the hour and day
 * limits (it costs no model call; the firewall's flood limit still applies, R-ASK-010). Any other question passes the guard.
 * Returns { kind: 'sample', text }, { kind: 'refused', response } or { kind: 'go' }.
 */
export async function firstStep({ question, turn, escalate = false, sampleAnswer, guard }) {
  const text = turn === 1 && escalate !== true ? sampleAnswer(question) : null;
  if (text) return { kind: 'sample', text };
  const response = await guard();
  return response ? { kind: 'refused', response } : { kind: 'go' };
}
