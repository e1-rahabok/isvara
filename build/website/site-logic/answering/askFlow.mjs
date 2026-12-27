// What the Ask routes do, with every outside part handed in (R-ASK-001, 003, 006, 007, 009, 010, 013): the guard, the sample
// cache, the model guard, Agent E2, the log and the repetition detector. Plain JavaScript, so a unit test runs it with stubs.
import { firstStep } from './protection.mjs';
import { guardTurn } from './guardTurn.mjs';
import { readSent } from './attachments.mjs';
import { attachmentMeta } from './askLog.mjs';
import { stageWords, STALE_SECONDS } from './agentE2.mjs';

export const LOOP_NOTICE = 'The model began repeating itself, please ask again.';
const MAX_HISTORY = 20;

const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').slice(0, n);
const oneLine = (s, n) => clean(s, n).replace(/[\r\n\t]+/g, ' ').replace(/[<>{}]/g, '').trim();

/** What the visitor sent, cut to size: the question, the earlier turns of the topic and the reading context. */
export function readBody(body) {
  const history = (Array.isArray(body?.history) ? body.history : []).slice(-MAX_HISTORY)
    .map((h) => ({ question: clean(h?.question, 4000), answer: clean(h?.answer, 20000) }));
  const turns = Array.isArray(body?.turns) ? body.turns.slice(0, 3).map((t) => clean(t, 8000)) : [];
  return {
    question: clean(body?.question, 4000).trim(), history, turns,
    chapter: oneLine(body?.chapter, 120), quote: clean(body?.quote, 1500).trim(),
    escalate: body?.escalate === true, confirmed: body?.confirmed === true, hidden: body?.hp,
    attachments: Array.isArray(body?.attachments) ? body.attachments : [],
  };
}

/** The question as Agent E2 reads it: the page the reader has open and the selected text come first (R-ASK-005). `page` is not sent. */
export function questionForAgent(b) {
  const lead = [];
  if (b.chapter) lead.push(`The reader has this page of the Book open: ${b.chapter}.`);
  if (b.quote) lead.push(`The reader selected this text on it: "${b.quote}"`);
  return lead.length ? `${lead.join('\n')}\n\n${b.question}` : b.question;
}

const json = (body, status = 200) => Response.json(body, { status });

/**
 * POST /api/ask: a sample answers at once; any other question passes the guard, the pre-scan and the model guard, then
 * becomes a job at Agent E2. Returns a Response.
 */
export async function handleAsk(body, { guard, sampleAnswer, scan, modelGuard, e2, log, newId, now = () => Date.now() }) {
  const b = readBody(body);
  const id = newId(now());
  const ts = new Date(now()).toISOString();
  const turn = b.history.length + 1;
  const meta = attachmentMeta(b.attachments.map((a) => ({ name: a?.name, type: a?.type, size: Math.floor(String(a?.data ?? '').length * 0.75) })));
  const base = { id, ts, question: b.question, turn, chapter: b.chapter || null, attachments: meta };

  const step = await firstStep({ question: b.question, turn, escalate: b.escalate, sampleAnswer, guard: () => guard({ text: b.question, earlier: b.history.map((h) => h.question), hidden: b.hidden }) });
  if (step.kind === 'refused') return step.response;
  if (step.kind === 'sample') {
    await log.write({ ...base, status: 'answered', answer: step.text, model: 'cache', traceId: null, elapsedS: 0, tokens: 0 });
    return json({ kind: 'sample', id, answer: step.text });
  }

  let files = [];
  if (b.attachments.length) {
    if (!b.confirmed) return json({ error: 'Tick the box that confirms IP addresses and host names are removed before sending files.' }, 400);
    const read = readSent(b.attachments);
    if (read.reason) return json({ error: read.reason }, 400);
    files = read.files;
  }

  const verdict = await guardTurn({ question: b.question, earlier: b.history.map((h) => h.question), chapter: b.chapter, quote: b.quote }, { scan, model: modelGuard });
  if (!verdict.ok) {
    await log.write({ ...base, status: verdict.down ? 'error' : 'refused', answer: verdict.reply, injection: verdict.injection, model: 'guard' });
    return json(verdict.down ? { error: verdict.reply } : { kind: 'refused', id, reply: verdict.reply }, verdict.down ? 503 : 200);
  }

  const sent = await e2.startJob({
    question: b.turns.length ? b.question : questionForAgent(b), history: b.history, turns: b.turns,
    attachments: files.map((f) => ({ name: f.name, data: f.data })), flowExecutor: true,
  });
  if (!sent.ok || !sent.data?.job) {
    const why = e2.refusalOf(sent);
    await log.write({ ...base, status: 'error', injection: verdict.injection, model: 'agent-e2', outcome: why.kind });
    return json({ error: why.message, kind: why.kind, file: why.file ?? null, retryAfter: why.retryAfter ?? null }, why.kind === 'rejected' ? 400 : why.kind === 'busy' ? 429 : 503);
  }
  await log.write({ ...base, status: 'asked', injection: verdict.injection, model: 'agent-e2' });
  return json({ kind: 'job', id, ts, job: sent.data.job });
}

