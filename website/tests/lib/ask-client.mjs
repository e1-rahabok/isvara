// A client of the Ask routes for the evals and the sample-answer script: send a question, read the job every 10 seconds
// (R-ASK-002), return the answer. Needs a running site on an Agent E2 (BASE_URL).
const BASE = process.env.BASE_URL || 'http://localhost:3000';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const post = (path, body) => fetch(`${BASE}${path}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

/** Sends one turn and waits for its end: { text, sources, kind } where kind is 'answer', 'sample', 'refused' or 'error'. */
export async function askAndWait(body, { pollMs = 10_000, limitMs = 15 * 60_000 } = {}) {
  const res = await post('/api/ask', body);
  const j = await res.json().catch(() => ({}));
  if (!res.ok) return { text: '', sources: [], kind: 'error', note: j.error ?? `HTTP ${res.status}` };
  if (j.kind === 'sample') return { text: j.answer, sources: [], kind: 'sample' };
  if (j.kind === 'refused') return { text: j.reply, sources: [], kind: 'refused' };
  const stop = Date.now() + limitMs;
  while (Date.now() < stop) {
    await sleep(pollMs);
    const r = await (await post('/api/ask/job', { job: j.job, id: j.id, ts: j.ts, question: body.question, turn: (body.history?.length ?? 0) + 1 })).json();
    if (r.state === 'done') return { text: r.answer.content, sources: r.answer.sources, kind: r.answer.type };
    if (r.state === 'failed' || r.state === 'unreachable') return { text: '', sources: [], kind: 'error', note: r.error?.message };
  }
  return { text: '', sources: [], kind: 'error', note: 'the job did not end in time' };
}

export { BASE };
