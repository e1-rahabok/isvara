// The calls isvara.io makes to Agent E2 (the contract C3, R-ASK-001, R-ASK-007). Plain JavaScript with fetch handed in, so a
// unit test can stub Agent E2. The secret comes from the server's environment and goes only into the Authorization header of
// a call to Agent E2: no reply built here holds it.

/** Seconds between two reads of a job (R-ASK-002). */
export const POLL_SECONDS = 10;
/** Seconds without a change of `updated_at` after which Agent E2 counts as not responding (R-ASK-002). */
export const STALE_SECONDS = 60;

export const STAGE_WORDS = {
  topic: 'Checking whether this continues your topic',
  shape: 'Working out what the question asks',
  understand: 'Reading your question and attachments',
  plan: 'Choosing what to read in the knowledge base',
  compute: 'Working out the figures',
  write: 'Writing the answer',
  check: 'Checking the answer',
  rewrite: 'Improving the answer',
};

/** The phase of the flow at work, `Checking "Cause", part 2 of 3`; empty when the job holds no phase that can be named (R-ASK-014). */
function phaseWords(phase) {
  const { number, of } = phase ?? {};
  const name = typeof phase?.name === 'string' ? phase.name.replace(/[\s"]+/g, ' ').trim().slice(0, 80) : '';
  if (!name || !Number.isInteger(number) || !Number.isInteger(of) || number < 1 || number > of) return '';
  return `Checking "${name}", part ${number} of ${of}`;
}

/** The stage in words, never its code name (R-ASK-002). A stage this file does not know shows as Agent E2 working. */
export function stageWords(job) {
  if (job?.state === 'queued') return 'Waiting for Agent E2 to start';
  if (job?.state === 'running') return (job.stage === 'steps' ? phaseWords(job.phase) : STAGE_WORDS[job.stage]) || 'Agent E2 is working';
  return '';
}

export function settings(env = process.env) {
  const url = (env.AGENT_E2_URL ?? '').replace(/\/+$/, '');
  return url ? { url, secret: env.AGENT_E2_SECRET ?? '' } : null;
}

async function call(method, path, body, { fetchImpl = fetch, env = process.env, timeoutMs = 30_000 } = {}) {
  const s = settings(env);
  if (!s) return { ok: false, status: 0, unavailable: true };
  const headers = { accept: 'application/json' };
  if (s.secret) headers.authorization = `Bearer ${s.secret}`;
  if (body !== undefined) headers['content-type'] = 'application/json';
  try {
    const res = await fetchImpl(`${s.url}${path}`, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body), cache: 'no-store', signal: AbortSignal.timeout(timeoutMs),
    });
    let data = null;
    try { data = await res.json(); } catch { /* no body */ }
    return { ok: res.ok, status: res.status, data, retryAfter: Number(res.headers.get('retry-after')) || null };
  } catch {
    return { ok: false, status: 0, unavailable: true };
  }
}

/**
 * Starts an answer job. `turn` holds the question, the earlier turns of the topic and, for a clarifying round, `turns`.
 * No facts are sent: isvara.io has none (R-ASK-001). `page` is never sent for a page of the Book (R-ASK-005).
 * `flowExecutor` asks Agent E2 to build the answer phase by phase, which can take minutes: only a caller that shows the
 * phase at work sets it (R-ASK-014).
 */
export function startJob(turn, deps) {
  const body = { question: turn.question, role: 'reader', async: true, history: turn.history ?? [] };
  if (turn.turns?.length) body.turns = turn.turns;
  if (turn.attachments?.length) body.attachments = turn.attachments;
  if (turn.flowExecutor) body.flow_executor = true;
  return call('POST', '/v1/answer', body, deps);
}

export function readJob(job, deps) {
  return call('GET', `/v1/jobs/${encodeURIComponent(job)}`, undefined, deps);
}

/** What the visitor is told when a call to Agent E2 fails: the reason when Agent E2 gave one, else that it is unavailable. */
export function refusalOf(r) {
  if (r.unavailable || r.status >= 500) return { kind: 'unavailable', message: 'Agent E2 is unavailable. Try again in a moment.' };
  if (r.status === 429) return { kind: 'busy', message: 'Agent E2 is busy with other questions. Try again in a minute.', retryAfter: r.retryAfter };
  if (r.status === 400) {
    const d = r.data ?? {};
    const reason = String(d.error?.message ?? d.error ?? d.message ?? 'Agent E2 cannot read the question or an attachment.').slice(0, 300);
    return { kind: 'rejected', message: reason, file: typeof d.name === 'string' ? d.name : null };
  }
  return { kind: 'unavailable', message: 'Agent E2 is unavailable. Try again in a moment.' };
}