function answerOf(r, cut, sectionFor = () => null) {
  return {
    type: r.type === 'clarify' ? 'clarify' : 'answer', content: cut.text, questions: Array.isArray(r.questions) ? r.questions : [],
    sources: (Array.isArray(r.sources) ? r.sources : []).map((s) => ({ id: String(s.id), title: String(s.title ?? s.id), book: sectionFor(String(s.id)) })),
    attachmentsRead: Array.isArray(r.attachments_read) ? r.attachments_read : [], looped: Boolean(cut.tripped),
  };
}

/**
 * POST /api/ask/job: one read of a job. The visitor's browser asks every 10 seconds; the route adds nothing to Agent E2's own
 * pace. The record of the question is written once, when the job ends.
 */
export async function handleJob(body, { e2, log, cut, sectionFor, now = () => Date.now() }) {
  const job = String(body?.job ?? '');
  if (!/^[\w-]{1,80}$/.test(job)) return json({ error: 'No such job.' }, 400);
  const base = { id: String(body?.id ?? ''), ts: String(body?.ts ?? ''), question: clean(body?.question, 4000), turn: Number(body?.turn) || 1, chapter: body?.chapter ? oneLine(body.chapter, 120) : null, attachments: attachmentMeta(body?.attachments) };
  const r = await e2.readJob(job);
  if (!r.ok) {
    if (r.status === 404) return json({ state: 'failed', error: { reason: 'expired', message: 'This answer is no longer available. Ask again.' } });
    const why = e2.refusalOf(r);
    return json({ state: 'unreachable', error: { reason: why.kind, message: why.message } });
  }
  const j = r.data ?? {};
  const age = Math.max(0, Math.round((now() - Date.parse(j.updated_at ?? '')) / 1000));
  if (j.state === 'done' && j.result) {
    const cutText = cut(String(j.result.content ?? ''));
    const answer = answerOf(j.result, cutText, sectionFor);
    const u = j.result.usage ?? {};
    if (base.id) await log.write({ ...base, status: 'answered', answer: answer.content, traceId: j.result.trace_id ?? null, elapsedS: j.result.elapsed_s ?? j.elapsed_s ?? null, tokens: (u.prompt_tokens ?? 0) + (u.completion_tokens ?? 0), sources: (answer.sources ?? []).map((x) => String(x.id)), model: 'agent-e2', outcome: answer.looped ? `loop-${cutText.tripped}` : answer.type });
    return json({ state: 'done', elapsed_s: j.elapsed_s ?? null, answer: { ...answer, traceId: j.result.trace_id ?? null } });
  }
  if (j.state === 'failed') {
    const e = j.error ?? {};
    if (base.id) await log.write({ ...base, status: 'error', model: 'agent-e2', outcome: String(e.reason ?? 'failed') });
    return json({ state: 'failed', error: { reason: String(e.reason ?? 'internal_error'), message: clean(e.message, 300) || 'Agent E2 could not answer.' } });
  }
  return json({ state: j.state === 'queued' ? 'queued' : 'running', stage: stageWords(j), elapsed_s: j.elapsed_s ?? 0, age_s: age, stale: age >= STALE_SECONDS });
}

/**
 * The MCP tool `ask_isvara` (R-ASK-006, R-ASK-013): the same guard, then one job at Agent E2, read every few seconds until it ends.
 * Returns the text for the caller's agent, with the sources listed as links to their knowledge files. It does not ask for the
 * flow executor, because it gives up at 280 seconds (R-ASK-014).
 */
export async function askForTool({ question, chapter }, { scan, modelGuard, e2, cut, origin = '', pollMs = 5000, limitMs = 280_000, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const b = readBody({ question, chapter });
  const verdict = await guardTurn({ question: b.question, chapter: b.chapter }, { scan, model: modelGuard });
  if (!verdict.ok) return verdict.reply;
  const sent = await e2.startJob({ question: questionForAgent(b), history: [] });
  if (!sent.ok || !sent.data?.job) return e2.refusalOf(sent).message;
  const stop = Date.now() + limitMs;
  while (Date.now() < stop) {
    await sleep(pollMs);
    const r = await e2.readJob(sent.data.job);
    if (!r.ok) return e2.refusalOf(r).message;
    const j = r.data ?? {};
    if (j.state === 'failed') return clean(j.error?.message, 300) || 'Agent E2 could not answer.';
    if (j.state === 'done' && j.result) {
      const a = answerOf(j.result, cut(String(j.result.content ?? '')), () => null);
      const list = a.sources.map((s) => `- ${s.title}: ${origin}/knowledge/${s.id}`).join('\n');
      return list ? `${a.content}\n\nSources:\n${list}` : a.content;
    }
  }
  return 'Agent E2 took too long to answer. Ask again.';
}
