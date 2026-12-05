// The health address of isvara.io and the parallel site (R-WS-028): `ok`, `ask` (open or closed) and `kill` (true or false).
// It reads two settings and the day's spend, and makes no model call and no store write: the outside check calls it every 5 minutes.
//
// The settings are read at each request (R-PROTECT-006). The day's spend comes from `readSpend`, which the daily ceiling of
// R-PROTECT-005 supplies when it is built; until then no spend is read and the day counts as 0.
export const DEFAULT_CEILING_USD = 1.65

const on = (v) => /^(1|true|on|yes)$/i.test(String(v ?? '').trim())

export function healthReport({ env = process.env, spend = 0 } = {}) {
  const ceiling = Number(env.ASK_DAILY_CEILING_USD)
  const limit = Number.isFinite(ceiling) && ceiling > 0 ? ceiling : DEFAULT_CEILING_USD
  const kill = on(env.ASK_KILL_SWITCH)
  const spent = Number.isFinite(spend) && spend > 0 ? spend : 0
  const closed = kill || spent >= limit
  const body = { ok: true, ask: closed ? 'closed' : 'open', kill }
  if (spent >= limit) body.spend_usd = Math.round(spent * 100) / 100
  return body
}
